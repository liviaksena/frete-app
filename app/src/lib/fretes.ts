import { lerReais } from './dinheiro'

export type Frete = {
  id: string // gerado no celular; serve para nunca duplicar no envio
  data: string // "AAAA-MM-DD"
  crs: string // só dígitos
  valorCentavos: number
  enviado: boolean // false = ainda guardado só no celular
  apagado: boolean
  feitoEm: string // hora (ISO) no celular da última ação: criar ou editar
  erroEnvio?: string // a nuvem recusou o envio; some quando o frete é editado
}

export type Rascunho = { data: string; crs: string; valor: string }

export function hoje(agora = new Date()): string {
  const d = (n: number) => String(n).padStart(2, '0')
  return `${agora.getFullYear()}-${d(agora.getMonth() + 1)}-${d(agora.getDate())}`
}

/** Confere o que o motorista digitou. Devolve o frete pronto ou uma mensagem de erro. */
export function validar(
  r: Rascunho,
  existentes: Frete[],
  ignorarId?: string,
): { erro: string } | { data: string; crs: string; valorCentavos: number } {
  const crs = r.crs.trim()
  if (!/^\d+$/.test(crs)) return { erro: 'Digite o número CSR (só números).' }
  const valorCentavos = lerReais(r.valor)
  if (valorCentavos === null || valorCentavos <= 0) return { erro: 'Digite o valor, por exemplo 70,50.' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.data)) return { erro: 'Escolha o dia.' }
  const repetido = existentes.some((f) => !f.apagado && f.crs === crs && f.id !== ignorarId)
  if (repetido) return { erro: 'Esse número CSR já foi registrado.' }
  return { data: r.data, crs, valorCentavos }
}

/** O motorista só mexe em fretes do dia de hoje. */
export function motoristaPodeEditar(f: Frete, dataHoje: string): boolean {
  return f.data === dataHoje
}

export function novoFrete(v: { data: string; crs: string; valorCentavos: number }, agora = new Date()): Frete {
  return { id: crypto.randomUUID(), ...v, enviado: false, apagado: false, feitoEm: agora.toISOString() }
}

/** Aplica uma edição ou exclusão: volta a ficar "pendente de envio" e limpa erro antigo. */
export function editado(f: Frete, mudancas: Partial<Pick<Frete, 'data' | 'crs' | 'valorCentavos' | 'apagado'>>, agora = new Date()): Frete {
  return { ...f, ...mudancas, enviado: false, erroEnvio: undefined, feitoEm: agora.toISOString() }
}

export function total(fretes: Frete[]): number {
  return fretes.filter((f) => !f.apagado).reduce((soma, f) => soma + f.valorCentavos, 0)
}
