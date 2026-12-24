# Project Spec: Fretes (registro de fretes por quinzena)

**Source:** Conversa de brainstorm com o usuário (2026-12-21); sem doc de brainstorm salvo.
**Date:** 2026-12-21
**Deadline:** Nenhum.

## Overview
**Type:** Ferramenta interna / projeto pessoal da família

> App simples para o motorista do caminhão da família registrar cada frete no celular (mesmo sem internet) e para os pais verem a lista e o total de cada quinzena, no celular ou no computador. Substitui o caderno e a soma manual feitos pela mãe.

---

## 1. Product Requirements

### Who it's for and the job to be done
- **Target user:** (1) Motorista, com pouca familiaridade com celular e com papéis; (2) mãe e pai, que conferem e pagam/recebem.
- **Job to be done:** Quando o motorista faz um frete, ele quer registrá-lo rápido, para que no fim da quinzena os pais já tenham tudo somado sem olhar notinha por notinha.

### Problems it solves
- A mãe olha cada notinha de papel, copia dia, número CSR e valor num caderno e soma na mão.
- Notinhas físicas se perdem ou se amassam.

### Key user flows
1. **Motorista registra frete:** abre o app → toca em "Novo frete" → confirma o dia (já vem preenchido com hoje) → digita o número CSR → digita o valor → toca em "Salvar" → vê confirmação grande ("Salvo!"). Sem internet, o frete fica guardado no celular e aparece marcado como "aguardando envio".
2. **Sincronização:** quando a internet volta, os fretes pendentes são enviados sozinhos, sem o motorista fazer nada.
3. **Pais consultam:** abrem o app/site → veem a quinzena atual e podem trocar para quinzenas anteriores → veem a lista (dia, CSR, valor) e o **total** da quinzena.
4. **Histórico:** o administrador abre a tela "Histórico" e vê, do mais recente para o mais antigo, quem criou/alterou/apagou cada frete, quando e o que mudou (ex.: "Motorista alterou o valor do CSR 1195676 de R$ 70,50 para R$ 75,00"). Dá para filtrar por frete.
5. **Limpar o histórico:** o administrador abre o histórico → marca algumas atividades (ou toca "Marcar todas", ou "Selecionar as com mais de 6 meses / 1 ano") → toca "Apagar selecionadas" → o app mostra "Apagar 12 atividades? Isso não pode ser desfeito." → confirma → elas somem.
6. **Correção:** o motorista pode corrigir ou apagar um frete que ele mesmo registrou (ver pontos em aberto); os pais também podem editar/apagar.

### UI/UX
- **Tela do motorista:** uma tela inicial com um botão enorme "Novo frete" e, abaixo, os últimos fretes registrados (para ele ver que deu certo). Letra grande, alto contraste, poucos botões, nada de menus.
- **Formulário:** 3 campos, um por vez ou todos visíveis, teclado numérico para CSR e valor. Dia preenchido com hoje.
- **Estado de conexão:** indicação simples e sem jargão ("Enviado ✓" / "Guardado no celular, será enviado quando tiver internet").
- **Tela dos pais:** lista da quinzena com total em destaque no topo; botões "anterior/próxima quinzena"; layout que funciona em celular e em computador. Opção de imprimir é bem-vinda mas não obrigatória.
- **Idioma:** português do Brasil; valores em R$ (ex.: R$ 1.250,00); datas dd/mm/aaaa.
- **Acessibilidade:** alvos de toque grandes (mín. 48 px), fonte base ≥ 18 px.

### Scope and milestones

**MVP (Milestone 1):**
- App web instalável no celular (PWA) com tela do motorista: registrar frete (dia, CSR, valor).
- Funciona offline: registros ficam no celular e sincronizam sozinhos quando a internet volta.
- Tela dos pais: lista por quinzena (1–15 e 16–fim do mês) com total, navegação entre quinzenas, no celular e no computador.
- Acesso protegido: só o motorista e os pais conseguem entrar (login simples).
- Corrigir/apagar um registro.
- **Motoristas (só administradores):** tela "Motoristas" para adicionar um motorista (nome e senha), ver a lista (com quantos fretes cada um fez na quinzena), trocar a senha e desativar o acesso. Motorista desativado não entra nem grava, mas os fretes dele continuam no histórico. Cada frete mostra para os administradores qual motorista o registrou.
- **Login:** o motorista entra com **nome e senha uma única vez** e o app fica sempre logado; **sem** botão "Esqueci a senha" para ele (quem troca a senha é um administrador). Os administradores entram com e-mail e senha e **têm** a opção "Esqueci a senha" (link por e-mail).
- **Histórico de atividades (só administradores veem):** cada criação, alteração e exclusão de frete é registrada com quem fez, quando e o que mudou (valores de antes e depois). O motorista não vê o histórico, não pode alterá-lo nem apagá-lo.
- **Limpeza do histórico (só administradores):** na tela do histórico o administrador pode (a) marcar atividades uma a uma, (b) botão "Marcar todas", (c) botão "Apagar selecionadas", e (d) atalhos "Selecionar as com mais de 6 meses" e "Selecionar as com mais de 1 ano", que só marcam as atividades antigas para ele conferir e apagar. Toda exclusão pede confirmação mostrando quantas atividades serão apagadas.

**Deferred (not in the MVP, may come later):**
- Foto da notinha, cliente, origem/destino.
- Exportar para PDF/planilha, impressão formatada.
- Marcar quinzena como "paga/fechada".

**Out of scope:**
- Emissão de nota fiscal, contabilidade, controle de combustível/manutenção.
- Vários caminhões (o app tem **um caminhão e um ou mais motoristas**).

**V2 (Milestone 2):**
- Itens "Deferred" acima, conforme a família sentir falta.

**Future versions:**
- Relatório mensal e histórico anual.

---

## 2. Engineering Requirements

### Tech Stack
| Layer | Choice | Why |
|-------|--------|-----|
| Frontend | PWA em HTML/JS (React + Vite **ou** JS simples; recomendo React + Vite + TypeScript) | Um código só para celular e computador, instalável na tela inicial, sem loja de apps |
| Offline | Service Worker + IndexedDB (fila local de fretes pendentes) | Registrar sem internet e enviar depois |
| Backend + banco | Supabase (Postgres + Auth + API) **(research needed)** | Plano gratuito, sem servidor próprio, login pronto; alternativa: Firebase |
| Hospedagem do front | GitHub Pages ou Netlify/Vercel (gratuito) **(research needed)** | HTTPS é obrigatório para PWA/service worker |
| Testes | Vitest (lógica de quinzena/soma/fila) + Playwright (fluxo ponta a ponta, incluindo offline) | Provar o fluxo real |

### Architecture
> O motorista e os pais usam o mesmo app web. O celular do motorista guarda cada frete primeiro localmente (IndexedDB) e uma rotina envia os pendentes ao banco na nuvem quando houver conexão. Os pais leem do banco; o total da quinzena é calculado a partir dos registros, nunca digitado.

**Building blocks:**
- **Frontend:** duas visões no mesmo app, escolhidas pelo perfil de quem entrou (motorista vê "Novo frete"; pais veem quinzenas e totais).
- **Backend:** Supabase com regras de acesso por usuário (row-level security).
- **Database:** tabela de fretes e tabela de histórico. O histórico é gravado **pelo próprio banco** (gatilho/trigger), não pelo app, para que o motorista não consiga pular o registro nem adulterá-lo.
- **Auth:** Supabase Auth. Administradores: e-mail e senha, com "Esqueci a senha" por e-mail. Motoristas: nome de usuário e senha; internamente o app transforma o nome numa identificação interna (ex.: `joao@motorista.meusfretes.app`, e-mail que não precisa existir). Criar motorista, trocar senha e desativar passam por uma **Edge Function** do Supabase, que usa a chave secreta `service_role` guardada nos *secrets* do Supabase (nunca no código nem no app) e só aceita quem é administrador. Para o motorista, entrada o mais fácil possível (ficar logado "para sempre" no aparelho; PIN curto ou link mágico no primeiro acesso) **(research needed)**.
- **File storage:** não necessário no MVP.
- **Limpeza do histórico:** a exclusão passa por regra no banco que só aceita administradores (nunca o motorista). Cada limpeza deixa uma linha-resumo no próprio histórico ("Mãe apagou 12 atividades em 22/12/2026"), sem o conteúdo apagado, para saber que houve limpeza.

```
Motorista → App (IndexedDB, fila offline) ──(quando online)──> Supabase (Postgres) <── App ← Pais (celular/PC)
```

### Data Model
- **historico** (nunca editado; só um administrador pode apagar linhas, nunca o motorista): `id`, `frete_id`, `acao` (criou/editou/apagou), `quem` (usuário), `quando` (hora do servidor), `feito_em_aparelho` (hora no celular, útil quando o registro foi feito offline), `antes` e `depois` (cópia dos campos do frete).
- **frete:** `id` (UUID gerado no celular, evita duplicar no reenvio), `data` (dia do frete), `csr` (texto, pois pode ter zeros à esquerda), `valor_centavos` (inteiro, evita erro de arredondamento), `criado_por`, `criado_em`, `atualizado_em`, `apagado_em` (apagar de forma reversível).
- **Quinzena:** não é tabela; calculada pela data: dias 1–15 = 1ª; dia 16 até o último dia do mês = 2ª.

### External Services and Setup
- Conta no Supabase (gratuita) e um projeto criado — **quem faz:** o usuário (ou eu guiando).
- Repositório no GitHub (usuário `liviaksena` já está logado no `gh`) — **eu crio**, com commits e push ao longo do trabalho.
- Hospedagem gratuita com HTTPS — configurar no fim do MVP.

### Research Needed
- Supabase vs. Firebase para sincronização simples com offline.
- Forma de login mais simples para o motorista (PIN, link mágico, ou conta compartilhada do aparelho).
- Comportamento de PWA offline no navegador/celular real do motorista (Android? iPhone? qual versão?).

---

## 3. Verification: Success and Proof

### Successful Outcome
No dia 16, a mãe abre o app (celular ou computador), vê a quinzena de 1 a 15 com todos os fretes registrados pelo motorista e o total já somado, e confere que bate com as notinhas, sem usar o caderno.

### Verification Criteria and Methods
| Criterion | How to verify | Passing result |
|-----------|---------------|----------------|
| Registrar frete com 3 campos | Teste Playwright: preencher dia, CSR, valor e salvar | Frete aparece na lista do motorista e no banco com os valores exatos |
| Total correto da quinzena | Teste unitário + e2e com fretes em 1, 15, 16 e 31 | Dia 15 entra na 1ª quinzena, dia 16 na 2ª; soma igual à soma manual, em centavos exatos |
| Mês com 28/29/30/31 dias | Teste unitário em fev (bissexto e não), abr e dez | 2ª quinzena termina no último dia correto |
| Offline | Playwright com rede desligada: registrar 3 fretes, religar a rede | Os 3 ficam visíveis como "guardado no celular"; ao voltar a rede aparecem no banco e a marcação muda para "enviado" |
| Sem duplicar | Religar a rede, derrubar no meio do envio e reenviar | Cada frete aparece exatamente uma vez no banco |
| Pais veem do celular e do PC | Abrir como mãe em viewport de celular e de desktop | Lista e total legíveis e idênticos nos dois |
| Navegar quinzenas | Tocar "anterior" e "próxima" | Lista e total mudam para a quinzena correta |
| Corrigir/apagar | Editar valor e apagar um frete | Total recalculado; frete apagado some da lista |
| Acesso protegido | Abrir o app sem login e com conta de outra pessoa | Sem login não vê dados; só as 3 contas autorizadas acessam |
| Valor inválido | Salvar com CSR ou valor vazio, valor 0 ou negativo | Mensagem clara em português e nada é salvo |
| Histórico registra tudo | Criar, editar e apagar um frete como motorista | Aparecem 3 linhas no histórico com autor, hora e valores de antes/depois corretos |
| Histórico invisível ao motorista | Tentar ler e alterar a tabela de histórico logado como motorista (pela tela e por chamada direta à API) | Nenhum dado devolvido; alteração e exclusão recusadas pelo banco |
| Só administrador apaga histórico | Tentar apagar linhas do histórico logado como motorista (tela e chamada direta à API) e como administrador | Motorista: recusado pelo banco, nada some; administrador: as linhas selecionadas somem |
| Selecionar e apagar | Como administrador: marcar 2 atividades e apagar; usar "Marcar todas" e apagar | Só as marcadas somem; com "Marcar todas", todas somem; a confirmação mostra a quantidade correta |
| Atalhos 6 meses / 1 ano | Criar atividades com datas de 1 mês, 7 meses e 13 meses atrás; usar cada atalho | "6 meses" marca as de 7 e 13 meses; "1 ano" marca só a de 13 meses; a de 1 mês nunca é marcada |
| Aviso e cancelar | Tocar "Apagar selecionadas" e cancelar a confirmação | Nada é apagado |
| Registro da limpeza | Apagar atividades como administrador | Fica uma linha-resumo com quem apagou, quando e quantas, sem o conteúdo |
| Histórico de registro offline | Registrar frete sem internet e sincronizar depois | Linha do histórico existe, com a hora do aparelho e a hora do servidor |
| Histórico visível ao administrador | Abrir a tela de histórico como mãe/pai | Lista completa em ordem do mais recente, com filtro por frete |
| Adicionar motorista | Como administrador, adicionar "João" com senha; entrar no app com nome e senha | João entra, registra um frete, e o administrador vê o frete com o nome dele |
| Motorista não administra | Chamar a função de criar/trocar senha/desativar logado como motorista | Recusado, nada muda |
| Desativar motorista | Desativar João e tentar entrar e gravar com a sessão que ele já tinha | Acesso e gravação recusados; fretes antigos continuam visíveis e no histórico |
| Trocar senha | Administrador troca a senha de João | Senha antiga deixa de funcionar e a nova funciona |
| Esqueci a senha (admin) | Pedir recuperação com o e-mail de um administrador | E-mail de recuperação chega e permite definir nova senha |
| Facilidade para o motorista | Teste com o motorista real: registrar um frete sem ajuda | Conclui em menos de 1 minuto, sem ajuda (**verificação humana**) |

### End-to-End Proof
- **Environment:** Local, depois o site publicado.
- **How it's driven:** Playwright em navegador com emulação de celular (para o motorista) e desktop (para os pais), alternando a rede entre online/offline.
- **Starting state and inputs:** Banco de teste vazio; 3 contas; fretes de exemplo, como (dia 1, CSR 1001, R$ 350,00), (dia 15, CSR 1002, R$ 420,50), (dia 16, CSR 1003, R$ 200,00).
- **Steps:** Motorista entra → fica offline → registra 3 fretes → volta online → mãe entra no computador → abre a quinzena de 1 a 15 → confere lista e total → muda para a quinzena de 16 a 31.
- **Expected final result:** 1ª quinzena mostra 2 fretes e total R$ 770,50; 2ª mostra 1 frete e total R$ 200,00.
- **Evidence to capture:** Saída dos testes, capturas de tela das duas telas, linhas gravadas no banco (uma por frete, sem duplicatas).

### Verification Constraints
- Teste no aparelho real do motorista e a opinião dele sobre a facilidade exigem o usuário/motorista; sem isso, esse critério fica **não verificado**.
- O offline em iPhone/Android reais só pode ser confirmado com o aparelho; o Playwright apenas simula.

---

## Assumptions and Open Questions
- **Assumption:** O motorista usa um celular com navegador moderno (Android/Chrome ou iPhone/Safari). Se for aparelho muito antigo, pode ser preciso ajustar.
- **Assumption:** Há só um motorista e um caminhão. Se mudar, o modelo de dados precisa de uma coluna de motorista/veículo.
- **Assumption:** O dia do frete vem preenchido com hoje, mas pode ser alterado.
- **Decidido (2026-12-21):** O motorista edita/apaga só os registros **do próprio dia**; qualquer outra alteração é só do administrador (pais).
- **Decidido:** O motorista fica sempre logado. O usuário cria a conta dele e deixa o app pronto no aparelho; só se a sessão cair o usuário reentrega o login.
- **Decidido:** Celular do motorista é provavelmente Android.
- **Decidido:** O número CSR é numérico e **não se repete** (ex.: 15/12, CSR 1195676, R$ 70,50). O app recusa CSR já registrado. Vários fretes no mesmo dia são normais.
- **Decidido:** Repositório público, então nenhuma chave secreta entra no código.
- **Decidido (2026-12-22):** Haverá histórico de atividades (criar, alterar, apagar) visível só para administradores.
- **Assumption:** "Opção dos últimos 6 meses ou 1 ano" significa selecionar/apagar as atividades **mais antigas** que 6 meses ou 1 ano (guardando as recentes). Se a ideia era o contrário (apagar só as dos últimos 6 meses), é só trocar.
- **Recomendação (a confirmar):** não apagar o histórico automaticamente sem o administrador ver; os atalhos só marcam, e o administrador confere e confirma. Assim nada some por engano. Pode virar limpeza 100% automática depois, se preferirem.
- **Recomendação (a confirmar):** oferecer "Baixar histórico (planilha)" antes de apagar, para guardar uma cópia. Entra na versão 2.
- **Decidido (2026-12-23):** O motorista vê só a lista de fretes (sem total em dinheiro) e, por padrão, só a quinzena atual.
- **Decidido:** A tela dos administradores é uma lista simples, em ordem de dia, com o total da quinzena grande no topo.
- **Decidido:** Os administradores também registram fretes, em qualquer data; o histórico mostra que foi feito por eles.
- **Decidido:** Edição feita offline pelo motorista vale pela hora do celular: se foi feita no dia do frete, é aceita mesmo enviada depois (janela de 3 dias, e o histórico mostra a hora do celular e a do servidor).
- **Decidido (2026-12-23):** Pode haver vários motoristas. Administradores adicionam motoristas (nome e senha, digitados uma vez no celular dele), veem a lista, trocam senha, desativam e veem quem fez cada frete. Motorista não tem "Esqueci a senha"; administradores têm.
- **Assumption:** O número CSR é único entre todos os motoristas.
- **Open question:** Por quanto tempo guardar o histórico por padrão? (Recomendo: para sempre, até o administrador limpar; é pouco dado.) — usuário.
- **Open question:** Os dados ficam no Supabase (nuvem gratuita). Tudo bem para a família? — usuário.

## What Agents Should Ask You
- **Check with me first:** **antes de qualquer commit/push** (sugerir o que vale commitar),  criar contas/projetos em serviços externos (Supabase, hospedagem), qualquer coisa que envie dados para fora, tornar o repositório público, e mudar o formato dos dados depois que houver fretes reais registrados.
- **Git:** criar o repositório no GitHub, e fazer commits pequenos e push a cada etapa concluída, como o usuário pediu.
