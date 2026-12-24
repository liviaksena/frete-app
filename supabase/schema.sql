-- =====================================================================
-- Meus Fretes — estrutura do banco (Supabase / PostgreSQL)
-- Rode este arquivo UMA vez no "SQL Editor" do Supabase.
-- Não contém senhas nem chaves.
-- =====================================================================

-- 1) PERFIS: diz quem é "admin" (pais) e quem é "motorista" ------------
create table public.perfis (
  id    uuid primary key references auth.users (id) on delete cascade,
  nome  text not null default '',                       -- nome que aparece nas telas (ex.: "João")
  usuario text unique,                                    -- nome de login do motorista (sem espaços/acentos)
  papel text not null default 'motorista' check (papel in ('admin', 'motorista')),
  ativo boolean not null default true                     -- false = acesso bloqueado, fretes continuam guardados
);
alter table public.perfis enable row level security;

-- Todo usuário novo nasce "motorista". Para virar admin, veja plans/supabase_setup.md.
create function public.criar_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfis (id, nome, usuario)
  values (new.id,
          coalesce(new.raw_user_meta_data ->> 'nome', new.email, ''),
          new.raw_user_meta_data ->> 'usuario');
  return new;
end $$;

create trigger ao_criar_usuario after insert on auth.users
  for each row execute function public.criar_perfil();

create function public.eh_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.perfis where id = auth.uid() and papel = 'admin')
$$;

-- Motorista ativo? (motorista desativado não grava nada)
create function public.esta_ativo() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select ativo from public.perfis where id = auth.uid()), false)
$$;

create policy "ver o próprio perfil ou, sendo admin, todos" on public.perfis
  for select to authenticated using (id = auth.uid() or public.eh_admin());
-- Ninguém altera perfis direto pelo app. Criar motorista, trocar senha e desativar passam por uma
-- função segura no servidor (Edge Function), que só aceita administradores.

-- 2) FRETES -------------------------------------------------------------
create table public.fretes (
  id                uuid primary key,                       -- gerado no celular: evita duplicar no reenvio
  data              date not null,
  csr               text not null check (csr ~ '^[0-9]+$'),
  valor_centavos    integer not null check (valor_centavos > 0),
  apagado           boolean not null default false,         -- "apagar" só marca; o histórico guarda tudo
  criado_por        uuid not null default auth.uid() references auth.users (id),
  criado_em         timestamptz not null default now(),
  atualizado_em     timestamptz not null default now(),
  feito_em_aparelho timestamptz                              -- hora no celular da última ação (criar/editar), mesmo se foi offline
);
-- O número CSR não se repete (fretes apagados liberam o número).
create unique index fretes_csr_unico on public.fretes (csr) where not apagado;
create index fretes_data on public.fretes (data);
alter table public.fretes enable row level security;

-- Hoje, no horário do Brasil (o "dia do próprio motorista").
create function public.hoje_br() returns date
language sql stable as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;

-- Administrador: vê e altera tudo.
create policy "admin vê tudo"   on public.fretes for select to authenticated using (public.eh_admin());
create policy "admin altera"    on public.fretes for update to authenticated using (public.eh_admin()) with check (public.eh_admin());
-- Motorista: vê os próprios, cria, e altera os próprios fretes (a regra "só do dia" está no gatilho abaixo).
create policy "motorista vê os seus"  on public.fretes for select to authenticated using (criado_por = auth.uid());
create policy "criar frete"           on public.fretes for insert to authenticated with check (criado_por = auth.uid() and public.esta_ativo());
create policy "motorista altera"      on public.fretes for update to authenticated
  using (criado_por = auth.uid() and public.esta_ativo())
  with check (criado_por = auth.uid() and public.esta_ativo());
-- Não existe política de DELETE: ninguém apaga a linha de verdade.

-- Mantém "atualizado_em" certo, impede trocar quem criou e aplica a regra do motorista:
-- ele só altera um frete se a alteração foi feita NO CELULAR no mesmo dia do frete.
-- Vale a hora do celular (feito_em_aparelho), então uma edição feita hoje sem internet
-- e enviada amanhã é aceita. A hora do celular precisa ser recente (até 3 dias) para
-- não servir de brecha para mexer em fretes antigos.
create function public.antes_de_atualizar_frete() returns trigger
language plpgsql as $$
begin
  new.criado_por    := old.criado_por;
  new.criado_em     := old.criado_em;
  new.atualizado_em := now();
  -- Reenvio idêntico (ex.: a resposta se perdeu na internet): nada mudou, não precisa conferir.
  if new.data = old.data and new.csr = old.csr and new.valor_centavos = old.valor_centavos and new.apagado = old.apagado then
    return new;
  end if;
  if not public.eh_admin() then
    if new.feito_em_aparelho is null
       or new.feito_em_aparelho < now() - interval '3 days'
       or new.feito_em_aparelho > now() + interval '5 minutes'
       or old.data <> (new.feito_em_aparelho at time zone 'America/Sao_Paulo')::date then
      raise exception 'O motorista só pode alterar fretes do próprio dia.' using errcode = '42501';
    end if;
  end if;
  return new;
end $$;
create trigger fretes_antes_atualizar before update on public.fretes
  for each row execute function public.antes_de_atualizar_frete();

-- 3) HISTÓRICO DE ATIVIDADES (só admin vê e limpa) -----------------------
create table public.historico (
  id                bigint generated always as identity primary key,
  frete_id          uuid,                                    -- vazio nas linhas de "limpou"
  acao              text not null check (acao in ('criou', 'editou', 'apagou', 'limpou')),
  quem              uuid references auth.users (id) on delete set null default auth.uid(),
  quando            timestamptz not null default now(),      -- hora do servidor
  feito_em_aparelho timestamptz,                             -- hora no celular
  antes             jsonb,
  depois            jsonb
);
create index historico_quando on public.historico (quando);
create index historico_frete on public.historico (frete_id);
alter table public.historico enable row level security;

create policy "só admin vê o histórico" on public.historico
  for select to authenticated using (public.eh_admin());
-- Sem política de INSERT/UPDATE/DELETE: o app não escreve aqui diretamente.
-- Quem grava é o gatilho abaixo (feito pelo próprio banco) e quem apaga é a função apagar_historico().

create function public.registrar_historico() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_acao text;
  antes jsonb;
  depois jsonb;
begin
  if tg_op = 'INSERT' then
    v_acao := 'criou';
    antes  := null;
    depois := to_jsonb(new) - 'criado_por' - 'criado_em' - 'atualizado_em' - 'feito_em_aparelho' - 'id';
  else
    antes  := to_jsonb(old) - 'criado_por' - 'criado_em' - 'atualizado_em' - 'feito_em_aparelho' - 'id';
    depois := to_jsonb(new) - 'criado_por' - 'criado_em' - 'atualizado_em' - 'feito_em_aparelho' - 'id';
    if antes = depois then
      return new;                                            -- nada relevante mudou
    end if;
    v_acao := case when new.apagado and not old.apagado then 'apagou' else 'editou' end;
  end if;

  insert into public.historico (frete_id, acao, quem, feito_em_aparelho, antes, depois)
  values (new.id, v_acao, auth.uid(), new.feito_em_aparelho, antes, depois);
  return new;
end $$;

create trigger fretes_historico after insert or update on public.fretes
  for each row execute function public.registrar_historico();

-- Apagar atividades do histórico: só admin, e deixa uma linha-resumo.
create function public.apagar_historico(ids bigint[]) returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if not public.eh_admin() then
    raise exception 'Somente administradores podem apagar o histórico.' using errcode = '42501';
  end if;
  delete from public.historico where id = any (ids) and acao <> 'limpou';
  get diagnostics n = row_count;
  if n > 0 then
    insert into public.historico (acao, quem, depois) values ('limpou', auth.uid(), jsonb_build_object('quantidade', n));
  end if;
  return n;
end $$;

-- 4) PERMISSÕES ---------------------------------------------------------
revoke all on public.perfis, public.fretes, public.historico from anon;
revoke insert, update, delete on public.historico from authenticated;
revoke insert, update, delete on public.perfis from authenticated;
revoke delete on public.fretes from authenticated;
revoke execute on function public.apagar_historico(bigint[]) from public, anon;
grant  execute on function public.apagar_historico(bigint[]) to authenticated;
