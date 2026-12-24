// Guarda os fretes no próprio celular (IndexedDB), por isso funciona sem internet.
import { get, set } from 'idb-keyval'
import type { Frete } from './fretes'

const CHAVE = 'fretes'

export async function carregar(): Promise<Frete[]> {
  const salvos = (await get<Frete[]>(CHAVE)) ?? []
  // Fretes guardados antes de o campo se chamar "csr" tinham o nome antigo "crs".
  return salvos.map((f) => {
    const antigo = f as Frete & { crs?: string }
    return antigo.crs !== undefined && antigo.csr === undefined ? { ...f, csr: antigo.crs } : f
  })
}

export async function salvar(fretes: Frete[]): Promise<void> {
  await set(CHAVE, fretes)
}
