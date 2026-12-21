import { describe, expect, it } from 'vitest'
import { motoristaPodeEditar, novoFrete, total, validar, type Frete } from './fretes'

const f = (crs: string, valorCentavos: number, extra: Partial<Frete> = {}): Frete => ({
  ...novoFrete({ data: '2026-12-15', crs, valorCentavos }),
  ...extra,
})

describe('validar', () => {
  it('aceita o exemplo real: 15/12, CRS 1195676, R$ 70,50', () => {
    expect(validar({ data: '2026-12-15', crs: '1195676', valor: '70,50' }, [])).toEqual({
      data: '2026-12-15', crs: '1195676', valorCentavos: 7050,
    })
  })
  it('recusa CRS repetido, mas aceita se o outro foi apagado', () => {
    const r = { data: '2026-12-15', crs: '1195676', valor: '70,50' }
    expect(validar(r, [f('1195676', 7050)])).toHaveProperty('erro')
    expect(validar(r, [f('1195676', 7050, { apagado: true })])).not.toHaveProperty('erro')
  })
  it('ao editar, o próprio frete não conta como repetido', () => {
    const existente = f('1195676', 7050)
    expect(validar({ data: '2026-12-15', crs: '1195676', valor: '80' }, [existente], existente.id)).not.toHaveProperty('erro')
  })
  it('recusa CRS vazio, com letras, e valor vazio ou zero', () => {
    expect(validar({ data: '2026-12-15', crs: '', valor: '10' }, [])).toHaveProperty('erro')
    expect(validar({ data: '2026-12-15', crs: '12ab', valor: '10' }, [])).toHaveProperty('erro')
    expect(validar({ data: '2026-12-15', crs: '1', valor: '' }, [])).toHaveProperty('erro')
    expect(validar({ data: '2026-12-15', crs: '1', valor: '0' }, [])).toHaveProperty('erro')
  })
})

describe('regras', () => {
  it('motorista só edita fretes de hoje', () => {
    expect(motoristaPodeEditar(f('1', 1), '2026-12-15')).toBe(true)
    expect(motoristaPodeEditar(f('1', 1), '2026-12-16')).toBe(false)
  })
  it('total soma em centavos e ignora apagados', () => {
    expect(total([f('1', 7050), f('2', 12000), f('3', 999, { apagado: true })])).toBe(19050)
  })
})
