// Regras de quinzena: dia 1 a 15 = 1ª quinzena; dia 16 até o fim do mês = 2ª.
// Datas são textos "AAAA-MM-DD" (sem horário), para evitar erro de fuso horário.

export type Quinzena = { ano: number; mes: number; parte: 1 | 2 }

export function quinzenaDe(data: string): Quinzena {
  const [ano, mes, dia] = data.split('-').map(Number)
  return { ano, mes, parte: dia <= 15 ? 1 : 2 }
}

export function ultimoDiaDoMes(ano: number, mes: number): number {
  return new Date(ano, mes, 0).getDate() // dia 0 do mês seguinte = último dia deste
}

const dois = (n: number) => String(n).padStart(2, '0')

export function intervalo(q: Quinzena): { inicio: string; fim: string } {
  const base = `${q.ano}-${dois(q.mes)}`
  return q.parte === 1
    ? { inicio: `${base}-01`, fim: `${base}-15` }
    : { inicio: `${base}-16`, fim: `${base}-${dois(ultimoDiaDoMes(q.ano, q.mes))}` }
}

export function proxima(q: Quinzena): Quinzena {
  if (q.parte === 1) return { ...q, parte: 2 }
  return q.mes === 12 ? { ano: q.ano + 1, mes: 1, parte: 1 } : { ano: q.ano, mes: q.mes + 1, parte: 1 }
}

export function anterior(q: Quinzena): Quinzena {
  if (q.parte === 2) return { ...q, parte: 1 }
  return q.mes === 1 ? { ano: q.ano - 1, mes: 12, parte: 2 } : { ano: q.ano, mes: q.mes - 1, parte: 2 }
}
