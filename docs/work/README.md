# Trabalho em execução — pares PLAN/PROMPT

Onde vivem os pares PLAN/PROMPT em andamento, como nomeá-los e quando (e como) eles são arquivados em `done/`.

---

## 1. O que vive nesta pasta

- **Pares PLAN/PROMPT com trabalho aberto** — planejamento em curso, execução em andamento ou resíduo pendente. Se a pasta está vazia, não há execução em aberto.
- [`done/`](./done/DIVIDA_TECNICA_RESOLVIDA.md) — pares **concluídos** (arquivados) e o registro histórico [`DIVIDA_TECNICA_RESOLVIDA.md`](./done/DIVIDA_TECNICA_RESOLVIDA.md).

O que **não** vive aqui: registries de DT ativa (ficam em [`../debt/`](../debt/README.md)) e guias de processo (ficam em [`../process/`](../process/DT_GUIDE.md)).

> O índice geral (`docs/INDEX.md`) resume `done/` numa linha única com contagem de arquivos — o conteúdo arquivado é histórico, não leitura de rotina.

---

## 2. Nomenclatura do par

Todo trabalho estruturado nasce como um **par** de arquivos com **sufixo idêntico**:

```
PLAN_<DOMINIO>_<SLUG>.md    ← decisão: o quê e por quê
PROMPT_<DOMINIO>_<SLUG>.md  ← execução: como, em etapas validáveis
```

- `<DOMINIO>` — módulo/área da mudança, em CAIXA_ALTA (ex. fictício: `API`, `EXPORT`, `UI`).
- `<SLUG>` — escopo curto da mudança, em CAIXA_ALTA_COM_UNDERSCORES.
- O sufixo `<DOMINIO>_<SLUG>` é **idêntico** nos dois arquivos — é ele que os torna um par rastreável.
- Exceção: a frente de uma coordenação que recebe só o PROMPT não tem PLAN par neste repositório; o PLAN dela é o de coordenação, e só o PROMPT segue o fluxo abaixo ([`../process/ACORDO_DE_ENTREGA.md`](../process/ACORDO_DE_ENTREGA.md) §4).

> **Exemplo fictício** (só ilustra o formato): `PLAN_EXPORT_TIMEOUT_CONFIG.md` ↔ `PROMPT_EXPORT_TIMEOUT_CONFIG.md`.

**PLAN = decisão** (contexto, premissas fechadas, arquitetura, testes planejados, riscos); **PROMPT = execução** (etapas com validação estática + runtime). Como escrever cada um: [`../process/PLAN_GUIDE.md`](../process/PLAN_GUIDE.md) e [`../process/PROMPT_GUIDE.md`](../process/PROMPT_GUIDE.md). Não escreva de memória — copie os templates: [`../process/templates/TEMPLATE_PLAN.md`](../process/templates/TEMPLATE_PLAN.md) e [`../process/templates/TEMPLATE_PROMPT.md`](../process/templates/TEMPLATE_PROMPT.md) (as skills `/new-plan` e `/new-prompt` fazem isso).

---

## 3. Fluxo do par — do nascimento a `done/`

1. **Nasce o PLAN** nesta pasta (status `Planejamento` → `Planejado`).
2. **Nasce o PROMPT** derivado do PLAN, mesmo sufixo, nesta pasta.
3. **Execução do PROMPT** — etapa a etapa, cada uma com validação estática e runtime. Findings da execução voltam ao PLAN como **nota de fecho** retroativa.
4. **Fecho:** a última etapa do PROMPT sincroniza os registries de DT — cada resíduo vira entrada em [`../debt/DIVIDAS_PENDENTES.md`](../debt/DIVIDAS_PENDENTES.md) + [`../debt/DIVIDA_TECNICA_CONSOLIDADA.md`](../debt/DIVIDA_TECNICA_CONSOLIDADA.md), cada DT fechada ganha entrada em [`done/DIVIDA_TECNICA_RESOLVIDA.md`](./done/DIVIDA_TECNICA_RESOLVIDA.md) e é removida dos registries ativos ([`DT_GUIDE.md §4`](../process/DT_GUIDE.md)).
5. **Arquivamento:** o par (PLAN + PROMPT) é **movido** para `done/`, com os nomes intactos; na exceção do §2, só o PROMPT.

### Condição para mover o par para `done/`

O par só é arquivado quando o **DoD de três portas** está cumprido:

- [ ] Checklist do PLAN/PROMPT 100% verde.
- [ ] Suíte completa verde (`npm test`, contrato 0/42/FAIL — ver [`../standards/testing.md`](../standards/testing.md)).
- [ ] **Validação em runtime** executada, com o output esperado **observado**.

Se a validação em runtime não pôde rodar — ambiente genuinamente indisponível — ou sobra item de juízo do operador, abre-se `DT-VALIDATION-RUNTIME-PENDING-<SUFIXO>-<NN>` com comando exato, output esperado e bloqueador ([`DT_GUIDE.md §6.5`](../process/DT_GUIDE.md)) — e o par **permanece aqui** até ela fechar. Par em `done/` significa: **nada daquela entrega está pendente fora dos registries de DT.**

> Operações git (commit, branch, PR) **nunca** fazem parte deste fluxo — são ato do desenvolvedor humano, fora de PLAN/PROMPT.

---

## 4. Checklist de arquivamento

- [ ] DoD de três portas cumprido (acima).
- [ ] Nota de fecho registrada no PLAN (o que a execução revelou). Na exceção do §2, a nota é de quem coordena, no PLAN de coordenação, e a frente deixa o que a execução revelou nos findings do PROMPT.
- [ ] Registries de DT sincronizados: resíduos registrados, fechadas removidas dos ativos.
- [ ] Nenhuma `DT-VALIDATION-RUNTIME-PENDING-*` aberta para esta entrega.
- [ ] PLAN e PROMPT movidos juntos para `done/`, nomes intactos (na exceção do §2, só o PROMPT).

---

## Fontes normativas

- [`../process/PLAN_GUIDE.md`](../process/PLAN_GUIDE.md) — estrutura e conteúdo do PLAN.
- [`../process/PROMPT_GUIDE.md`](../process/PROMPT_GUIDE.md) — formatos A/B, diretivas e a etapa final de sincronização.
- [`../process/DT_GUIDE.md`](../process/DT_GUIDE.md) — ciclo de vida das DTs que este fluxo alimenta.
- [`../debt/README.md`](../debt/README.md) — porta de entrada dos registries de DT.
