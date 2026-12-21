import { describe, expect, it } from 'vitest'
import { lerReais } from './dinheiro'

describe('lerReais', () => {
  it('converte para centavos', () => {
    expect(lerReais('70,50')).toBe(7050)
    expect(lerReais('R$ 1.250,00')).toBe(125000)
    expect(lerReais('70')).toBe(7000)
    expect(lerReais('0,5')).toBe(50)
  })
  it('recusa valores inválidos', () => {
    expect(lerReais('')).toBeNull()
    expect(lerReais('abc')).toBeNull()
    expect(lerReais('-10')).toBeNull()
    expect(lerReais('1,234')).toBeNull()
  })
})
