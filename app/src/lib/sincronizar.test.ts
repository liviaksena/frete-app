import { describe, expect, it } from 'vitest'
import { editado, novoFrete, type Frete } from './fretes'
import { sincronizar, type Nuvem, type Resultado } from './sincronizar'

const frete = (crs: string) => novoFrete({ data: '2026-12-15', crs, valorCentavos: 7050 })

/** Nuvem falsa: guarda o que recebe e responde como mandarmos. */
function nuvemFalsa(responder: (f: Frete) => Resultado = () => ({ ok: true })) {
  const recebidos: string[] = []
  const nuvem: Nuvem = { salvar: async (f) => { recebidos.push(f.crs); return responder(f) } }
  return { nuvem, recebidos }
}

describe('sincronizar', () => {
  it('envia os pendentes e marca como enviados', async () => {
    const { nuvem, recebidos } = nuvemFalsa()
    const r = await sincronizar([frete('1'), frete('2')], nuvem)
    expect(recebidos).toEqual(['1', '2'])
    expect(r.every((f) => f.enviado)).toBe(true)
  })

  it('não reenvia o que já foi enviado', async () => {
    const { nuvem, recebidos } = nuvemFalsa()
    await sincronizar([{ ...frete('1'), enviado: true }, frete('2')], nuvem)
    expect(recebidos).toEqual(['2'])
  })

  it('sem internet: nada é marcado como enviado e para no primeiro erro de rede', async () => {
    const { nuvem, recebidos } = nuvemFalsa(() => ({ ok: false, motivo: 'rede', mensagem: '' }))
    const r = await sincronizar([frete('1'), frete('2')], nuvem)
    expect(recebidos).toEqual(['1'])
    expect(r.some((f) => f.enviado)).toBe(false)
    expect(r.some((f) => f.erroEnvio)).toBe(false) // continua pendente, sem alarme
  })

  it('CRS repetido na nuvem: marca o erro nesse frete e envia os outros', async () => {
    const { nuvem } = nuvemFalsa((f) => (f.crs === '1' ? { ok: false, motivo: 'crs-repetido', mensagem: '' } : { ok: true }))
    const r = await sincronizar([frete('1'), frete('2')], nuvem)
    expect(r[0].enviado).toBe(false)
    expect(r[0].erroEnvio).toContain('CRS')
    expect(r[1].enviado).toBe(true)
  })

  it('não insiste em frete recusado, mas tenta de novo depois que ele é editado', async () => {
    const { nuvem, recebidos } = nuvemFalsa()
    const recusado = { ...frete('1'), erroEnvio: 'recusado' }
    await sincronizar([recusado], nuvem)
    expect(recebidos).toEqual([])
    await sincronizar([editado(recusado, { crs: '9' })], nuvem)
    expect(recebidos).toEqual(['9'])
  })

  it('edição volta a ficar pendente e guarda a hora do celular', () => {
    const f = { ...frete('1'), enviado: true }
    const e = editado(f, { crs: '2' }, new Date('2026-12-15T10:00:00Z'))
    expect(e.enviado).toBe(false)
    expect(e.feitoEm).toBe('2026-12-15T10:00:00.000Z')
  })
})
