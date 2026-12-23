// Conversa com o Supabase (a nuvem). A URL e a chave pública vêm de app/.env.local (que o Git ignora).
import { createClient } from '@supabase/supabase-js'
import type { Frete } from './fretes'
import type { Nuvem, Resultado } from './sincronizar'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const chave = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** null = nuvem ainda não configurada: o app continua funcionando só no celular. */
export const supabase = url && chave ? createClient(url, chave) : null

type Erro = { code?: string; message: string }

function traduzir(e: Erro): Resultado {
  if (e.code === '23505' && e.message.includes('fretes_crs_unico')) return { ok: false, motivo: 'crs-repetido', mensagem: e.message }
  if (e.code === '42501' || /row-level security|permission denied/i.test(e.message)) return { ok: false, motivo: 'sem-permissao', mensagem: e.message }
  if (!e.code || /fetch|network|timeout/i.test(e.message)) return { ok: false, motivo: 'rede', mensagem: e.message }
  return { ok: false, motivo: 'outro', mensagem: e.message }
}

export const nuvem: Nuvem = {
  async salvar(f: Frete): Promise<Resultado> {
    if (!supabase) return { ok: false, motivo: 'rede', mensagem: 'Nuvem não configurada' }
    const linha = {
      data: f.data,
      crs: f.crs,
      valor_centavos: f.valorCentavos,
      apagado: f.apagado,
      feito_em_aparelho: f.feitoEm,
    }
    // Primeiro tenta criar. Se este id já existe na nuvem, é uma edição: atualiza.
    const criar = await supabase.from('fretes').insert({ id: f.id, ...linha })
    if (!criar.error) return { ok: true }
    if (criar.error.code === '23505' && !criar.error.message.includes('fretes_crs_unico')) {
      const atualizar = await supabase.from('fretes').update(linha).eq('id', f.id).select('id')
      if (atualizar.error) return traduzir(atualizar.error)
      // Sem erro mas nenhuma linha alterada = a regra de acesso escondeu o frete.
      return atualizar.data.length > 0 ? { ok: true } : { ok: false, motivo: 'sem-permissao', mensagem: 'Nenhuma linha alterada' }
    }
    return traduzir(criar.error)
  },
}
