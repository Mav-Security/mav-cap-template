---
name: close-dt
description: Fecha uma DT verificando o DoD de três portas ANTES de mover qualquer registro e executa a dança completa dos registries (RESOLVIDA primeiro, remoção da CONSOLIDADA e da PENDENTES, arquivamento do par).
---

# /close-dt — fechar uma dívida técnica com prova

Fecha a DT `<ID>` na ordem exigida pelo [DT_GUIDE.md](../../../docs/process/DT_GUIDE.md) §4.2: DoD de três portas comprovado **antes** de tocar os registries; entrada na RESOLVIDA **primeiro**; só então remoção (nunca tachadura) da CONSOLIDADA e da PENDENTES; por fim, arquivamento do par em `docs/work/done/` quando a entrega concluir.

## Entrada exigida

- `<ID>` da DT, no formato `DT-<DOMINIO>-<N>` ou `DT-<DOMINIO>-<SLUG>` (DT_GUIDE §3.3).

## FASE 1 — Localizar e entender a DT

1. `grep -n "<ID>" docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md` → deve encontrar a entrada canônica. **0 hits → abortar**: conferir `grep -n "<ID>" docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md` (já fechada?) e reportar ao operador.
2. `grep -n "<ID>" docs/debt/DIVIDAS_PENDENTES.md docs/debt/DIVIDAS_REPRESADAS.md` — anotar onde a DT aparece: define quais arquivos serão limpos na FASE 3.
3. Ler a entrada completa na CONSOLIDADA (tipo, severidade, arquivo afetado, decisão tomada, gatilho) e o PROMPT/PLAN de origem citado nela, se houver.

## FASE 2 — Portão DoD: as três portas ANTES de mover qualquer coisa

Nenhum registro é alterado antes de as três portas estarem comprovadas (DT_GUIDE §4.2 e §8; [PROMPT_GUIDE.md](../../../docs/process/PROMPT_GUIDE.md) §7):

- [ ] **Porta 1 — Checklist verde:** todo item do checklist do fix verificado agora (re-medir, não herdar de briefing — DT_GUIDE §7.4). Para gap declarado fechado, exigir **`arquivo:linha` da guarda E do call site** — mecanismo sem chamador é inerte e o gap está aberto (§7.1). Exigir o **teste discriminador**: arquivo de teste citado + prova de que ele falha com a guarda removida (§7.2).
- [ ] **Porta 2 — Suíte verde:** rodar `npm test` → exit 0 (contrato 0/42/FAIL — [testing.md](../../../docs/standards/testing.md) §2). Anotar as contagens reais (`N passed, 0 failed`).
- [ ] **Porta 3 — Runtime observado:** executar o comando de validação em runtime e colar o **output real observado** — valor concreto, nunca "sem erros".

**Porta 3 impossível agora** (sem ambiente, sem credencial, sem dados)? **NÃO fechar.** Registrar `DT-VALIDATION-RUNTIME-PENDING-<SUFIXO>-<NN>` (DT_GUIDE §6.5) com os 3 campos obrigatórios — (1) comando exato, (2) output esperado concreto, (3) bloqueador — em PENDENTES + CONSOLIDADA, e **PARAR**: o par não vai para `done/` enquanto ela estiver aberta.

**Fechamento parcial** (só parte da DT fechou)? Seguir DT_GUIDE §4.3: registrar na RESOLVIDA **o que fechou** (com a mesma prova de um fechamento total) e **reescrever** a entrada na CONSOLIDADA e a linha na PENDENTES **reduzidas ao resíduo real**, marcadas `⚠️ PARCIAL` — o texto antigo não fica. Pular as remoções da FASE 3 (a DT continua ativa) e a FASE 4.

## FASE 3 — A dança dos registries (a ordem importa)

1. **RESOLVIDA primeiro.** Em `docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md`: criar (ou reutilizar) a seção `## §N — <Origem>` do PROMPT/contexto de origem, adicionar a linha no formato do DT_GUIDE §6.4 — **data, o que mudou, `arquivo:linha` da guarda E do call site, teste discriminador (provado discriminador), prova em runtime (comando + output)** — e atualizar a tabela `## Índice`. A entrada precisa **bastar sozinha**. Se o arquivo ainda traz a linha "*Registro vazio — …*", substituí-la pela primeira seção real.
2. **Conferir a contrapartida antes de remover:** `grep -c "<ID>" docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md` → ≥1. Sem contrapartida, **não remover nada**.
3. **REMOVER da CONSOLIDADA** (`docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md`) — remover, **nunca tachar**: apagar a entrada inteira; se era a última da seção `## §N — <Origem>`, apagar a seção e a linha correspondente da tabela `## Índice por origem`, atualizando as contagens.
4. **REMOVER da PENDENTES** (`docs/debt/DIVIDAS_PENDENTES.md`): apagar a linha da tabela da seção onde vivia (`## 1. ✅ Acionável agora — N DTs` ou `## 2. ⛔ Aguardando decisão — N DTs`) e atualizar a contagem `— N DTs` do heading.
5. **Se estava represada:** apagar também a linha da tabela `## Registro — N DTs` de `docs/debt/DIVIDAS_REPRESADAS.md` (atualizando a contagem) — o marcador `[⏸️ represada]` desaparece junto com a entrada da CONSOLIDADA.

## FASE 4 — Arquivamento do par (quando o fechamento conclui a entrega)

Executar apenas se esta DT era a última pendência de um par PLAN/PROMPT em `docs/work/` — DoD das 3 portas do PROMPT completo e **nenhuma** `DT-VALIDATION-RUNTIME-PENDING-*` ativa (PROMPT_GUIDE §7.2):

1. **Nota de fecho no PLAN** ([PLAN_GUIDE.md](../../../docs/process/PLAN_GUIDE.md) §7): blockquote `✅ EXECUTADO E VALIDADO EM RUNTIME` após o cabeçalho, com o que foi entregue/provado e o que a execução ensinou — criar se ainda não existir e mudar o `Status` para `Executado`.
2. **Mover o par**, nomes intactos: `docs/work/PROMPT_<NOME>.md` e `docs/work/PLAN_<NOME>.md` → `docs/work/done/`. **PLAN-pai compartilhado** com PROMPTs irmãos ainda em curso permanece em `docs/work/` até o último irmão concluir.
3. **Corrigir links cruzados:** `grep -rln "work/PROMPT_<NOME>\|work/PLAN_<NOME>" docs/ srv/ test/` — para cada hit fora de `done/`, trocar o caminho antigo por `docs/work/done/<arquivo>.md`.

Par ainda com trabalho aberto → não mover; registrar no cabeçalho do PROMPT: `**Status (AAAA-MM-DD):** parcial — <o que falta>. Move para done/ após <gatilho>.`

## FASE 5 — Validação final (toda grepável)

- [ ] `grep -rn "<ID>" docs/debt/` → **0 ocorrências** (fechamento total) — removida, não tachada.
- [ ] `grep -c "<ID>" docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md` → ≥1.
- [ ] `grep -n "~~" docs/debt/DIVIDAS_PENDENTES.md docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md docs/debt/DIVIDAS_REPRESADAS.md` → 0 (nada tachado nos registries ativos).
- [ ] Contagens dos headings atualizadas nos arquivos tocados (`— N DTs`).
- [ ] Se FASE 4 executada: `ls docs/work/done/PROMPT_<NOME>.md docs/work/done/PLAN_<NOME>.md` → presentes; ausentes de `docs/work/`; grep de links antigos → 0.
- [ ] `npm run gen:index` e depois `npm run lint:docs` → exit 0.
- [ ] Nenhuma operação git executada — commit/branch/PR são atos exclusivos do operador humano.

## Regras de honestidade (resumo do DT_GUIDE §7)

Nunca declarar fechado o que não está; guarda sem call site é gap aberto; teste que passa com e sem o fix não prova nada; suíte verde não prova ausência de regressão (para onda paralela de mudanças, acionar o subagente `revisor-adversarial`); meia-vitória não vira vitória.
