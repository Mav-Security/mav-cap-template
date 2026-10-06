# Onboarding — os 5 minutos antes de editar qualquer coisa

Roteiro mínimo para humanos e agentes antes da primeira edição: ordem de leitura, como rodar testes e lints e o ciclo PLAN→PROMPT→DT resumido.

## 1. Ordem de leitura (nesta sequência)

1. [../AGENTS.md](../AGENTS.md) — invariantes do repositório e a tabela de frentes de mudança (2 min).
2. Na tabela de frentes de mudança, ache a linha da camada que você vai tocar e abra o **doc principal** correspondente (ex.: backend → [standards/cap-backend.md](standards/cap-backend.md); testes → [standards/testing.md](standards/testing.md)).
3. Armadilhas — liste só os títulos: `grep -n "^### " docs/standards/pitfalls.md`. Leia **inteiro** apenas o item cujo sintoma parece com o terreno que você vai pisar; [standards/pitfalls.md](standards/pitfalls.md) inteiro é leitura de referência, não de rotina.
4. [INDEX.md](INDEX.md) — mapa completo de `docs/` para achar qualquer outra coisa (é GERADO por script; nunca edite à mão).

## 2. Como rodar testes e lints (antes E depois de editar)

Na raiz do repositório (Node.js >= 20):

- `npm test` — roda `scripts/run-all-tests.js`, que descobre e agrega as suítes de `test/`. Contrato de saída por suíte: `0` = PASS, `42` = SKIP (pré-condição ausente, ex.: `@sap/cds` não instalado — o unit passa mesmo sem `npm install`), qualquer outro código = FAIL. Detalhes em [standards/testing.md](standards/testing.md).
- `npm run lint:docs` — valida todos os links relativos dos `.md` e confere se [INDEX.md](INDEX.md) está em dia; se acusar defasagem, rode `npm run gen:index` e inclua o INDEX atualizado na sua mudança. A mesma cadeia confere as capacidades de IA — fichas, trava de prompts e inventário ([ai/README.md](ai/README.md)); sozinha, ela é `npm run lint:ai`, e o que é gerado se atualiza com `npm run gen:ai`.

Os dois rodam no CI ([../.github/workflows/ci.yml](../.github/workflows/ci.yml)) — mudança que os quebra não entra.

## 3. O ciclo PLAN → PROMPT → DT em 8 linhas

1. Toda mudança não-trivial começa por um **PLAN** (`docs/work/PLAN_<DOMINIO>_<SLUG>.md`): decisão, premissas fechadas, testes planejados — regras em [process/PLAN_GUIDE.md](process/PLAN_GUIDE.md).
2. Do PLAN aprovado deriva um **PROMPT** com sufixo idêntico: etapas executáveis, cada uma com validação estática + runtime — regras em [process/PROMPT_GUIDE.md](process/PROMPT_GUIDE.md).
3. Não escreva de prosa: copie os esqueletos [process/templates/TEMPLATE_PLAN.md](process/templates/TEMPLATE_PLAN.md) e [process/templates/TEMPLATE_PROMPT.md](process/templates/TEMPLATE_PROMPT.md) (as skills `/new-plan` e `/new-prompt` fazem exatamente isso).
4. A **ETAPA 0** do PROMPT re-valida as premissas do PLAN antes de qualquer edição — premissa caída interrompe e devolve ao PLAN.
5. Execute etapa a etapa; descobertas voltam ao PLAN como nota de fecho e entram na seção FINDINGS E DÍVIDA TÉCNICA do PROMPT.
6. Dívida descoberta nasce nos registries de [debt/](debt/README.md) (PENDENTES + CONSOLIDADA) — formatos em [process/DT_GUIDE.md](process/DT_GUIDE.md).
7. Par concluído é movido para `docs/work/done/` — nomenclatura e fluxo em [work/README.md](work/README.md).
8. O que fecha um par, o que fecha uma DT e o que fica fora do ciclo (git) são os invariantes 2, 3 e 4 do [AGENTS.md](../AGENTS.md).

## 4. Onde pedir ajuda

- **Achar documentação:** [INDEX.md](INDEX.md), o mapa gerado de `docs/`.
- **Sintoma estranho em CAP/BTP/UI5:** [standards/pitfalls.md](standards/pitfalls.md) — e, se você resolver uma armadilha nova, registre-a lá (nunca em memória local de agente).
- **Vai mexer em algo que chama modelo de linguagem** (prompt, modelo, copiloto, agente, servidor MCP): [standards/ai-capabilities.md](standards/ai-capabilities.md) antes de tudo, e a ficha da capacidade em [ai/](ai/README.md).
- **Procedimento operacional (diagnóstico, incidente):** [operations/runbooks/README.md](operations/runbooks/README.md).
- **Decisões já tomadas (não rediscutir em PLAN):** [architecture/adr/README.md](architecture/adr/README.md).
- **Dúvida de processo:** [process/PLAN_GUIDE.md](process/PLAN_GUIDE.md), [process/PROMPT_GUIDE.md](process/PROMPT_GUIDE.md) e [process/DT_GUIDE.md](process/DT_GUIDE.md).
- **Humanos:** o responsável técnico do projeto na MAV — registre nome e contato em [architecture/OVERVIEW.md](architecture/OVERVIEW.md) ao instanciar o template.
