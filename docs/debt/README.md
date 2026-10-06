# Dívida técnica — porta de entrada

Mapa dos registries de dívida técnica: o que está aberto, como fechar com prova e onde vive o histórico.

---

## 1. Qual arquivo abrir

| Arquivo | O que é | Use quando |
|---|---|---|
| [`DIVIDAS_PENDENTES.md`](./DIVIDAS_PENDENTES.md) | **View de trabalho.** Índice priorizado das DTs ativas, mais crítica no topo. A coluna `§` aponta para o detalhe na CONSOLIDADA. | **Comece aqui.** "O que eu pego agora?" |
| [`DIVIDA_TECNICA_CONSOLIDADA.md`](./DIVIDA_TECNICA_CONSOLIDADA.md) | **Registro canônico / fonte de verdade.** Descrição completa de cada DT: arquivos, contexto, decisões, histórico. | Você já escolheu uma DT e precisa do contexto inteiro. |
| [`DIVIDAS_REPRESADAS.md`](./DIVIDAS_REPRESADAS.md) | **Trabalho adiado de propósito**, cada item com o **gatilho conferível** que o destrava. **Não é backlog** — ninguém deve "pegar um item daqui" por iniciativa própria. | Você quer saber por que algo óbvio não foi feito. |

**Não existe nesta pasta:** DT resolvida. O histórico vive em [`../work/done/DIVIDA_TECNICA_RESOLVIDA.md`](../work/done/DIVIDA_TECNICA_RESOLVIDA.md), junto dos pares PLAN/PROMPT arquivados (ver [`../work/README.md`](../work/README.md)).

As regras completas — estados, transições, formatos de entrada, gatilhos — estão no guia normativo: [`../process/DT_GUIDE.md`](../process/DT_GUIDE.md). Esta página é só o mapa.

---

## 2. Ciclo de vida em quatro linhas

| Evento | O que fazer |
|---|---|
| **DT nasce** | Entrada em **PENDENTES** (na prioridade certa) **e** em **CONSOLIDADA** (detalhe). |
| **DT fecha 100%** | Entrada nova na [`RESOLVIDA`](../work/done/DIVIDA_TECNICA_RESOLVIDA.md) **primeiro** — depois **REMOVER** de PENDENTES **e** de CONSOLIDADA. |
| **DT fecha em parte** | Fica nos dois arquivos, **reescrita e reduzida ao resíduo real** (`⚠️ PARCIAL`). Meia-vitória não vira vitória. |
| **DT bloqueada por gatilho externo** | Vai para **REPRESADAS**, com a condição de disparo conferível; ganha `[⏸️ represada]` na CONSOLIDADA. |

> ### A regra que mais se perde
> **DT resolvida SAI da CONSOLIDADA e da PENDENTES — remove-se, não se tacha.**
> Texto riscado empilha ruído e faz o leitor seguinte reler dívida morta. O histórico completo já vive na RESOLVIDA — manter 0 ocorrências de texto tachado nos registries ativos é intencional.

> ### Regra de ouro da honestidade
> Nunca declare fechado o que não está. Um fix só conta com **guarda E call site** (`arquivo:linha` dos dois lados) e **teste discriminador** — e suíte verde **não** prova ausência de regressão. As sete regras de honestidade estão em [`DT_GUIDE.md §7`](../process/DT_GUIDE.md).

---

## 3. Como validar que você não quebrou nada

```bash
npm test          # roda todas as suítes; exit 0 = verde
```

Contrato de saída de cada suíte: `0` = PASS, `42` = SKIP (pré-condição de ambiente ausente — **nunca** conta como falha), qualquer outro = FAIL. Detalhes, pirâmide de testes e como criar suíte nova: [`../standards/testing.md`](../standards/testing.md).

Fechar uma DT exige o **DoD de três portas**: checklist verde + suíte verde + **validação em runtime** com output esperado observado. Sem a terceira porta, a DT não fecha — vira `DT-VALIDATION-RUNTIME-PENDING-<SUFIXO>-<NN>` ([`DT_GUIDE.md §6.5`](../process/DT_GUIDE.md)).

---

## 4. Onde achar o resto do contexto

| Preciso de… | Vá para |
|---|---|
| Invariantes do repositório antes de editar código | [`AGENTS.md`](../../AGENTS.md) na raiz |
| Regras completas do ciclo de DT | [`../process/DT_GUIDE.md`](../process/DT_GUIDE.md) |
| Como nascem e terminam os pares PLAN/PROMPT | [`../work/README.md`](../work/README.md) |
| Armadilhas conhecidas de CAP/BTP/UI5 | [`../standards/pitfalls.md`](../standards/pitfalls.md) |
| Decisões de arquitetura | [`../architecture/adr/README.md`](../architecture/adr/README.md) |
