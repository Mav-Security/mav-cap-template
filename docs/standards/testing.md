# Padrões de teste

Pirâmide de testes do projeto, contrato de saída 0/42/FAIL das suítes e receita para criar e rodar suítes novas com `npm test`.

## 1. Pirâmide de testes

O projeto organiza os testes em camadas, da mais barata para a mais cara. Toda suíte é um arquivo `test-*.js` autônomo, executável isoladamente com `node <arquivo>`.

| Camada | Pasta | Como roda | O que cobre | Pré-condições |
|---|---|---|---|---|
| Unitária | `test/lib/` | `node` puro, sem dependências | Funções e helpers de `srv/lib/` isolados, com stubs locais | Nenhuma — passa antes do `npm install` |
| Integração | `test/integration/` | `node` puro (smoke) ou `cds.test` + mocha (HTTP) | Modelo CDS, serviços, handlers, contratos de API | `@sap/cds` instalado; ausente → SKIP |
| Runtime real | (validação de PLAN/PROMPT) | Comando concreto contra o sistema de verdade | A terceira porta do DoD — output esperado observado | Ambiente alvo disponível |

Princípios:

1. **Quanto mais baixo na pirâmide, mais suítes.** A base unitária é onde vive a maioria dos cenários; integração cobre contratos; runtime real valida a entrega ponta a ponta.
2. **Suíte verde não substitui validação em runtime.** O DoD do processo tem três portas (checklist + suíte + runtime observado) — ver [PROMPT_GUIDE.md](../process/PROMPT_GUIDE.md).
3. **Cada suíte é um processo isolado.** O runner executa um `node` filho por arquivo: nenhuma suíte herda mock, require global ou estado de outra.

## 2. Contrato de saída das suítes (0/42/FAIL)

Toda suíte — de qualquer camada — obedece ao mesmo contrato de exit code. O runner, o CI e os humanos interpretam os resultados por ele.

| Exit code | Significado | Quando usar |
|---|---|---|
| `0` | **PASS** | Todos os cenários passaram |
| `42` | **SKIP** | Pré-condição de **ambiente** ausente (dependência não instalada, credencial, binding externo). Nunca conta como falha |
| qualquer outro | **FAIL** | Cenário falhou, erro inesperado, timeout |

Regras do contrato:

1. **SKIP é exclusivo de ambiente.** Arquivo de produção ausente, export errado ou modelo que não compila é **defeito** → FAIL, nunca 42. A pergunta discriminante: "instalar/configurar algo externo resolveria?" Se não, é FAIL.
2. **Toda saída 42 imprime o motivo** na forma `SKIP: <motivo e como habilitar>` (primeira linha relevante do stdout). O runner exibe esse motivo no sumário — um SKIP nunca fica invisível.
3. **FAIL imprime evidência.** A suíte termina com um resumo `Resultado: N passed, M failed` e cada cenário reprovado aparece com o rótulo `FAIL: <cenário>`.
4. **Timeout é FAIL.** O runner mata suítes que excedem o orçamento (180 s) e as reporta com exit 124.

## 3. O runner: `scripts/run-all-tests.js`

O [runner](../../scripts/run-all-tests.js) é o alvo do `npm test` e a única porta de entrada oficial da suíte completa (o CI chama `npm test`).

Comportamento:

1. **Descoberta:** varre `test/**/test-*.js` recursivamente, em ordem determinística. Arquivos de apoio (fixtures, stubs) não seguem o padrão `test-*.js` e por isso não são executados — coloque-os em `test/**/support/`.
2. **Execução:** cada suíte roda como processo filho `node <arquivo>`, com cwd na raiz do projeto e timeout de 180 s.
3. **Interpretação:** exit 0 → PASS, 42 → SKIP (com motivo), outro → FAIL (com a cauda do output).
4. **Sumário:** uma linha por suíte + totais; SKIPs sempre listados com motivo; FAILs listados com o comando de reprodução.
5. **Exit code do runner:** `0` somente se nenhuma suíte falhou; qualquer FAIL → `1`. Zero suítes descobertas também é falha (a árvore de testes foi quebrada).

Uso:

```bash
npm test                                  # tudo, saída compacta
node scripts/run-all-tests.js --verbose   # reemite a saída integral de cada suíte
node scripts/run-all-tests.js --bail      # para na primeira falha
node test/lib/test-exemplo-unit.js        # reproduz UMA suíte isolada
```

**Convenção de `scripts/`:** todos os scripts do repositório (runner, lints, geradores, instanciação do template) são **Node.js puro, sem dependências externas e sem bash** — portáveis Windows/Linux e executáveis antes do `npm install`. Saída sempre pelo contrato de exit code: `0` = OK, `1` = falha (e, para suítes, `42` = SKIP conforme §2).

## 4. Suítes unitárias (`test/lib/`)

### 4.1 Regra de ouro: `node` puro, nunca runner com requires globais

Suítes de `test/lib/` rodam **sempre** com `node <arquivo>` — nunca com mocha ou qualquer runner cuja configuração injete requires globais (ex.: um `.mocharc` com `require:` de fixtures de integração). Um require global desses substitui helpers de produção por mocks pensados para outra camada e produz **FAILs e PASSes falsos** — a suíte reprova (ou aprova) por causa do mock, não do código. Esse defeito já custou horas de diagnóstico em projeto anterior; a regra existe para ele nunca voltar.

Se o projeto adotar mocha para integração, a separação permanece: o spec do `.mocharc` cobre apenas `test/integration/**`, e `test/lib/` continua fora dele.

### 4.2 Anatomia de uma suíte unitária

O padrão do repo é minimalista e sem framework — veja o exemplo vivo [test-exemplo-unit.js](../../test/lib/test-exemplo-unit.js):

1. **Cabeçalho** com a lista numerada de cenários (`F1…Fn`) e o comando de execução.
2. **Require direto** do módulo de produção (caminho relativo dentro do repo).
3. **Stubs locais** construídos na própria suíte (ex.: um objeto `tx` falso que captura chamadas) — nada de biblioteca de mock.
4. **Harness de contagem**: função `assert(cond, label)` que acumula `passed`/`failed` e imprime `PASS:`/`FAIL:` por cenário.
5. **Encerramento explícito**: `Resultado: N passed, M failed` + `process.exit(failed > 0 ? 1 : 0)`.

### 4.3 O exemplo vivo: contrato de `srv/lib/errors.js`

A suíte de exemplo cobre o builder do envelope de erro ([srv/lib/errors.js](../../srv/lib/errors.js)), escolhido porque é o contrato transversal mais barato de testar: função pura, sem dependências. O contrato verificado (detalhes em [00_Contrato_de_Erro.md](../api/00_Contrato_de_Erro.md)):

- `buildError(code, status, params, messageOverride)` devolve o envelope `{ code, status, message }`;
- `code` é a chave estável (snake_case) — lógica de cliente casa por `code`, nunca por `message`; `status` é o HTTP status numérico (default 400); `message` é texto humano, não estável;
- `code` sem template registrado vira `message` crua — falha visível, nunca texto plausível errado; placeholder `{nome}` sem valor permanece literal pelo mesmo motivo;
- helpers de conveniência (`fieldRequired`, `fieldInvalidValue`, `entityNotFoundById`) fixam o par code/status correto por condição;
- chamadas independentes produzem envelopes independentes (sem estado compartilhado).

### 4.4 Suítes que dependem de ambiente

Uma suíte unitária que exija variável de ambiente ou credencial (raro, mas existe) aplica o contrato do §2: detecta a ausência **no início**, imprime `SKIP: <o que falta e como prover>` e sai com 42.

## 5. Suítes de integração (`test/integration/`)

### 5.1 Smoke em `node` puro

O exemplo vivo [test-exemplo-service.js](../../test/integration/test-exemplo-service.js) demonstra o padrão mínimo:

1. tenta `require('@sap/cds')`; ausente → `SKIP: @sap/cds não está instalado…` + exit 42;
2. com o ambiente presente, carrega o modelo (`cds.load` de `db/` + `srv/`) e verifica que compila, que existe serviço e que o serviço expõe entidade.

Esse smoke é deliberadamente programático (sem servidor HTTP): ele passa em qualquer processo `node`, inclusive no CI logo após o `npm ci`.

### 5.2 Quando adotar `cds.test` + mocha — armadilhas conhecidas

Suítes de integração HTTP de verdade usam `cds.test` sob mocha. Quatro armadilhas **silenciosas** (falham sem stack trace ou, pior, passam falsamente) — versão resumida; o catálogo completo vive em [pitfalls.md](pitfalls.md):

1. **`cds.test` só sobe o servidor sob um runner com hooks** (mocha `before`/`after`). Em `node` puro toda request falha com "server was not started". Não tente converter uma suíte `cds.test` para o padrão do §5.1 sem remover o servidor.
2. **`require('@sap/cds')` fora da raiz do projeto pode resolver outra instalação** (global ou de outro repo). Probe que viva fora do projeto deve dar require pelo caminho do `node_modules` do projeto.
3. **`console.log` dentro do teste pode ser engolido** pelo reporter. Evidência de probe vai para um arquivo (JSON) e é lida depois — não confie em stdout.
4. **O cliente HTTP do `cds.test` sanitiza payloads** (remove chaves como `constructor`/`__proto__`). Para testar essas chaves, use `http.request` cru — senão o teste vira falso-verde. E entidade de chave composta exige o key predicate completo na URL (`Entidade(a=...,b=...)`), montado a partir de `entity.elements`; com chave incompleta o CAP responde 400 **antes** de qualquer validação de payload, mascarando o que se queria testar.

## 6. Como criar uma suíte nova

Receita completa:

1. **Escolha a camada** (§1): lógica isolada → `test/lib/`; contrato de serviço/modelo → `test/integration/`.
2. **Nomeie** o arquivo `test-<assunto>.js` (obrigatório: prefixo `test-`, senão o runner não o descobre). Assunto em kebab-case, específico: `test-validacao-enum.js`, não `test-misc.js`.
3. **Escreva o cabeçalho**: bloco de comentário com os cenários numerados (`F1…Fn` ou `T1…Tn`), o comando de execução e as pré-condições de ambiente (se houver).
4. **Implemente no padrão do repo** (§4.2): require direto, stubs locais, harness `assert`, resumo final, `process.exit`.
5. **Aplique o contrato de saída** (§2): 42 somente para ambiente ausente, sempre com a linha `SKIP: <motivo>`.
6. **Rode isolada**: `node test/<camada>/test-<assunto>.js` — confira o exit code com `echo $?` (bash) ou `echo $LASTEXITCODE` (PowerShell).
7. **Rode a suíte completa**: `npm test` — a suíte nova deve aparecer no sumário com o veredito esperado.

Checklist antes de dar a suíte por pronta:

- [ ] Nome segue `test-*.js` e a suíte aparece na descoberta do `npm test`.
- [ ] Cabeçalho lista os cenários e o comando de execução.
- [ ] Exit code obedece ao contrato 0/42/FAIL; SKIP (se houver) imprime `SKIP: <motivo>`.
- [ ] Roda isolada com `node <arquivo>` e o exit code confere.
- [ ] Não depende de ordem de execução nem de estado deixado por outra suíte.
- [ ] Cenário de falha foi provocado de propósito ao menos uma vez (a suíte FALHA quando deve falhar).

## 7. Anti-padrões (não faça)

- **Rodar `test/lib/` com mocha** ou qualquer runner que injete requires globais — produz resultados falsos (§4.1).
- **Usar exit 42 para defeito** (arquivo ausente, export errado, modelo que não compila). SKIP esconde defeito; FAIL o expõe.
- **SKIP silencioso** — sair com 42 sem imprimir `SKIP: <motivo>` deixa a suíte invisível no sumário.
- **Assert sobre `error.message`** em teste de contrato de API — mensagens mudam por idioma; casa-se `error.code` (ver [00_Contrato_de_Erro.md](../api/00_Contrato_de_Erro.md)).
- **Confiar em `console.log` como única evidência** em probe `cds.test` — pode ser engolido (§5.2).
- **Suíte que só passa em sequência** (depende de dados criados por outra) — cada arquivo é um processo isolado e deve montar o próprio cenário.
- **Declarar entrega pronta com suíte verde e sem validação em runtime** — a terceira porta do DoD é output real observado (ver [PROMPT_GUIDE.md](../process/PROMPT_GUIDE.md)).

## 8. Checklist de qualidade deste documento

- [ ] A pirâmide (§1) reflete as pastas reais de `test/` e o runner real de `scripts/`.
- [ ] O contrato 0/42/FAIL (§2) está idêntico ao implementado em `scripts/run-all-tests.js`.
- [ ] Os exemplos vivos citados existem e passam (`npm test`).
- [ ] As armadilhas do §5.2 continuam válidas para a versão de `@sap/cds` em uso.
- [ ] O documento pode ser lido isoladamente por uma IA.

## 9. Fontes normativas

- [pitfalls.md](pitfalls.md) — catálogo completo de armadilhas de CAP/BTP/CF/UI5 (sintoma → causa → regra).
- [cap-backend.md](cap-backend.md) — normas do backend CAP cujos módulos estas suítes cobrem.
- [00_Contrato_de_Erro.md](../api/00_Contrato_de_Erro.md) — envelope de erro verificado pela suíte unitária de exemplo.
- [PROMPT_GUIDE.md](../process/PROMPT_GUIDE.md) — Validação Estática + Runtime por etapa e o DoD de três portas.
- [run-all-tests.js](../../scripts/run-all-tests.js) — implementação de referência do contrato deste documento.
