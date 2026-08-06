# Onboarding — os 5 minutos antes de editar qualquer coisa

Roteiro mínimo para humanos e agentes antes da primeira edição: ordem de leitura, como rodar testes e lints e o ciclo PLAN→PROMPT→DT resumido.

## 1. Ordem de leitura (nesta sequência)

1. [../AGENTS.md](../AGENTS.md) — invariantes do repositório e a tabela de frentes de mudança (2 min).
2. Na tabela de frentes de mudança, ache a linha da camada que você vai tocar e abra o **doc principal** correspondente (ex.: backend → [standards/cap-backend.md](standards/cap-backend.md); testes → [standards/testing.md](standards/testing.md)).
3. [standards/pitfalls.md](standards/pitfalls.md) — varra os títulos dos itens; se algum sintoma parecer com o terreno que você vai pisar, leia o item inteiro antes de codar.
4. [INDEX.md](INDEX.md) — mapa completo de `docs/` para achar qualquer outra coisa (é GERADO por script; nunca edite à mão).

## 2. Como rodar testes e lints (antes E depois de editar)

Na raiz do repositório (Node.js >= 20):

- `npm test` — roda `scripts/run-all-tests.js`, que descobre e agrega as suítes de `test/`. Contrato de saída por suíte: `0` = PASS, `42` = SKIP (pré-condição ausente, ex.: `@sap/cds` não instalado — o unit passa mesmo sem `npm install`), qualquer outro código = FAIL. Detalhes em [standards/testing.md](standards/testing.md).
- `npm run lint:docs` — valida todos os links relativos dos `.md` e confere se [INDEX.md](INDEX.md) está em dia; se acusar defasagem, rode `npm run gen:index` e inclua o INDEX atualizado na sua mudança.

Os dois rodam no CI ([../.github/workflows/ci.yml](../.github/workflows/ci.yml)) — mudança que os quebra não entra.

## 3. O ciclo PLAN → PROMPT → DT em 10 linhas

1. Toda mudança não-trivial começa por um **PLAN** (`docs/work/PLAN_<DOMINIO>_<SLUG>.md`): decisão, premissas fechadas, testes planejados — regras em [process/PLAN_GUIDE.md](process/PLAN_GUIDE.md).
2. Do PLAN aprovado deriva um **PROMPT** com sufixo idêntico: etapas executáveis, cada uma com validação estática + runtime — regras em [process/PROMPT_GUIDE.md](process/PROMPT_GUIDE.md).
3. Não escreva de prosa: copie os esqueletos [process/templates/TEMPLATE_PLAN.md](process/templates/TEMPLATE_PLAN.md) e [process/templates/TEMPLATE_PROMPT.md](process/templates/TEMPLATE_PROMPT.md) (as skills `/new-plan` e `/new-prompt` fazem exatamente isso).
4. A **ETAPA 0** do PROMPT re-valida as premissas do PLAN antes de qualquer edição — premissa caída interrompe e devolve ao PLAN.
5. Execute etapa a etapa; descobertas voltam ao PLAN como nota de fecho e entram na seção FINDINGS E DÍVIDA TÉCNICA do PROMPT.
6. **DoD de três portas:** checklist verde + `npm test` verde + validação em runtime com output esperado observado — sem a terceira porta o par não é concluído.
7. Dívida descoberta nasce nos registries de [debt/](debt/README.md) (PENDENTES + CONSOLIDADA) — formatos em [process/DT_GUIDE.md](process/DT_GUIDE.md).
8. DT 100% resolvida ganha entrada em `work/done/DIVIDA_TECNICA_RESOLVIDA.md` e é **REMOVIDA** dos registries ativos (remover, não tachar).
9. Par concluído (3 portas) é movido para `docs/work/done/` — nomenclatura e fluxo em [work/README.md](work/README.md).
10. **Git (commit/branch/PR) nunca é etapa do ciclo** — é ato do desenvolvedor humano, depois do DoD.

## 4. Onde pedir ajuda

- **Achar documentação:** [INDEX.md](INDEX.md), o mapa gerado de `docs/`.
- **Sintoma estranho em CAP/BTP/UI5:** [standards/pitfalls.md](standards/pitfalls.md) — e, se você resolver uma armadilha nova, registre-a lá (nunca em memória local de agente).
- **Procedimento operacional (diagnóstico, incidente):** [operations/runbooks/README.md](operations/runbooks/README.md).
- **Decisões já tomadas (não rediscutir em PLAN):** [architecture/adr/README.md](architecture/adr/README.md).
- **Dúvida de processo:** [process/PLAN_GUIDE.md](process/PLAN_GUIDE.md), [process/PROMPT_GUIDE.md](process/PROMPT_GUIDE.md) e [process/DT_GUIDE.md](process/DT_GUIDE.md).
- **Humanos:** o responsável técnico do projeto na MAV — registre nome e contato em [architecture/OVERVIEW.md](architecture/OVERVIEW.md) ao instanciar o template.
