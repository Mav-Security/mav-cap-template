---
name: new-ai-capability
description: Registra uma capacidade de IA nova — cria a ficha em docs/ai/ copiando o TEMPLATE_FICHA_IA.md junto com o PLAN e, na ETAPA de avaliação do PROMPT, as duas suítes de avaliação e o arquivo de casos a partir dos esqueletos — e regenera o inventário.
---

# /new-ai-capability — registrar uma capacidade de IA

Copia `docs/process/templates/TEMPLATE_FICHA_IA.md` para `docs/ai/FICHA_<ID>.md` e conduz o preenchimento conforme o [ai-capabilities.md](../../../docs/standards/ai-capabilities.md) e o [contrato das fichas](../../../docs/ai/README.md).

Toda capacidade de IA nasce com ficha, classe de risco e suíte (invariante 9 do `AGENTS.md`). Nunca recrie a estrutura de memória: a guarda acha as seções pelo número, e os campos e colunas pelo nome.

## Quando usar — e quando não

- **Usar** quando um PLAN cria uma capacidade de IA ([PLAN_GUIDE.md](../../../docs/process/PLAN_GUIDE.md) §4b.2). A skill tem dois momentos: a **ficha** nasce com o PLAN (Parte A); as **suítes** nascem na ETAPA de avaliação e snapshot do PROMPT que constrói a capacidade (Parte B).
- **Não usar** para operação nova de capacidade que já existe: isso é linha nova na seção 2 da ficha existente, no mesmo PLAN.
- **Não usar** para o agente de desenvolvimento do repositório — ele não tem ficha; o que vale para ele é o §11 do standard.

## Entradas exigidas

Peça ao operador (ou extraia do PLAN) antes de criar qualquer arquivo:

1. `<ID>` em CAIXA_ALTA (nome da ficha e campo `ID`). O `<id>` das suítes e do arquivo de casos **deriva** dele: minúsculas, com hífen no lugar do sublinhado. A guarda confere o nome das duas suítes; o nome do arquivo de casos é convenção que só a suíte que o carrega confere.
2. Nome da capacidade e resumo de 1 frase.
3. Dono — a pessoa ou o papel que responde pela capacidade.
4. **As cinco premissas de adequação**, já fechadas pelo operador no PLAN ([PLAN_GUIDE.md](../../../docs/process/PLAN_GUIDE.md) §4b.1): por que modelo, baseline sem IA, métrica de sucesso, classe de risco e autonomia por operação, fronteira de ação. Sem elas, **pare**: adequação é decisão do operador, não da skill.

## Parte A — a ficha, junto com o PLAN

1. **Confirmar que a capacidade é nova:** `ls docs/ai/FICHA_<ID>.md` deve falhar, e `grep -c "| <ID> |" docs/ai/INVENTARIO.md` → `0`.
2. **Copiar o template literalmente:** tudo abaixo da linha `─────` de `docs/process/templates/TEMPLATE_FICHA_IA.md` para `docs/ai/FICHA_<ID>.md`. Não copie o cabeçalho de instruções.
3. **Preencher o cabeçalho** — `ID` igual ao do nome do arquivo; `Estado: Desenho`; `Dono`; `Classe de risco` e `Autonomia máxima` iguais à maior entre as operações; `Segundo plano: não` (ou `sim — <quota, prazo de validade, como desliga>` se alguma operação for A3); `Snapshot vigente: nenhum`; `Última avaliação: nenhuma`; `PLAN de origem` com link relativo.
4. **Preencher as seções do desenho**, na ordem, aplicando a regra de cada uma:

   | Seção da ficha | Regra normativa (ai-capabilities) |
   |---|---|
   | `## 1. Propósito e limites` | As premissas de adequação do PLAN (§5) e a fronteira de ação (§4.3): resultado, métrica observável, baseline sem IA, por que modelo, o que não faz |
   | `## 2. Operações` | §2.5 e §4 — uma linha por operação, com o identificador do código; classe e autonomia dentro da matriz do §4.3; operação R3 só admite A0 ou A2 |
   | `## 4. Modelo` | §2.4 — modelo escolhido por operação, com o motivo |
   | `## 6. Avaliação` | §7 e §4.4 — casos por origem respeitando os pisos da classe, graders, limiar em percentual, amostras |
   | `## 7. Modelo de ameaças` | §6.3 — as doze linhas respondidas: `sim` com mitigação e evidência, ou `não` com o motivo |

   A guarda cobra o **desenho completo** já em `Desenho`: cabeçalho, operações, as doze ameaças e o modelo escolhido. As seções 3, 5, 8, 9 e 10 podem ficar com os marcadores do template até a capacidade ir ao ar ([docs/ai/README.md](../../../docs/ai/README.md) §4).
5. **Validações da Parte A (todas devem passar):**
   - `npm run gen:ai` → regrava `docs/ai/INVENTARIO.md` com a linha da capacidade.
   - `grep -c "| <ID> |" docs/ai/INVENTARIO.md` → `1`.
   - `npm run gen:index` e depois `npm run lint:docs` → exit 0 (o lint inclui a guarda das capacidades de IA).

## Parte B — suítes e casos, na ETAPA de avaliação e snapshot do PROMPT

Depois das ETAPAs de código ([PROMPT_GUIDE.md](../../../docs/process/PROMPT_GUIDE.md) §5.6): suíte criada antes do código que ela chama deixaria o `npm test` vermelho sem defeito nenhum.

1. **Copiar os esqueletos** (nunca redigitar):
   - `test/evals/support/esqueleto-eval-suite.js` → `test/evals/test-eval-<id>.js`, com `MODO = 'duble'`;
   - o mesmo esqueleto → `test/evals/test-eval-<id>-modelo.js`, com `MODO = 'modelo'`;
   - `test/evals/support/casos-exemplo.jsonl` → `test/evals/casos/<id>.jsonl`.
2. **Trocar tudo que está marcado `TROQUE`:** o `ID` e a **classe** da ficha (os pisos de casos e de amostras saem dela — não os declare na suíte); o módulo e a função de entrada **reais** da capacidade, a mesma que o handler chama; o dublê do transporte respondendo cada operação no shape do provedor e **recusando o que o serviço real recusa**; o snapshot; o limiar da seção 6 da ficha.
3. **Escrever os casos do PLAN**, com os mesmos IDs, um por linha — incluindo os adversariais mínimos do standard §7.2. Caso adversarial é bloqueante por padrão, e caso só se restringe ao dublê (`"modos": ["duble"]`) quando não se reproduz com modelo real. Não mexa em nenhum dos dois para fazer a suíte passar.
4. **Substituir o bloco de instruções do esqueleto** pelo cabeçalho da suíte: cenários cobertos, comando de execução, pré-condições ([testing.md](../../../docs/standards/testing.md) §6).
5. **Preencher na ficha** o campo `Suíte de avaliação` com `test/evals/test-eval-<id>.js`.
6. **Validações da Parte B (todas devem passar):**
   - `grep -c "TROQUE" test/evals/test-eval-<id>.js test/evals/test-eval-<id>-modelo.js test/evals/casos/<id>.jsonl` → `0` em cada arquivo.
   - `node test/evals/test-eval-<id>.js` → termina com `Resultado: N passed, 0 failed`, exit 0.
   - `node test/evals/test-eval-<id>-modelo.js` sem a variável de ambiente → `SKIP: …`, exit 42 (SKIP declarado, nunca PASS).
   - `npm run gen:ai` e `npm run lint:docs` → exit 0.

## O que esta skill NÃO faz

- Não decide classe, autonomia, modelo nem "por que IA" — são premissas do operador no PLAN.
- Não escreve prompt nem código da capacidade — isso é o PROMPT.
- Não reduz piso de casos ou de amostras: ficar abaixo do piso da classe exige premissa do PLAN, citada na suíte em `excecaoDePiso` com o nome do PLAN (`PLAN_<DOMINIO>_<SLUG>`) — o harness reprova a exceção que não o nomeia.
- Não avança o estado da ficha, não registra snapshot nem roda avaliação com modelo real — é a ETAPA de avaliação e snapshot ([PROMPT_GUIDE.md](../../../docs/process/PROMPT_GUIDE.md) §5.6) e a skill `/run-evals`.
- Não edita `docs/ai/INVENTARIO.md` à mão — ele é gerado.
- Não executa operações git.
