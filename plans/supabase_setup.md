# Como preparar o Supabase (passo a passo)

O Supabase é o serviço gratuito onde ficam os dados e os logins. Você faz os passos 1 a 4 uma única vez.

## 1. Criar a conta e o projeto
1. Entre em https://supabase.com e clique em **Start your project** (pode entrar com a conta do GitHub).
2. Clique em **New project**. Escolha:
   - **Name:** `meus-fretes`
   - **Database password:** crie uma senha forte e **guarde num lugar seguro** (gerenciador de senhas). Ela **não** vai no código.
   - **Region:** `South America (São Paulo)`
   - Plano **Free**.
3. Espere uns 2 minutos até o projeto ficar pronto.

## 2. Criar as tabelas
1. No menu da esquerda, abra **SQL Editor** → **New query**.
2. Abra o arquivo `supabase/schema.sql` deste repositório, copie **todo** o conteúdo e cole no editor.
3. Clique em **Run**. Deve aparecer "Success. No rows returned".

## 3. Criar os 3 usuários
Em **Authentication → Users → Add user → Create new user**, crie (marque **Auto Confirm User**):
- o motorista (e-mail + senha; pode ser um e-mail simples, ex.: `motorista@meusfretes.app`, não precisa existir de verdade),
- a mãe e o pai (e-mails reais deles, com senha).

Depois, para os pais virarem administradores, abra o **SQL Editor** e rode (trocando os e-mails):
```sql
update public.perfis set papel = 'admin'
where nome in ('email-da-mae@exemplo.com', 'email-do-pai@exemplo.com');
```
O motorista não precisa de nenhum comando: ele já nasce como `motorista`.

## 4. Pegar o endereço e a chave pública
Em **Project Settings → API**, anote:
- **Project URL** (algo como `https://xxxx.supabase.co`)
- **anon public key** (a chave "pública")

Essas duas podem ser compartilhadas comigo e ficam no app: elas só funcionam dentro das regras de acesso do banco.

**Nunca** compartilhe nem coloque no código: a **service_role key** e a **senha do banco**.

## 5. Para quem for me ajudar (Claude)
Passe a Project URL e a anon key. Elas vão num arquivo `app/.env.local`, que o Git ignora.
