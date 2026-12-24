# Meus Fretes

App simples para o motorista do caminhão da família registrar cada frete no celular (**dia, número CSR (comprovante de serviço realizado) e valor**), mesmo sem internet, e para os administradores (os donos do caminhão) verem a lista e o total de cada quinzena.

Substitui o caderno e a soma feita à mão a cada quinzena (dia 1 a 15 e dia 16 até o fim do mês).

> **Status:** em construção. Veja o que já funciona e o que falta em [Progresso](#progresso).

## O que o app faz

**Para o motorista**
- Registra um frete com três campos: dia (já vem com a data de hoje), número CSR e valor.
- Funciona **sem internet**: os registros ficam guardados no celular.
- Corrige ou apaga só os fretes **do dia de hoje**.
- Telas simples, com botões e letras grandes.

**Para os administradores** *(ainda não construído)*
- Veem a lista e o **total de cada quinzena**, no celular ou no computador.
- Corrigem ou apagam qualquer frete.
- Consultam o **histórico de atividades** (quem criou, alterou ou apagou, quando e o que mudou) e podem limpá-lo.

## Regras importantes
- O número CSR não se repete. Vários fretes no mesmo dia são normais.
- Quinzenas: dia 1 a 15 e dia 16 até o último dia do mês.
- O dinheiro é guardado em centavos (inteiros), para a soma nunca errar.

## Progresso
- [x] **Etapa 1:** projeto base e regras de quinzena e dinheiro, com testes
- [x] **Etapa 2:** tela do motorista, com fretes guardados no celular
- [x] **Etapa 3:** app instalável (PWA) que abre sem internet, e testes de tela
- [ ] **Etapa 4:** nuvem (Supabase): logins, sincronização, histórico e tela dos administradores
- [ ] **Etapa 5:** publicar na internet e testar no celular do motorista

O plano completo, com decisões e como verificar cada coisa, está em [`plans/project_spec.md`](plans/project_spec.md).

## Como rodar no seu computador

Você precisa do [Node.js](https://nodejs.org) instalado.

```bash
cd app
npm install
npm run dev -- --host
```

Abra o endereço que aparecer (normalmente http://localhost:5173/). Para ver no celular, ele precisa estar no mesmo Wi-Fi: use o endereço "Network" mostrado no terminal.

### Outros comandos (dentro da pasta `app`)

| Comando | Para que serve |
|---|---|
| `npm test` | Testes das regras (quinzena, dinheiro, validação de fretes) |
| `npm run test:e2e` | Testes de tela num navegador simulando celular, incluindo o modo sem internet. Na primeira vez rode `npx playwright install chromium` |
| `npm run build` | Gera a versão final do app na pasta `dist` |
| `npm run lint` | Verifica o código |

## Como é feito
- **Tela:** React + TypeScript, montado com Vite.
- **Funcionar offline:** PWA (service worker) e IndexedDB, o armazenamento do próprio navegador.
- **Nuvem (próxima etapa):** Supabase, com banco de dados e login.
- **Testes:** Vitest (regras) e Playwright (telas).

## Estrutura
```
app/            o aplicativo
  src/lib/      regras (quinzena, dinheiro, fretes, armazenamento)
  src/App.tsx   telas
  e2e/          testes de tela
plans/          especificação do projeto
```

## Segurança
O repositório é público. **Nenhuma senha ou chave secreta deve ser colocada no código.** Os dados dos fretes ficam só no celular até a etapa da nuvem.
