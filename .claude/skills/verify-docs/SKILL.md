---
name: verify-docs
description: Roda npm run lint:docs e npm test e reporta o resultado real (exit codes e sumários), sem interpretar falha como sucesso.
---

# /verify-docs — verificação executável de docs e testes

Executa as duas verificações de invariante do repositório — `npm run lint:docs` e `npm test` — e reporta o resultado **real** observado, com exit codes e sumários; nunca um resultado presumido.

## Passos

1. **Rodar `npm run lint:docs`** — executa, em cadeia: `node scripts/lint-doc-links.js` (todo link markdown relativo precisa resolver; ADR substituída fora do diretório ativo), `node scripts/lint-adr-principle.js` (ADR é princípio puro), `node scripts/lint-regra-uma-sede.js` (regra normativa com uma sede), `node scripts/gen-index.js --check` (o `docs/INDEX.md` gerado precisa estar em dia) e `node scripts/check-ai-capacidades.js` (fichas, trava de prompts e inventário das capacidades de IA). Capturar o output e o exit code reais.
2. **Tratar falhas do lint de forma determinística:**
   - **INDEX defasado** (`gen-index.js --check` reprovou): rodar `npm run gen:index` — o INDEX é **gerado por script, nunca editado à mão** — e repetir `npm run lint:docs`. Reportar que a regeneração foi necessária.
   - **Inventário de IA defasado** (`[inventario]`) ou **prompt novo fora da trava** (`[trava] prompt fora da trava`, com `srv/ai/prompts/prompts.lock.json` existindo e legível): rodar `npm run gen:ai` e repetir. `gen:ai` só acrescenta linhas a uma trava existente — é isso que o torna seguro aqui.
   - **Trava ausente ou ilegível** (`[trava] trava ausente …`, `[trava] trava ilegível …`): **nunca** rodar `gen:ai` — ele recriaria a trava aceitando o texto que estiver no disco, alterado ou não. Reportar ao operador: a trava se recupera do controle de versão; só um repositório que nunca a teve a cria, e a criação do zero fica no diff com o aviso da guarda.
   - **Prompt publicado alterado** (`[prompt-imutavel]`) e qualquer outra etiqueta de ficha **não** se consertam aqui: reportar ao operador — a correção é versão nova do prompt ou ajuste da ficha, decisão da entrega em curso.
   - **Links quebrados**: listar cada um (arquivo de origem → alvo que não resolve). Corrigir apenas quando o alvo correto for inequívoco (ex.: arquivo movido para `docs/work/done/`); caso contrário, reportar ao operador — não inventar destino.
3. **Rodar `npm test`** — executa `node scripts/run-all-tests.js`, que descobre `test/**/test-*.js` e agrega os resultados. Interpretar pelo contrato de saída de [testing.md](../../../docs/standards/testing.md) §2:
   - exit `0` = PASS; exit `42` = SKIP (pré-condição de **ambiente** ausente — nunca conta como falha, mas **todo SKIP é listado com o motivo** impresso pela suíte);
   - qualquer outro = FAIL — listar cada suíte reprovada com o comando de reprodução (`node test/<camada>/test-<assunto>.js`).
4. **Reportar o resultado real** no formato fixo abaixo, preenchido com os dados observados (nunca com valores presumidos):

   | Comando | Exit code | Resultado |
   |---|---|---|
   | `npm run lint:docs` | `<real>` | `<OK / INDEX regenerado e reverificado / N links quebrados (listados acima)>` |
   | `npm test` | `<real>` | `<N PASS, M SKIP (motivos), K FAIL (comandos de reprodução)>` |

## Regras

- **Nunca reportar sucesso sem os dois exit codes 0 observados.** Output colado, não parafraseado, quando houver falha.
- Correção feita durante a skill (regeneração do INDEX, link inequívoco) → re-rodar o comando afetado e reportar o antes e o depois.
- Suíte verde **não** substitui a terceira porta do DoD (validação em runtime com output observado — [PROMPT_GUIDE.md](../../../docs/process/PROMPT_GUIDE.md) §7): esta skill valida invariantes do repositório, não fecha entregas nem DTs.
- Nenhuma operação git.
