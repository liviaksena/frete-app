// Envia para a nuvem os fretes que ainda estão só no celular.
import type { Frete } from './fretes'

export type Resultado =
  | { ok: true }
  | { ok: false; motivo: 'rede' | 'crs-repetido' | 'sem-permissao' | 'outro'; mensagem: string }

/** Qualquer coisa que consiga guardar um frete na nuvem (o Supabase de verdade, ou um falso nos testes). */
export type Nuvem = { salvar(f: Frete): Promise<Resultado> }

const MENSAGENS = {
  'crs-repetido': 'Esse número CRS já existe na nuvem. Fale com um administrador.',
  'sem-permissao': 'Não foi possível enviar este frete. Fale com um administrador.',
} as const

/**
 * Devolve a lista atualizada: enviados ficam com enviado=true.
 * - Sem internet: para na hora e deixa o resto para depois.
 * - Recusado pela nuvem: marca o erro nesse frete e segue com os outros.
 */
export async function sincronizar(fretes: Frete[], nuvem: Nuvem): Promise<Frete[]> {
  const resultado = [...fretes]
  for (let i = 0; i < resultado.length; i++) {
    const f = resultado[i]
    if (f.enviado || f.erroEnvio) continue
    const r = await nuvem.salvar(f)
    if (r.ok) resultado[i] = { ...f, enviado: true }
    else if (r.motivo === 'rede') break
    else resultado[i] = { ...f, erroEnvio: r.motivo === 'outro' ? r.mensagem : MENSAGENS[r.motivo] }
  }
  return resultado
}
