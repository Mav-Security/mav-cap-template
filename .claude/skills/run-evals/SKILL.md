---
name: run-evals
description: Roda as suítes de avaliação de capacidades de IA — com dublê e, havendo credencial de modelo no ambiente, com modelo real — e reporta o resultado real (taxa, limiar, casos reprovados, exit codes), atualizando a ficha com a linha que a suíte imprime.
---

# /run-evals — avaliar capacidades de IA e reportar o resultado real

Executa as suítes de `test/evals/` de uma capacidade (ou de todas) e reporta o que foi **observado** — nunca um resultado presumido.

Norma: [ai-capabilities.md](../../../docs/standards/ai-capabilities.md) §7; contrato de saída: [testing.md](../../../docs/standards/testing.md) §2 e §5b.

## Entrada exigida

- O `<id>` da capacidade (o das suítes `test-eval-<id>.js`), ou "todas".

## Passos

1. **Conferir a coerência antes de avaliar:** `npm run lint:ai`. Falha → reportar a saída e **parar**: avaliar com ficha, trava de prompts ou inventário incoerentes produz um número sobre a coisa errada.
2. **Suíte com dublê (Porta 2):** `node test/evals/test-eval-<id>.js` — ou `npm run test:evals` para todas. Capturar a saída e o exit code reais.
3. **Suíte com modelo real (Porta 3):**
   - Só roda com o ambiente presente: `AI_EVAL=1` e a credencial da porta de modelo, com a higiene de credencial do [PROMPT_GUIDE.md](../../../docs/process/PROMPT_GUIDE.md) §5.4.
   - Antes de rodar, diga quantas chamadas a suíte fará (casos × amostras): ela consome do teto do ambiente.
   - `AI_EVAL=1 node test/evals/test-eval-<id>-modelo.js`. Suíte longa: rode direto com `node`, ou pelo runner com `TEST_SUITE_TIMEOUT_MS` maior.
   - Sem o ambiente, a suíte sai `42` com `SKIP: …` — reporte como **não avaliada com modelo real**, com o motivo. SKIP nunca é aprovação.
4. **Aprovada com modelo real — atualizar a ficha:**
   - Copiar a `Linha para a ficha` impressa pela suíte para o campo `Última avaliação` do cabeçalho de `docs/ai/FICHA_<ID>.md`, **sem alterá-la**.
   - Só quando o snapshot da linha é o `Snapshot vigente` da ficha. Se a suíte avaliou um snapshot novo, **não** troque o cabeçalho sozinho: registrar snapshot é ato da ETAPA de avaliação e snapshot ([PROMPT_GUIDE.md](../../../docs/process/PROMPT_GUIDE.md) §5.6) — reporte a linha e devolva.
   - `npm run gen:ai` e `npm run lint:ai` → exit 0.
5. **Reprovada:** liste cada linha `FAIL:` — caso, grader e detalhe, ou o motivo estrutural — e cada linha `REPROVADA:`. **Não corrija nada**: prompt, caso, grader e limiar são decisão do PLAN/PROMPT em curso.
6. **Reportar no formato fixo**, com os dados observados:

   | Comando | Exit code | Resultado |
   |---|---|---|
   | `npm run lint:ai` | `<real>` | `<OK / falhas listadas acima>` |
   | `node test/evals/test-eval-<id>.js` | `<real>` | `<N passed, M failed — taxa P% (limiar L%)>` |
   | `AI_EVAL=1 node test/evals/test-eval-<id>-modelo.js` | `<real>` | `<k/N casos (P%), A amostras por caso / SKIP: motivo>` |

## Regras

- **Nunca reportar aprovação sem o exit code 0 observado.** Em falha, a saída vai colada, não parafraseada.
- **Uma execução não é avaliação.** O número de amostras por caso é o da classe da capacidade: a suíte roda cada caso até esse número e para na primeira amostra que falha. O resultado é a contagem de casos; "k de N" é a forma da sonda de hipótese, não da suíte.
- **Taxa não substitui leitura.** A skill não fecha a Porta 3 sozinha: as transcrições são item de juízo do operador, lidas por quem não construiu a capacidade.

## O que esta skill NÃO faz

- Não mexe na régua para passar: não baixa o limiar, não marca adversarial como não bloqueante, não restringe caso ao dublê, não remove caso, não declara exceção de piso. Se a régua está errada, isso é finding para o operador.
- Não digita a linha de avaliação: ela só vem da saída da suíte.
- Não registra snapshot nem muda o estado da ficha.
- Não corrige prompt, caso nem grader.
- Não executa operações git.
