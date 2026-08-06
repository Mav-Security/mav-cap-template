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

*Registro vazio — nenhuma DT resolvida até 2026-08-04. Ao registrar o primeiro fechamento, crie a seção `## §1 — <Origem>` abaixo e adicione-a a este índice.*
