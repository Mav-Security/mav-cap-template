# Pull Request

Modelo de descrição de PR: rastreabilidade da mudança (PLAN/PROMPT, DTs, ADRs) e comprovação do Definition of Done de três portas.

<!-- Substitua o parágrafo acima por 1–3 frases suas: o que muda e por quê. -->

## 1. Rastreabilidade

### PLAN/PROMPT relacionados

<!-- Caminho do par em docs/work/ (ou docs/work/done/, se esta mudança o
     conclui). Mudança sem PLAN/PROMPT (ex.: correção trivial de doc) exige
     justificativa de 1 frase aqui. -->

- PLAN: `docs/work/PLAN_<DOMINIO>_<SLUG>.md`
- PROMPT: `docs/work/PROMPT_<DOMINIO>_<SLUG>.md`

### DTs abertas/fechadas

<!-- IDs no formato DT-<DOMINIO>-<N> ou DT-<DOMINIO>-<SLUG>.
     Aberta  → registrada em docs/debt/DIVIDAS_PENDENTES.md E em
               docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md.
     Fechada → entrada em docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md e
               REMOVIDA (não tachada) dos registries ativos.
     "Nenhuma" também é resposta válida. -->

- Abertas: nenhuma
- Fechadas: nenhuma

### ADRs

<!-- ADRs criados ou referenciados pela mudança (docs/architecture/adr/).
     Decisão arquitetural nova sem ADR não passa na revisão. -->

- Nenhum

### Capacidades de IA

<!-- Só quando a mudança toca prompt, modelo, parâmetro, operação, contexto ou
     conhecimento de uma capacidade de IA (docs/standards/ai-capabilities.md).
     Texto de prompt novo é arquivo de versão nova — nunca edição do publicado.
     "Nenhuma" é a resposta quando a mudança não toca IA. -->

- Ficha: nenhuma <!-- docs/ai/FICHA_<ID>.md — estado antes → depois -->
- Snapshot: nenhum <!-- S<n> novo no histórico da ficha, e o que mudou -->
- Avaliação com modelo real: não se aplica <!-- a "Linha para a ficha" impressa pela suíte -->

## 2. Definition of Done — três portas

<!-- As três portas são cumulativas. Marcar sem evidência é exatamente o
     anti-padrão que este checklist existe para impedir. -->

- [ ] **Porta 1 — Checklist verde:** todos os itens do checklist do PLAN/PROMPT estão marcados.
- [ ] **Porta 2 — Suíte verde:** `npm test` e `npm run lint:docs` saem com código 0 nesta branch.
- [ ] **Porta 3 — Validação em runtime:** o comando de validação foi executado e o output esperado foi observado (evidência abaixo).

### Evidência da Porta 3

```text
comando executado:
output observado (trecho relevante):
```

> Sem a Porta 3: abra `DT-VALIDATION-RUNTIME-PENDING-<NN>` com (1) o comando exato, (2) o output esperado e (3) o bloqueador — e o par PLAN/PROMPT **não** vai para `docs/work/done/`.

## 3. Referências

- [Guia de PLAN](../docs/process/PLAN_GUIDE.md) · [Guia de PROMPT](../docs/process/PROMPT_GUIDE.md) · [Ciclo de DT](../docs/process/DT_GUIDE.md) · [ADRs](../docs/architecture/adr/README.md) · [Capacidades de IA](../docs/standards/ai-capabilities.md)
