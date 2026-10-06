# Dívida Técnica — Registro de Resolvidas

Histórico append-only de DTs resolvidas ou descartadas, cada entrada com a prova do fechamento — mantido para rastreabilidade, nunca apagado.

**Status:** ativo — alimentado conforme DTs vão sendo fechadas. **Não apagar entradas.**
**DTs ativas** vivem em [`../../debt/DIVIDA_TECNICA_CONSOLIDADA.md`](../../debt/DIVIDA_TECNICA_CONSOLIDADA.md) (registro canônico) e [`../../debt/DIVIDAS_PENDENTES.md`](../../debt/DIVIDAS_PENDENTES.md) (view priorizada).
**Regras do ciclo de vida:** [`../../process/DT_GUIDE.md`](../../process/DT_GUIDE.md) — formato da entrada de fechamento na §6.4, checklist na §8.

---

## Como registrar um fechamento

1. A entrada é criada **aqui primeiro**, antes de remover a DT dos registries ativos — e precisa **bastar sozinha**: quem a lê não deve precisar dos registros que foram removidos.
2. Conteúdo mínimo de cada entrada: **data**, **o que mudou**, **`arquivo:linha` da guarda E do call site**, **teste discriminador** (e que ele foi provado discriminador) e **a prova em runtime** (comando + output observado). Fechamento por decisão ou descarte registra a decisão, quem a tomou e a data.
3. Agrupar por origem (PLAN/PROMPT ou contexto) em seções `## §N — <Origem>`, adicionadas ao índice abaixo.
4. **DT resolvida é removida** de `docs/debt/` — este arquivo é o único lugar onde ela continua existindo. Nada daqui volta para os registries ativos.

Formato de linha (exemplo fictício em [`DT_GUIDE.md §6.4`](../../process/DT_GUIDE.md)):

```markdown
| # | DT | Status | Resolução |
|---|---|---|---|
```

---

## Índice

| Seção | Origem | DTs |
|---|---|---|
| [§1](#1--prompt_tpl_acordo_de_entrega) | [PROMPT_TPL_ACORDO_DE_ENTREGA](PROMPT_TPL_ACORDO_DE_ENTREGA.md) | nenhuma resolvida; marco de execução |
| [§2](#2--prompt_tpl_fecho_camada_de_trabalho) | [PROMPT_TPL_FECHO_CAMADA_DE_TRABALHO](PROMPT_TPL_FECHO_CAMADA_DE_TRABALHO.md) | nenhuma resolvida; marco de execução |

Ao registrar um fechamento de origem nova, crie a seção `## §N — <Origem>` abaixo e adicione-a a este índice.

---

## §1 — PROMPT_TPL_ACORDO_DE_ENTREGA

**Marco de execução, 2026-10-01.** Template 1.9.0 publicado: acordo de entrega, PLAN de coordenação, `Responsável` e `Coordenação` no TEMPLATE_PLAN, ADR-0004 aceita e ADR-0006 arquivada como rejeitada. ETAPA 8: `npm run lint:docs` exit 0 com 5 ADRs e 625 regras em 22 documentos; `npm test` com 6 suítes, 5 pass, 0 fail e 1 skip; mutação M1 reprovou com Jaccard 1.00 e o hash voltou ao original. Nenhuma DT resolvida; uma DT nova nasceu aberta, na seção §1 da [CONSOLIDADA](../../debt/DIVIDA_TECNICA_CONSOLIDADA.md).

## §2 — PROMPT_TPL_FECHO_CAMADA_DE_TRABALHO

**Marco de execução, 2026-10-04.** Frente `tpl` de `pf:docs/work/PLAN_PF_CONSOLIDACAO_CAMADA_DE_TRABALHO.md`: o [PLAN_PF_CAMADA_DE_TRABALHO](PLAN_PF_CAMADA_DE_TRABALHO.md) fechou como `Executado`, com o checklist §7 reexecutado e a nota de fecho, e está arquivado nesta pasta; os anexos ficam em `docs/work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/`. ETAPA 5: `npm run lint:docs` com exit 0; `npm test` com 6 suítes, 5 pass, 0 fail e 1 skip. Nenhuma DT resolvida nem criada; a `DT-TPL-ADR-REJEITADA-SEM-GUARDA` segue aberta.
