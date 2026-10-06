# Dívida Técnica — Registro Consolidado

Registro canônico e fonte de verdade de todas as DTs ativas do projeto: descrição completa, arquivos, decisões e histórico de cada uma.

**Status:** ativo — alimentado conforme PROMPTs e tarefas avulsas vão completando.
**View de trabalho priorizada:** [`DIVIDAS_PENDENTES.md`](./DIVIDAS_PENDENTES.md) (índice por criticidade; aponta para as seções daqui).
**Regras completas do ciclo de vida:** [`../process/DT_GUIDE.md`](../process/DT_GUIDE.md) — em especial os formatos de entrada (§6) e o checklist de fechamento (§8).

---

## Propósito

Centralizar as **DTs ativas** (findings em monitoramento + resíduos de PROMPTs executados que não foram resolvidos durante a entrega) num único ponto de leitura.

**Não é uma lista de bugs.** Bug ativo vai para incidente/issue. Aqui ficam: findings de execução, DTs estruturais (refactor não-trivial), DTs dependentes de gatilho, DTs bloqueadas por decisão, DTs de calibração/UX, DTs operacionais e DTs de documentação.

## Política de inclusão e ciclo de vida

Quando um PROMPT é concluído (par movido para [`../work/done/`](../work/README.md)):

1. Extrair a tabela FINDINGS E DÍVIDA TÉCNICA final do PROMPT.
2. Para cada resíduo: confirmar que **não** foi resolvido durante a execução; criar a entrada na seção de origem correspondente **e** a linha em [`DIVIDAS_PENDENTES.md`](./DIVIDAS_PENDENTES.md); se houver gatilho objetivo, documentá-lo de forma conferível.
3. Manter referência cruzada ao PROMPT de origem. Não duplicar entre seções — DT de origem dupla referencia ambas.

Quando uma DT é **resolvida**:

1. **Criar a entrada em [`DIVIDA_TECNICA_RESOLVIDA.md`](../work/done/DIVIDA_TECNICA_RESOLVIDA.md) primeiro** — data, o que mudou, `arquivo:linha` da guarda **e** do call site, teste discriminador. A entrada precisa **bastar sozinha**.
2. **Só então REMOVER** a entrada daqui **e** de `DIVIDAS_PENDENTES.md`. **Não se tacha — remove-se.** Nada de resolvido deve voltar para este documento — e nada de resolvido deve **ficar** neste documento.
3. Se fechou **em parte**: registrar o fechamento lá **e** manter aqui uma entrada **reescrita, reduzida ao resíduo real**, marcada `⚠️ PARCIAL`.
4. Antes de remover, **confirmar por `grep` do ID** que existe contrapartida na RESOLVIDA; depois de remover, o `grep` em `docs/debt/` devolve 0 ocorrências.

**Marcador `[⏸️ represada]`:** DT que só aciona sob gatilho externo continua **aqui, aberta e com o texto intacto** (este é o registro canônico), ganha o marcador na linha e sai da view de trabalho — a condição de disparo conferível fica em [`DIVIDAS_REPRESADAS.md`](./DIVIDAS_REPRESADAS.md).

**IDs:** `DT-<DOMINIO>-<N>` ou `DT-<DOMINIO>-<SLUG>` — imutáveis; ver [`DT_GUIDE.md §3.3`](../process/DT_GUIDE.md).

---

## Índice por origem

| Seção | Origem | Status | DTs ativas |
|---|---|---|---|
| [§1](#1--prompt_tpl_acordo_de_entrega) | [PROMPT_TPL_ACORDO_DE_ENTREGA](../work/done/PROMPT_TPL_ACORDO_DE_ENTREGA.md) | executado 2026-10-01 | 1 |

Ao registrar a primeira DT de uma origem nova (PROMPT ou contexto), crie abaixo uma seção `## §N — <Origem>` numerada sequencialmente, adicione-a a este índice e use o formato de entrada do [`DT_GUIDE.md §6.1`](../process/DT_GUIDE.md).

---

## §1 — PROMPT_TPL_ACORDO_DE_ENTREGA

### [PROMPT_TPL_ACORDO_DE_ENTREGA] ADR rejeitada no diretório ativo passa no lint

- **ID:** DT-TPL-ADR-REJEITADA-SEM-GUARDA
- **Tipo:** Dívida técnica
- **Severidade:** 🟢 Baixa
- **Arquivo afetado:** `scripts/lint-doc-links.js` (função `checkArchivedAdrs`, linha ~113)
- **Descrição:** O README de ADRs §4 ganhou o estado `Rejeitada`, que vive em `adr/archived/`. O `[lint:adr-archived]` só procura `Substituída por` na seção Status, então uma ADR marcada `Rejeitada` e não movida passa no `npm run lint:docs`.
- **Decisão tomada:** A entrega de 2026-10-01 era só de documentação; guarda nova exige teste discriminador e prova por mutação, que ficaram para esta DT. A única ADR rejeitada até aqui já foi movida para `archived/` no mesmo ato.
- **Impacto / Risco:** Quem lê o diretório ativo toma a decisão rejeitada por proposta em aberto. Não quebra build nem execução.
- **Fix proposto:** acrescentar `Rejeitada` ao padrão da linha ~113, ajustar a mensagem de erro e cobrir com teste que falha com a guarda removida.
- **Data:** 2026-10-01
