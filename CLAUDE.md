# Fretes — contexto para o Claude Code

App para o motorista de um caminhão da família registrar fretes (dia, número CRS, valor) no celular, mesmo offline, e para os pais (administradores) verem a lista e o total por quinzena. Leia `plans/project_spec.md` antes de qualquer coisa: ele tem escopo, decisões e como verificar.

## Como trabalhar
- O usuário é leigo em programação e quer **acompanhar etapa por etapa**: explique em português simples o que fez e por quê, e faça commits pequenos com `git push` a cada etapa.
- Repositório público: nunca coloque chaves secretas no código.
- Antes de criar contas/serviços externos (Supabase, hospedagem), pergunte.
- Node via nvm: em cada comando de shell rode `export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"` antes de `npm`.
- App em `app/` (React + Vite + TypeScript). Comandos: `npm run dev -- --host`, `npm test`, `npm run build`, `npm run lint`.

## Decisões já tomadas
- Dinheiro sempre em centavos (inteiro). Quinzenas: dia 1–15 e 16–fim do mês.
- CRS numérico e único; vários fretes por dia são normais.
- Motorista edita/apaga só fretes de hoje; o resto é só dos administradores.
- Motorista fica sempre logado no aparelho (Android).

## Progresso
- [x] Etapa 1: projeto base + regras de quinzena e dinheiro (testadas)
- [x] Etapa 2: tela do motorista, fretes guardados no celular (IndexedDB)
- [ ] Etapa 3: PWA instalável + testes de tela no navegador
- [ ] Etapa 4: Supabase (login, sincronização), tela dos pais
