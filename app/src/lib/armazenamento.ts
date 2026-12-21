// Guarda os fretes no próprio celular (IndexedDB), por isso funciona sem internet.
import { get, set } from 'idb-keyval'
import type { Frete } from './fretes'

const CHAVE = 'fretes'

export async function carregar(): Promise<Frete[]> {
  return (await get<Frete[]>(CHAVE)) ?? []
}

export async function salvar(fretes: Frete[]): Promise<void> {
  await set(CHAVE, fretes)
}
