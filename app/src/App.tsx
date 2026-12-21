import { useEffect, useState } from 'react'
import { carregar, salvar } from './lib/armazenamento'
import { formatarReais } from './lib/dinheiro'
import { hoje, motoristaPodeEditar, novoFrete, validar, type Frete } from './lib/fretes'

const dataBR = (d: string) => d.split('-').reverse().join('/')

export default function App() {
  const [fretes, setFretes] = useState<Frete[]>([])
  const [pronto, setPronto] = useState(false)
  // null = tela inicial; "novo" ou o id de um frete = formulário
  const [editando, setEditando] = useState<string | null>(null)

  useEffect(() => {
    carregar().then((f) => { setFretes(f); setPronto(true) })
  }, [])

  async function gravar(novos: Frete[]) {
    setFretes(novos)
    await salvar(novos)
  }

  if (!pronto) return <main><p>Carregando…</p></main>

  if (editando !== null) {
    const atual = fretes.find((f) => f.id === editando)
    return (
      <Formulario
        frete={atual}
        fretes={fretes}
        aoCancelar={() => setEditando(null)}
        aoApagar={atual ? async () => { await gravar(fretes.map((f) => f.id === atual.id ? { ...f, apagado: true, enviado: false } : f)); setEditando(null) } : undefined}
        aoSalvar={async (v) => {
          if (atual) await gravar(fretes.map((f) => f.id === atual.id ? { ...f, ...v, enviado: false } : f))
          else await gravar([novoFrete(v), ...fretes])
          setEditando(null)
        }}
      />
    )
  }

  const visiveis = fretes.filter((f) => !f.apagado).sort((a, b) => b.data.localeCompare(a.data))
  return (
    <main>
      <h1>Meus fretes</h1>
      <button className="grande" onClick={() => setEditando('novo')}>+ Novo frete</button>
      {visiveis.length === 0 && <p className="vazio">Nenhum frete ainda.</p>}
      <ul>
        {visiveis.map((f) => {
          const pode = motoristaPodeEditar(f, hoje())
          return (
            <li key={f.id}>
              <button className="item" disabled={!pode} onClick={() => setEditando(f.id)}>
                <span>{dataBR(f.data)} · CRS {f.crs}</span>
                <strong>{formatarReais(f.valorCentavos)}</strong>
                <small>{f.enviado ? 'Enviado ✓' : 'Guardado no celular'}</small>
              </button>
            </li>
          )
        })}
      </ul>
    </main>
  )
}

function Formulario(p: {
  frete?: Frete
  fretes: Frete[]
  aoSalvar: (v: { data: string; crs: string; valorCentavos: number }) => Promise<void>
  aoCancelar: () => void
  aoApagar?: () => Promise<void>
}) {
  const [data, setData] = useState(p.frete?.data ?? hoje())
  const [crs, setCrs] = useState(p.frete?.crs ?? '')
  const [valor, setValor] = useState(p.frete ? (p.frete.valorCentavos / 100).toFixed(2).replace('.', ',') : '')
  const [erro, setErro] = useState('')

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    const r = validar({ data, crs, valor }, p.fretes, p.frete?.id)
    if ('erro' in r) return setErro(r.erro)
    await p.aoSalvar(r)
  }

  return (
    <main>
      <h1>{p.frete ? 'Corrigir frete' : 'Novo frete'}</h1>
      <form onSubmit={enviar}>
        <label>Dia <input type="date" value={data} onChange={(e) => setData(e.target.value)} /></label>
        <label>Número CRS <input inputMode="numeric" value={crs} onChange={(e) => setCrs(e.target.value)} /></label>
        <label>Valor (R$) <input inputMode="decimal" placeholder="70,50" value={valor} onChange={(e) => setValor(e.target.value)} /></label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="grande" type="submit">Salvar</button>
        <button type="button" className="secundario" onClick={p.aoCancelar}>Voltar</button>
        {p.aoApagar && <button type="button" className="perigo" onClick={() => confirm('Apagar este frete?') && p.aoApagar!()}>Apagar frete</button>}
      </form>
    </main>
  )
}
