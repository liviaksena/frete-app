// Dinheiro sempre em CENTAVOS (número inteiro) para nunca ter erro de arredondamento.

/** "70,50" ou "1.250,00" → 7050 | inválido → null */
export function lerReais(texto: string): number | null {
  const t = texto.trim().replace(/^R\$\s*/, '').replace(/\./g, '')
  if (!/^\d+(,\d{1,2})?$/.test(t)) return null
  const [reais, cent = ''] = t.split(',')
  return Number(reais) * 100 + Number(cent.padEnd(2, '0'))
}

/** 7050 → "R$ 70,50" */
export function formatarReais(centavos: number): string {
  return (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
