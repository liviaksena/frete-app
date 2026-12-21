import { describe, expect, it } from 'vitest'
import { anterior, intervalo, proxima, quinzenaDe } from './quinzena'

describe('quinzenaDe', () => {
  it('dia 1 e dia 15 são da 1ª quinzena', () => {
    expect(quinzenaDe('2026-12-01').parte).toBe(1)
    expect(quinzenaDe('2026-12-15').parte).toBe(1)
  })
  it('dia 16 e dia 31 são da 2ª quinzena', () => {
    expect(quinzenaDe('2026-12-16').parte).toBe(2)
    expect(quinzenaDe('2026-12-31').parte).toBe(2)
  })
})

describe('intervalo', () => {
  it('2ª quinzena termina no último dia certo de cada mês', () => {
    expect(intervalo({ ano: 2026, mes: 12, parte: 2 }).fim).toBe('2026-12-31')
    expect(intervalo({ ano: 2026, mes: 4, parte: 2 }).fim).toBe('2026-04-30')
    expect(intervalo({ ano: 2026, mes: 2, parte: 2 }).fim).toBe('2026-02-28')
    expect(intervalo({ ano: 2028, mes: 2, parte: 2 }).fim).toBe('2028-02-29') // bissexto
  })
  it('1ª quinzena é de 1 a 15', () => {
    expect(intervalo({ ano: 2026, mes: 12, parte: 1 })).toEqual({ inicio: '2026-12-01', fim: '2026-12-15' })
  })
})

describe('navegação', () => {
  it('avança e volta passando pela virada do ano', () => {
    expect(proxima({ ano: 2026, mes: 12, parte: 2 })).toEqual({ ano: 2027, mes: 1, parte: 1 })
    expect(anterior({ ano: 2027, mes: 1, parte: 1 })).toEqual({ ano: 2026, mes: 12, parte: 2 })
    expect(proxima({ ano: 2026, mes: 5, parte: 1 })).toEqual({ ano: 2026, mes: 5, parte: 2 })
  })
})
