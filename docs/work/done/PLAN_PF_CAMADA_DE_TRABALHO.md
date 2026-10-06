# PLAN — Camada de trabalho: planejamento entre projetos, execução local e reaproveitamento

**TL;DR:** O planejamento que coordena mais de uma frente ganha um repositório próprio e restrito, `mav-portfolio`; o PLAN de cada frente, o PROMPT e a execução continuam no repositório onde o código vive. Um acordo de entrega curto, com sede no template, é a única regra comum entre frentes; guias, templates de documento e skills viram cópias adaptáveis com a origem registrada. Resultado observável: nenhuma execução edita outro repositório, o repositório entregue a um terceiro se lê sozinho e um índice gerado mostra sede, responsável e estado de todos os PLANs.
**Status:** Executado *(2026-10-04; aprovado pelo operador em 2026-10-01; frentes #1 a #4 executadas em 2026-10-01)*
**Natureza:** PLAN de coordenação (§3.3). Nasce neste repositório porque o repositório de planejamento ainda não existe e fecha aqui, sem mudar de casa, ao fim do primeiro incremento (#1 a #4); a nota de fecho lista em *Sucessor* os PLANs sob gatilho. As quatro frentes do primeiro incremento são do time interno e estão especificadas por inteiro neste PLAN, por isso cada uma recebe só o PROMPT, que aponta este PLAN como o seu (§3.3, item 4).
**Dependências:** [ADR-0001](../../architecture/adr/ADR-0001-metodologia-plan-prompt-dt.md) (vigente; recebe Observação quando a ADR-0004 for aceita); [ADR-0002](../../architecture/adr/ADR-0002-apps-ui5-em-shell-separado.md) (vigente: apps UI5 em repositório próprio, contrato só pela API); [ADR-0004](../../architecture/adr/ADR-0004-metodologia-como-template-e-acordo-de-entrega.md) (Proposta, aceita no #1); [ADR-0005](../../architecture/adr/ADR-0005-banco-e-multitenancy-como-opcoes-do-template.md) (Proposta, fora deste PLAN: aceite quando o template instanciar o primeiro projeto Azure); [ADR-0006](../../architecture/adr/archived/ADR-0006-apps-ui5-no-repositorio-do-produto.md) (Proposta que não será aceita: o #1 a arquiva como rejeitada); requisitos do operador ([anexo 5](../anexos/PLAN_PF_CAMADA_DE_TRABALHO/05-requisitos-do-operador-e-diagnostico.md)); levantamento de 2026-09-30 ([anexo 1](../anexos/PLAN_PF_CAMADA_DE_TRABALHO/01-levantamento-e-benchmark.md)).
**Escopo:** Processo (acordo de entrega, guias, templates de documento, skills) | Topologia (repositório de planejamento) | Adoção nos dois repositórios do CTX | Reaproveitamento de IA e frente Azure (sob gatilho)
**Arquivos afetados:**
- Este repositório, `mav-cap-template` (#1): `docs/process/ACORDO_DE_ENTREGA.md` e `docs/process/templates/TEMPLATE_PLAN_COORDENACAO.md` (NOVOS); `TEMPLATE_PLAN.md`, `PLAN_GUIDE.md` e `PROMPT_GUIDE.md`; `README.md` (adoção e atualização de cópias); skills `new-plan` e `new-prompt`; ADR-0004 aceita; ADR-0006 arquivada; `docs/architecture/adr/README.md`; `CHANGELOG.md` 1.9.0.
- `mav-portfolio` (NOVO, #2): `README.md`, `AGENTS.md`, `CLAUDE.md`, `repos.json`, `docs/work/`, `docs/analises/`, `docs/decisoes/`, `docs/process/` (acordo e lints de documentação copiados, `ORIGEM.md`), `scripts/gen-indice.js`, `INDICE.md` (gerado); e o `CLAUDE.md` da pasta-mãe, fora de git.
- `mav-context-engine-shell` (#3): `AGENTS.md`, `docs/process/`, `docs/standards/`, `docs/api/` e `docs/debt/` (NOVOS); os 8 links vivos que apontam para o repositório do backend.
- `mav-context-engine` (#4, Proposta): `docs/process/ACORDO_DE_ENTREGA.md` e `docs/process/ORIGEM.md` (NOVOS); `PROMPT_GUIDE.md`; `AGENTS.md`.

**Frentes** (tabela que o acordo de entrega exige de todo PLAN de coordenação):

| Repositório (id) | Frente | Estado | Versão aceita |
|---|---|---|---|
| `tpl` mav-cap-template | #1 `PROMPT_TPL_ACORDO_DE_ENTREGA`, nesta pasta | executado (`docs/work/done`) | pendente: commit do operador ao fim do incremento |
| `pf` mav-portfolio | #2 `PROMPT_PF_REPOSITORIO_DE_PLANEJAMENTO`; #5 sob gatilho | #2 executado (`docs/work/done`); #5 sob gatilho | #2 pendente: commit do operador ao fim do incremento |
| `ctx-shell` mav-context-engine-shell | #3 `PROMPT_CTXSHELL_ADOCAO_DO_ACORDO` | executado (`docs/work/done`) | pendente: commit do operador ao fim do incremento |
| `ctx` mav-context-engine | #4 `PROMPT_CTX_ADOCAO_DO_ACORDO` (Proposta); #6 e #7 sob gatilho | #4 executado (`docs/work/done`); #6 e #7 sob gatilho | #4 pendente: commit do operador ao fim do incremento |

> ## ✅ EXECUTADO E VALIDADO EM RUNTIME — 2026-10-04 (nota de fecho)
>
> **Entregue e provado:** as quatro frentes do primeiro incremento foram executadas em 2026-10-01, cada uma só no seu repositório, e arquivadas com as três portas e a revisão consolidada, nas linhas R de cada PROMPT.
>
> - **#1 `tpl`**, `docs/work/done/PROMPT_TPL_ACORDO_DE_ENTREGA.md`: template 1.9.0 com o acordo de entrega, versão 1, e o template de PLAN de coordenação; `Responsável`, `Coordenação` e a seção 11, *Contrato da frente*, no TEMPLATE_PLAN; PROMPT_GUIDE §3 sem caminho entre repositórios; receita de adoção e de atualização de cópias com `docs/process/ORIGEM.md`; ADR-0004 aceita e ADR-0006 arquivada como `Rejeitada`. Prova: a cópia literal de um item do acordo no PLAN_GUIDE reprovou no `lint-regra-uma-sede`, com Jaccard 1.00 e o hash restaurado; `npm test` com `6 suíte(s): 5 pass, 0 fail, 1 skip`.
> - **#2 `pf`**, `pf:docs/work/done/PROMPT_PF_REPOSITORIO_DE_PLANEJAMENTO.md`: `mav-portfolio` com manifesto de 13 repositórios, pastas de trabalho, análises e decisões, cópias registradas em `docs/process/ORIGEM.md` e o índice gerado por `scripts/gen-indice.js`. Prova: `Resultado: 17 passed, 0 failed` na suíte do índice, com as 10 mutações reprovando.
> - **#3 `ctx-shell`**, `ctx-shell:docs/work/done/PROMPT_CTXSHELL_ADOCAO_DO_ACORDO.md`: o shell se lê sozinho, com `AGENTS.md`, acordo, guias, normas de UI e de teste, contrato de erro e `docs/debt` próprios. Prova: `arquivos=36 links=189 fora=0 quebrados=0` e `npm run lint` com exit 0.
> - **#4 `ctx`**, `ctx:docs/work/done/PROMPT_CTX_ADOCAO_DO_ACORDO.md`, com o aceite do operador: acordo idêntico ao do template, `docs/process/ORIGEM.md` com 45 cópias do template em 1.7.0 e o acordo em 1.9.0, PROMPT_GUIDE §3 sem caminho entre repositórios e `AGENTS.md` apontando o acordo. Prova: `npm run lint:docs` com exit 0 e `npm test` com `81 suíte(s): 80 pass, 0 fail, 1 skip`.
>
> O checklist §7 foi reexecutado em 2026-10-04, fora deste repositório só em modo sem escrita, com o resultado ao lado de cada item. O fecho e o arquivamento são da frente `tpl` de `pf:docs/work/PLAN_PF_CONSOLIDACAO_CAMADA_DE_TRABALHO.md`, executada pelo `PROMPT_TPL_FECHO_CAMADA_DE_TRABALHO`.
>
> **O que a execução ensinou sobre ESTE PLAN:**
> 1. Adotar o acordo inclui adotar o gerador de PLAN que o aplica. O #3 e o #4 copiaram o acordo e a correção da linha 71 do PROMPT_GUIDE, mas o template de PLAN, o PLAN_GUIDE e as skills locais seguiram sem `Responsável`, `Coordenação` e o contrato da frente (`ctx` R4; `ctx-shell:DT-CTXSHELL-CABECALHO-DO-ACORDO`).
> 2. O template guarda o próprio trabalho e a própria dívida, e a cópia dos registros levaria a um projeto a dívida do template (`ctx-shell` F1; `tpl` R1). Regra que ficou: o projeto não herda o trabalho do template, e os registros de dívida entram vazios (README e DT_GUIDE §2).
> 3. A frente que recebe só o PROMPT, do acordo §4, não tinha caminho no fluxo do template até a revisão (`tpl` R3). Regra que ficou: a variante "só o PROMPT" no PLAN_GUIDE, no PROMPT_GUIDE §7.2, no TEMPLATE_PROMPT, no `docs/work/README.md` e nas skills `new-prompt` e `run-prompt`, com a nota de fecho escrita por quem coordena.
> 4. Um comando de leitura regravou o índice do portfólio, porque opção desconhecida caía na ação padrão, que grava (`pf` R2). Regra que ficou: `--help` e opção desconhecida não gravam, e a inspeção feita fora da frente que grava usa `--stdout` ou `--check` (D5 da consolidação).
> 5. Este PLAN de coordenação nasceu e fechou no template, que pode ir a terceiro, porque o repositório de planejamento ainda não existia (`tpl` R5). As coordenações seguintes nascem em `pf`.
>
> **Limitações que ficaram:**
> - Versionamento pendente: nada da 1.9.0 está commitado nem tem tag. A Versão aceita das quatro frentes aguarda o commit do operador ao fim do incremento (P7 da consolidação), e a tag `v1.9.0` é ato do operador (P9).
> - `DT-TPL-ADR-REJEITADA-SEM-GUARDA` aberta neste repositório, na §1 de `docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md`: o `[lint:adr-archived]` não reprova ADR `Rejeitada` esquecida no diretório ativo.
> - Adoção parcial no CTX e no shell: geradores de PLAN sem o cabeçalho e o contrato da frente, skills do CTX sem a frente que recebe só o PROMPT, contas da dívida do CTX que não fecham, a ETAPA do IA-F2c que edita o shell e o shell seguindo instruções do backend. A cargo de `pf:docs/work/PLAN_PF_CONSOLIDACAO_CAMADA_DE_TRABALHO.md`.
>
> **Sucessor:** `pf:docs/work/PLAN_PF_CONSOLIDACAO_CAMADA_DE_TRABALHO.md`, imediato. Sob gatilho, pelo §8.1: #5 `PLAN_PF_FRENTE_AZURE`, com a Q6 respondida; #6 `PLAN_CTX_IA_REUSO`, quando o #5 definir o consumidor, com o aceite do operador; #7 `PLAN_CTX_CONTRATO_API`, na primeira quebra de contrato que chegue ao DEV sem aviso ou com terceiro no shell, com o aceite do operador.

---

## 0. Premissas — decisões já tomadas (não reabrir na execução)

| # | Premissa | Consequência no desenho |
|---|---|---|
| P1 | O planejamento que atravessa projetos tem casa própria, separada da execução (operador, 2026-09-30) | `mav-portfolio` guarda PLANs de coordenação, análises entre projetos e decisões que afetam mais de um repositório |
| P2 | Terceiros recebem acesso por módulo ao código-fonte; o acesso a sistemas, à instância DEV integrada, a APIs e a configuração não é restringido (operador, 2026-10-01) | A unidade de acesso é o repositório; o repositório de uma frente precisa se ler sozinho; integração e teste usam a instância DEV |
| P3 | Cada projeto adapta os próprios guias e skills; o comum se limita ao que permite integrar e aceitar uma entrega (operador) | Acordo de entrega mínimo com sede única (§3.3); o resto é template com origem registrada (§3.4) |
| P4 | Custo proporcional: controle novo só com falha concreta que o existente não cobre; nenhuma rodada fixa de revisão; trabalho em andamento preservado (operador) | Nenhum pacote, plugin, job, scorecard ou lint novo; PLANs e PROMPTs vivos terminam na regra em que nasceram; o §4.1 justifica cada controle |
| P5 | Benchmark e arquitetura limpa têm preferência sobre solução local (operador) | Cada decisão do §3 cita o padrão e a opção rejeitada |
| P6 | PLAN → PROMPT → DT com DoD de três portas continua; git é do operador e nunca é ETAPA; nada se aplica ao `mav-context-engine` sem revisão do operador | Este PLAN muda onde os artefatos vivem e o que é comum, não o método; todo PLAN no CTX nasce como Proposta |
| P7 | Microsserviços e módulos de IA independentes são possibilidade futura, não meta desta etapa (operador) | Fronteiras de módulo, interfaces e dados preservadas; extração só com necessidade de implantação, escala, acesso ou evolução independente |
| P8 | O operador responde pelo planejamento (`mav-portfolio`) e pelo template (2026-10-01) | É o `responsavel` padrão do manifesto e o revisor das mudanças de acordo |
| P9 | Cada versão do template ganha tag git, ato do operador, a partir da 1.9.0 (2026-10-01) | `ORIGEM.md` registra a versão; a comparação de uma cópia usa `git diff` entre tags; antes da 1.9.0, usa o CHANGELOG |
| P10 | O acesso é controlado por repositório no GitHub (operador, 2026-10-01) | O terceiro recebe escrita só no repositório da frente. Mudança nos arquivos de acordo passa pela revisão do responsável: com CODEOWNERS e proteção de branch quando o plano da organização no GitHub oferecer revisão obrigatória por caminho; sem isso, o responsável revisa o pull request antes do merge |
| P11 | Dívida do shell nasce no shell; as linhas do shell que hoje estão no registro do backend migram só quando forem tocadas (2026-10-01) | O #3 cria `docs/debt` no shell e não move dívida |
| P12 | O shell fica fora da regra "nada no `mav-context-engine` sem revisão" (2026-10-01) | O #3 executa sem aceite separado; o #4 continua Proposta |

### 0.1 Perguntas ao operador

| # | Pergunta | Resposta padrão assumida | Consome |
|---|---|---|---|
| Q6 | Frente Azure: produto, tenancy, stack, assinatura, tenant Entra, prazo e as 5 questões abertas de `sen:docs/PORTE_AZURE.md:454-460` | Sem padrão; a resposta é o PR/FAQ | #5, sob gatilho |

### 0.2 Vocabulário

- **Frente** — parte do trabalho executada num repositório, por uma equipe interna ou por um terceiro.
- **PLAN da frente** — o PLAN de uma frente; vive no repositório onde ela é executada. Quando o trabalho cabe num repositório, é o PLAN de sempre.
- **PLAN de coordenação** — o PLAN de um trabalho com mais de uma frente; vive em `mav-portfolio` e referencia cada PLAN da frente pela versão.
- **Acordo de entrega** — o único conjunto de regras comum a todos os repositórios (§3.3).
- **`ORIGEM.md`** — registro, em cada repositório, de onde veio cada cópia de guia, template, skill ou contrato, e em que versão.
- **`<id>:`** — prefixo do manifesto (`tpl:`, `pf:`, `ctx:`, `ctx-shell:`, `sen:`) que nomeia um caminho a partir da raiz de outro repositório.
- **Componente compartilhado** e **template** — componente é código consumido por versão, sem edição local; template é copiado e adaptado.
- **PR/FAQ** — press release e FAQ de uma a duas páginas, lidos antes de abrir uma frente (Amazon). **KEP** — Kubernetes Enhancement Proposal: proposta central só para o que atravessa componentes.
- **CODEOWNERS** — arquivo do GitHub que define revisores obrigatórios por caminho.
- **EF** — Especificação Funcional.

---

## 1. Contexto

### 1.1 Estado atual

Medido em 2026-09-30 e conferido em 2026-10-01, só por leitura; comandos no [anexo 1](../anexos/PLAN_PF_CAMADA_DE_TRABALHO/01-levantamento-e-benchmark.md).

- **Trabalho entre os dois repositórios do CTX.** 17 dos 72 PROMPTs do backend têm ETAPAs que editam backend e shell; 55 editam um repositório só. A instrução que permite isso está escrita: o [PROMPT_GUIDE.md:71](../../process/PROMPT_GUIDE.md) admite caminho absoluto "quando o PROMPT cruza repositórios", e a cópia do CTX tem a mesma linha. Dois dos três PROMPTs vivos do backend citam caminhos do shell, e convivem três convenções de cwd. O shell guarda um PLAN vivo cuja execução é no backend (`ctx-shell:docs/work/PLAN_BACKEND_CREDIT_LINE_REGRA.md`).
- **O shell não se lê sozinho.** Não tem `AGENTS.md`, `docs/process` nem `docs/debt`. Os seus documentos vivos têm 8 links relativos para o repositório do backend, entre eles o contrato de erro da API, três ADRs do produto e os standards de UI e de teste. Das 83 linhas de dívida pendente no registro do backend, 33 são do shell.
- **No GitHub, leitura e escrita são concedidas por repositório** ([papéis de repositório](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization)). Quem recebe um repositório recebe todo o código e todos os documentos dele.
- **Metodologia em cópias sem origem.** Os guias existem em quatro cópias com conteúdos diferentes; as skills, em cinco lugares, com até quatro versões da mesma skill; `TEMPLATE_VERSION` é um número que nada lê; melhorias nascidas no CTX esperam voltar ao template desde a 1.6.0. Nenhuma cópia registra de onde veio nem o que foi adaptado.
- **Planejamento sem visão comum.** Nada mostra os PLANs de todos os repositórios com estado; análises entre projetos vivem fora de repositório (`temp/healthcheck-mce-vs-sentinel`); o aprendizado entre projetos está em 112 notas de memória do agente, fora de qualquer repositório.
- **IA e Azure.** O módulo de IA do CTX tem 8 módulos quase independentes do domínio (1.516 linhas) e uma parte soldada ao motor; depende de 10 módulos do backend e de `@sap/cds`; o CTX não tem ficha de capacidade, trava de prompts nem avaliações no formato do golden path 1.8.0 deste template. Na frente Azure não existe nada além da análise `sen:docs/PORTE_AZURE.md`.

### 1.2 Problema

1. Trabalho que atravessa frentes não tem casa nem contrato: o PLAN de um repositório manda editar outro.
2. Acesso por módulo é impossível enquanto os documentos de um repositório dependem de outro e o planejamento de todas as frentes vive nos repositórios de produto.
3. Não há fronteira entre o comum e o local: as cópias divergem sem registro, e uma sede central rígida tiraria a autonomia de que equipes e terceiros precisam.
4. O reaproveitamento de IA e de conhecimento entre projetos, inclusive entre BTP e Azure, não tem forma definida.

### 1.3 Objetivo (verificável)

- `tpl:docs/process/ACORDO_DE_ENTREGA.md` existe, e `grep -c "absolutos quando o PROMPT cruza" docs/process/PROMPT_GUIDE.md` → 0 no template, no shell e, após o aceite do operador, no CTX.
- `pf: node scripts/gen-indice.js` lista os PLANs vivos de todos os repositórios ativos do manifesto com sede, responsável e estado; repositório ausente aparece como "não lido".
- O shell se lê sozinho: `ctx-shell: grep -rnE "\]\((\.\./)+mav-context-engine/" --include=*.md --exclude-dir=node_modules . | grep -vE "/(done|anexos)/"` → 0.
- A próxima mudança que tocar backend e shell nasce como PLAN de coordenação em `pf:docs/work`, com um PLAN da frente em cada repositório, e nenhuma ETAPA cita outro repositório por caminho.

---

## 2. Modelo de dados

**Sem schema change.** Recursos citados:

| Recurso | Estado | Localização verificável |
|---|---|---|
| Linha do PROMPT_GUIDE que admite caminho absoluto entre repositórios | **Existente** | [PROMPT_GUIDE.md:71](../../process/PROMPT_GUIDE.md); `ctx:docs/process/PROMPT_GUIDE.md:71` |
| Links vivos do shell para o backend | **Existente** | `ctx-shell:README.md:5,15,33`; `ctx-shell:approuter/README.md:3`; `ctx-shell:docs/new-app-guide.md:50`; `ctx-shell:docs/qualidade-ui.md:473`; `ctx-shell:docs/work/REVISAO_EN_CTX_COPILOT_2026-09-17.md:199` |
| Cabeçalho do PLAN | **Existente** | [TEMPLATE_PLAN.md](../../process/templates/TEMPLATE_PLAN.md) |
| Lints de documentação | **Existente** | [lint-doc-links.js](../../../scripts/lint-doc-links.js), [gen-index.js](../../../scripts/gen-index.js) |
| Harness de avaliação de IA | **Existente** | [eval-harness.js](../../../test/evals/support/eval-harness.js) |
| ADR-0004 (template adaptável e acordo de entrega) | **Existente, Proposta** | [ADR-0004](../../architecture/adr/ADR-0004-metodologia-como-template-e-acordo-de-entrega.md) |
| `ACORDO_DE_ENTREGA.md`, `TEMPLATE_PLAN_COORDENACAO.md` | **NOVO (#1)** | `tpl:docs/process/` |
| `mav-portfolio`, `repos.json`, `gen-indice.js` | **NOVO (#2)** | `pf:` |
| `ORIGEM.md` | **NOVO (#1 define; #2 a #4 criam)** | `docs/process/ORIGEM.md` de cada repositório |
| Núcleo de IA sem domínio nem provedor | **PENDENTE-CONSUMIDOR (gatilho no #6)** | `ctx:srv/lib/ai/`; destino decidido no #6 |

---

## 3. Arquitetura — decisões

### 3.1 Onde mora cada PLAN

Quatro desenhos comparados; o B é a proposta do operador, avaliada expressamente ([anexo 5](../anexos/PLAN_PF_CAMADA_DE_TRABALHO/05-requisitos-do-operador-e-diagnostico.md)).

| Critério | **A — coordenação em repositório próprio; PLAN da frente, PROMPT e execução no repositório da frente (escolhida)** | B — todos os PLANs no repositório de planejamento; PROMPT e execução locais | C — um repositório por produto, fundindo backend e shell | D — como está |
|---|---|---|---|---|
| Trabalho de uma frente só, a maioria | Um repositório, como hoje | Dois repositórios por tarefa; o fechamento grava estado nos dois | Um repositório | Um repositório |
| Trabalho entre frentes | PLAN de coordenação e um PLAN por frente | Idem | Mudança atômica | O PROMPT edita dois repositórios |
| Terceiro com acesso só à sua frente | Recebe um repositório autocontido | Precisa de uma cópia do PLAN, que é registro duplicado | Recebe o código das outras frentes | Recebe documentos que apontam para o que não pode ler |
| Fonte única da especificação | A frente, no seu repositório; a coordenação referencia pela versão | Quebrada pela cópia, ou dependente de acesso ao planejamento | Sim | Sim |
| Referências do PLAN ao código | Conferidas pelo lint local | Fora do alcance do lint | Conferidas | Em crase, sem guarda |
| Benchmark | KEP do Kubernetes e RFC do Rust: só o que atravessa componentes vai ao repositório central; ADR em sincronia com o código | Épico central em ferramenta de gestão | Monorepo por produto | Nenhum |

**B adotada em parte.** Dela fica o que resolve o problema: o planejamento central de tudo que cruza frentes, as análises entre projetos, as decisões e a visão de todos os PLANs, dada pelo índice gerado (§4.4) sem mover arquivos. Não se adota tirar o PLAN de uma frente do repositório dela. **C rejeitada** pelo acesso: no GitHub, quem recebesse uma frente receberia o código das outras; a fusão também seria o passo mais caro e arriscado, com janela de congelamento, subtree e reescrita de âncoras. **D** é o problema. **A escolhida**, com a regra em uma linha: *o PLAN mora onde a execução acontece; o que coordena mais de uma frente mora em `mav-portfolio`*. Registrada na [ADR-0004](../../architecture/adr/ADR-0004-metodologia-como-template-e-acordo-de-entrega.md), regra 3.

### 3.2 Papéis e repositórios

| Repositório | Papel | Acesso | Origem |
|---|---|---|---|
| `mav-portfolio` | Planejamento: PLANs de coordenação, análises entre projetos, decisões que afetam mais de um repositório, PR/FAQ de frentes novas, manifesto e índice | Só o time interno | Novo (#2) |
| `mav-cap-template` | Referências compartilhadas: acordo de entrega, templates de guias, documentos e skills, standards genéricos, esqueleto CAP, harness de IA | Time interno; terceiro quando precisar do esqueleto | Existente, sem renomear |
| `mav-context-engine`, `mav-context-engine-shell` | Execução do CTX: backend e apps UI5, um repositório por unidade de acesso e de implantação | Por frente | Existentes |
| `mav-crux-tactics`, `site` | Execução de produtos de uma frente só | Por produto | Existentes; nada muda enquanto o trabalho couber num repositório |
| `sentinel`, `sentinel-shell`, `sentinel-internal-shell` | Referência congelada, lida por permalink com SHA | Time interno | Existentes |
| Módulos Azure | Execução, um repositório por módulo | Por frente | Sob gatilho (#5) |
| Pasta-mãe | Espaço de trabalho com os clones lado a lado; nunca repositório git | Não se aplica | Existente |

Rejeitados: **um repositório transversal único** juntando planejamento e referências, porque os acessos diferem (o planejamento é restrito; as referências podem ir a terceiros); **a pasta-mãe como repositório**, porque repositório aninhado vira gitlink no primeiro `git add .` ([anexo 4](../anexos/PLAN_PF_CAMADA_DE_TRABALHO/04-reproducao-gitlink.txt)) e a pasta vive no OneDrive; **monorepo de tudo**, pelo acesso por módulo.

**A fronteira de repositório segue a fronteira de acesso e de implantação**, como a ADR-0002 já faz para os apps UI5. Trabalho que atravessa essa fronteira é coordenado (§3.3), nunca eliminado por fusão.

### 3.3 Acordo de entrega — o único comum

Sede: `tpl:docs/process/ACORDO_DE_ENTREGA.md`, com número de versão próprio. Cada repositório tem a cópia e não a adapta; mudança no acordo é versão nova do template. Conteúdo completo:

1. **Sede e responsável de cada artefato:** a tabela do §3.6.
2. **Cabeçalho de todo PLAN da frente:** os campos de sempre mais `Responsável` e `Coordenação` (`PLAN_PF_<SLUG>@<sha7>`, ou "nenhuma"). Um PLAN sem coordenação é trabalho de uma frente só.
3. **Contrato da frente, só quando há coordenação ou executor de fora:** escopo e fora de escopo; interfaces e contratos com versão; dependências; aceite verificável que roda no CI do repositório; acesso necessário, como a instância DEV. No TEMPLATE_PLAN da casa isso é uma seção condicional, como as de app UI5 e de IA; o PLAN de uma frente só, executado pelo time interno, não a preenche. Quem usa outro formato precisa ter os cinco itens.
4. **PLAN de coordenação:** tabela `Frentes` (repositório, frente, estado, versão aceita); ordem *expand → migrate → contract* quando há produtor e consumidor; fecha quando todas as frentes fecham; nunca promete atomicidade. Frente do time interno que a coordenação já especifica por inteiro recebe só o PROMPT, que aponta a coordenação como o seu PLAN; frente de terceiro sempre tem PLAN da frente no repositório dela.
5. **Referência a outro repositório:** em documento vivo, `<id>:caminho` em crase ou permalink com SHA; ID de dívida ou de ADR citado fora do seu repositório leva o mesmo prefixo (`ctx:ADR-0013`, `ctx-shell:DT-...`); nunca `../<repo>/` nem caminho absoluto. Toda execução roda com cwd na raiz do repositório onde o PROMPT vive.
6. **Mudança de acordo:** escopo, contrato ou aceite de um PLAN da frente ligado a uma coordenação só muda com o responsável por ela. Em repositório com terceiro, CODEOWNERS torna esse responsável revisor obrigatório de `docs/work/PLAN_*` e dos arquivos de contrato (P10).
7. **O que não é acordo:** o resto da metodologia, como o formato do PROMPT, o DoD de três portas, git como ato do operador, revisores de leitura e o ciclo de dívida, é padrão do template para o time interno. Um terceiro segue o próprio processo e entrega por pull request, com o aceite do PLAN da frente.

Rejeitados: **acordo igual à metodologia inteira**, que impede a autonomia e o terceiro; **nenhum acordo**, porque o índice e a coordenação ficam sem o que ler e a mudança de escopo não volta a quem planeja.

### 3.4 Distribuição da metodologia: template com origem registrada

| Critério | **A — cópia adaptável, com `ORIGEM.md` e comparação quando se quer atualizar (escolhida)** | B — pacote npm com cópias idênticas travadas por hash e plugin de skills | C — `copier`/`cruft` | D — cópia sem registro (hoje) |
|---|---|---|---|---|
| Ajuste local | Livre | Proibido; depende de publicação | Livre, com conflito na reaplicação | Livre |
| Terceiro com processo próprio | Usa o seu | Não cabe | Terceira ferramenta | Usa o seu |
| Saber o que divergiu | `ORIGEM.md` e `git diff` entre versões | Hash | `cruft check` | Impossível |
| Maquinário recorrente | Nenhum | Release, sincronização, scorecard e job | Ferramenta Python | Nenhum |

**A escolhida** ([ADR-0004](../../architecture/adr/ADR-0004-metodologia-como-template-e-acordo-de-entrega.md)), com as regras:
- `docs/process/ORIGEM.md` em cada repositório: uma linha por arquivo copiado, com o caminho local, a origem (`tpl:caminho` ou outro repositório) e a versão. Vale para guias, templates de documento, skills, agentes, lints e contratos copiados.
- Atualizar uma cópia é comparar a origem entre a versão registrada e a nova, comparar a cópia local com a origem na versão registrada, decidir o que absorver e registrar a versão nova. Sem job e sem publicação obrigatória.
- Melhoria local útil a outros projetos volta ao template por proposta revisável; a sede nunca empurra mudança.
- **Componente compartilhado não é template:** código reutilizado como está viaja por versão declarada e só é extraído com consumidor real além da origem (PLAN_GUIDE §8, abstração prematura).

### 3.5 Entrega de uma frente a um terceiro

- O repositório da frente é da MAV; o terceiro recebe escrita nele e em nenhum outro. `mav-portfolio` nunca é compartilhado.
- O terceiro lê no repositório o PLAN da frente, o acordo, o `AGENTS.md` e os contratos de que depende; integra e testa contra a instância DEV, a que tem acesso (P2). A API do backend vale pelo `$metadata` da versão que a coordenação fixa para o DEV.
- Os documentos vivos do repositório não apontam para repositório que o terceiro não lê. O que ele precisa de outra frente, como o contrato de erro ou a restrição de uma ADR do produto, está escrito no próprio repositório, com a origem em `ORIGEM.md`.
- Guias e skills do terceiro são dele. O aceite é o do PLAN da frente, rodando no CI do repositório, mais a revisão do responsável no pull request.
- Ao contratar: CODEOWNERS e proteção de branch no repositório (P10) e o PLAN da frente escrito por quem coordena. Não é um PLAN próprio; é esta receita aplicada pelo PLAN de coordenação do trabalho contratado.

### 3.6 Sede e responsável de cada artefato

| Artefato | Sede | Responsável | Adaptação local |
|---|---|---|---|
| PLAN de coordenação, análise entre projetos, decisão que afeta mais de um repositório, PR/FAQ | `pf:` | Quem planeja (P8) | Não se aplica |
| PLAN da frente | Repositório da frente | Quem planeja escreve; quem executa propõe mudanças | O acordo fixa o mínimo |
| PROMPT | Repositório da frente | Quem executa | Livre |
| EF de produto | Repositório do produto | Dono do produto | Não se aplica |
| EF, ficha ou caso de avaliação reutilizável entre produtos | Template, como template | Dono do template | Copia e adapta |
| Código, testes e dívida | Repositório da frente | Quem executa | Não se aplica |
| Contrato entre frentes | Repositório do produtor, servido pela instância DEV | Produtor | O consumidor não altera; guarda cópia com origem quando precisa ler sem acesso ao produtor |
| Acordo de entrega | `tpl:docs/process/` | Dono do template | Não se adapta |
| Guias, templates de documento, skills, agentes | Cópia no repositório, origem em `ORIGEM.md` | Dono do repositório | Livre |
| Componente compartilhado | Repositório ou pacote do produtor | Produtor | Consumido por versão |
| Aprendizado | `pitfalls` do produto; o genérico vira proposta ao template | Quem descobre | A memória do agente só aponta a sede |

### 3.7 Reaproveitamento de IA e separação futura

- **Componente:** a parte do módulo de IA do CTX que não depende de domínio nem de provedor, como a porta de modelo, o registro e a trava de prompts, a resposta JSON, o redator e o harness de avaliação. Fica no CTX até haver o primeiro consumidor no Azure; então é extraída com portas injetadas e versão (#6).
- **Template:** EFs, fichas, prompts e casos de avaliação de domínio, copiados e adaptados com origem.
- **Avaliações:** o consumidor no Azure reaproveita os casos que valem para o comportamento comum e acrescenta casos para identidade, dados, provedor e limites que mudam. Isso exige que o CTX tenha antes as avaliações no formato do golden path, pré-condição do #6.
- **Azure:** nenhum recurso antes de um PR/FAQ em `pf:docs/prfaq` (#5) com a tabela de reuso: o que vem como componente, o que vem como template, o que se adapta (domínio, identidade, dados, provedor) e quais avaliações se reaproveitam. Decisões que valerem para mais de um repositório vão para `pf:docs/decisoes`. A ADR-0005, banco como opção do template, é aceita quando o template instanciar o primeiro projeto Azure.
- **Microsserviço:** a fronteira de repositório já é a de implantação; um serviço só é extraído com necessidade de implantação, escala, acesso ou evolução independente.

### 3.8 Conhecimento e contexto do agente

- A execução trabalha com cwd na raiz do repositório onde o PROMPT vive, inclusive quando a sessão abre na pasta-mãe; carrega o `AGENTS.md`, o acordo, o PLAN da frente e o PROMPT, e lê o resto por referência quando a tarefa pedir.
- O planejamento abre em `mav-portfolio`, lê os repositórios necessários como diretórios adicionais e escreve só em `mav-portfolio`. O PLAN da frente é escrito com cwd no repositório da frente, lendo a coordenação.
- Aprendizado do produto vai para o `pitfalls` do produto; o que servir a outros vira proposta ao template. As notas de memória do agente migram para a sede quando forem usadas; não há migração em lote.

### 3.9 Diagrama

```
                          mav-portfolio (restrito ao time interno)
     PLAN de coordenação · análises · decisões · PR/FAQ · repos.json · INDICE.md (gerado)
              | referencia cada PLAN da frente pela versão          ^ lê os cabeçalhos
              v                                                      |
  mav-context-engine          mav-context-engine-shell        módulos Azure (gatilho)   crux, site
  PLAN da frente, PROMPT,     PLAN da frente, PROMPT,          idem                      idem
  código, contrato da API     código, cópias com origem
              ^ copiam com origem registrada em ORIGEM.md ^
              |                                           |
          mav-cap-template: acordo de entrega · templates · skills · standards · harness de IA
```

**Tabela de corrida:** não se aplica (nenhum caminho novo atua sobre estado que um caminho existente também alcança).

### 3.10 Cobertura dos requisitos do operador

| Requisito | Como o desenho atende | Quando |
|---|---|---|
| RQ01 Planejamento produtivo entre projetos | Coordenação em `pf`; PLAN da frente local; índice com sede, responsável e estado; mudança pequena segue o fluxo local (PLAN_GUIDE §2) | #1, #2 |
| RQ02 Análise transversal | Sessão em `pf` lendo os repositórios autorizados; análise em `pf:docs/analises` citando a origem; a proposta vira PLAN da frente | #2 |
| RQ03 Execução delimitada | Cwd na raiz do repositório do PROMPT; linha 71 do PROMPT_GUIDE corrigida; impacto em outra frente vira entrega coordenada | #1, #3, #4 |
| RQ04 Responsabilidade e autonomia | Tabela do §3.6; acordo único; o resto adaptável | #1 |
| RQ05 Reutilização sustentável | Componente separado de template; `ORIGEM.md`; extração só com consumidor | #1; componentes no #6 |
| RQ06 Evolução para microsserviços | Repositório por unidade de acesso e de implantação; portas no núcleo de IA; nenhuma extração sem necessidade | Preservado; #6 sob gatilho |
| RQ07 Terceiros | Receita do §3.5; repositório que se lê sozinho; CODEOWNERS nos acordos | #1, #3; o restante ao contratar |
| RQ08 IA entre projetos | Ficha, prompts e avaliações no repositório do produto; o índice lista as fichas; o reutilizável vira template | #2; #6 sob gatilho |
| RQ09 Reaproveitamento entre BTP e Azure | PR/FAQ com tabela de reuso; avaliações reaproveitadas e casos novos | #5, #6 sob gatilho |
| RQ10 Conhecimento com contexto enxuto | `AGENTS.md` curto; leitura por referência; aprendizado na sede; memória só aponta | #1, #3, #4 |
| RQ11 Atualização independente | Cópia adaptável; atualização por escolha do consumidor; contrato com versão na coordenação | #1; detecção de quebra no #7 sob gatilho |
| RQ12 Custo proporcional e adoção gradual | Sem pacote, plugin, job ou lint novo; trabalho vivo termina como nasceu; custo recorrente listado no §8.3 | Todo o PLAN |

---

## 4. Implementação

O detalhe é dos PLANs filhos (§8). Aqui ficam as decisões que não se adiam.

### 4.1 Controles novos e a falha que cada um fecha

| Controle | Falha concreta | Por que o existente não basta |
|---|---|---|
| `ACORDO_DE_ENTREGA.md` | Não há fronteira entre comum e local; o PLAN de uma frente manda editar outra; o terceiro não sabe o que é obrigatório | Os guias misturam regra de integração com prática interna |
| `ORIGEM.md` | Cópias divergem sem registro e melhorias não voltam | `TEMPLATE_VERSION` é um número que nada lê e não diz nada arquivo por arquivo |
| `gen-indice.js` | Não há visão de sede, responsável e estado dos PLANs entre repositórios | O `INDEX.md` de cada repositório não traz estado nem cruza repositórios |
| CODEOWNERS nos acordos, só em repositório com terceiro | Quem executa muda escopo ou contrato sem voltar a quem planeja | A revisão de pull request não tem revisor obrigatório por caminho |

A linha 71 do PROMPT_GUIDE é correção da instrução que causa a lacuna, não controle novo. Nenhum lint, job, pacote ou plugin entra. O resto usa o que existe: o `lint:docs` de cada repositório, o CI de cada repositório, as permissões do GitHub e a permissão de escrita do Claude Code, que pede confirmação para gravar fora da pasta da sessão.

### 4.2 `pf:repos.json` — trecho

```json
{ "repos": [
  { "id": "pf",        "nome": "mav-portfolio",            "papel": "planejamento", "estado": "ativo",     "responsavel": "operador" },
  { "id": "tpl",       "nome": "mav-cap-template",         "papel": "referencias",  "estado": "ativo",     "responsavel": "operador" },
  { "id": "ctx",       "nome": "mav-context-engine",       "papel": "execucao",     "estado": "ativo",     "responsavel": "operador" },
  { "id": "ctx-shell", "nome": "mav-context-engine-shell", "papel": "execucao",     "estado": "ativo",     "responsavel": "operador" },
  { "id": "sen",       "nome": "sentinel",                 "papel": "referencia",   "estado": "congelado", "responsavel": "operador" }
] }
```

O #2 completa uma entrada por repositório. `nome` é a pasta ao lado de `mav-portfolio`; `id` é o prefixo aceito em `<id>:caminho`. JSON, porque os scripts da casa são Node puro.

### 4.3 Cabeçalhos

```markdown
# PLAN — <título>                                    (PLAN da frente, em <repo>/docs/work/)
**TL;DR:** …
**Status:** Planejamento | Planejado | Executado
**Responsável:** <pessoa ou equipe>
**Coordenação:** PLAN_PF_<SLUG>@<sha7> | nenhuma
**Dependências:** …  **Escopo:** …  **Arquivos afetados:** …

## 11. Contrato da frente                             (só com coordenação ou executor de fora)
Fora de escopo · Contratos (nome@versão) · Dependências · Aceite (comandos no CI) · Acesso (ex.: instância DEV)

**Frentes:**                                          (PLAN de coordenação, em pf:docs/work/)
| Repositório | PLAN da frente | Estado | Versão aceita |
|---|---|---|---|
| ctx | PLAN_CTX_<SLUG> (expand) | Planejado | — |
| ctx-shell | PLAN_CTXSHELL_<SLUG> (migrate) | — | — |
```

### 4.4 `pf:scripts/gen-indice.js`

- Lê `repos.json`; para cada repositório não arquivado, lê `docs/work/PLAN_*.md` na pasta irmã e extrai título, `Status`, `Responsável` (padrão: o `responsavel` do manifesto) e `Coordenação`; lista também as fichas de capacidade de IA registradas em `docs/ai/`.
- Escreve `INDICE.md` com uma tabela por repositório e, para cada PLAN de coordenação, as suas frentes com o estado lido do PLAN da frente; frente que é só PROMPT tem como estado a pasta onde ele está (`docs/work`, em aberto; `docs/work/done`, executado).
- Repositório ausente no disco aparece como "não lido"; PLAN sem `Status`, como "sem cabeçalho". Nunca inventa estado. Roda quando quem planeja quiser; não há CI nem job.

### 4.5 PROMPT_GUIDE, linha 71

```text
ANTES:  Caminhos sempre resolvíveis a partir do arquivo (relativos) ou absolutos quando o PROMPT cruza repositórios.
DEPOIS: Caminhos relativos à raiz do repositório onde o PROMPT vive, que é o cwd de toda ETAPA, inclusive quando a
        sessão abre na pasta-mãe. Outro repositório nunca é editado; quando precisar ser lido, é citado por
        <id>:caminho (acordo de entrega), e a mudança que ele exigir vira entrega coordenada.
```

### 4.6 `ORIGEM.md` e CODEOWNERS

```markdown
| Arquivo local | Origem | Versão |
|---|---|---|
| docs/process/ACORDO_DE_ENTREGA.md | tpl:docs/process/ACORDO_DE_ENTREGA.md | 1.9.0 |
| docs/standards/ui5-frontend.md | ctx:docs/standards/ui5-frontend.md | <sha7> |
| docs/api/00_Contrato_de_Erro.md | ctx:docs/api/00_Contrato_de_Erro.md | <sha7> |
```

```text
# .github/CODEOWNERS, só em repositório com terceiro, com proteção de branch exigindo revisão do code owner
/docs/work/PLAN_*   @<responsável pela coordenação>
/docs/api/          @<responsável pela coordenação>
```

---

## 5. Testes

### 5.1 Cenários

| # | Cenário | Setup | Ação | Esperado |
|---|---|---|---|---|
| TC-PF-1 | Planejar entre projetos e executar localmente | Mudança que toca a API e um app do CTX | Coordenação em `pf`; PLAN da frente em `ctx` e em `ctx-shell` com `Coordenação: PLAN_PF_<SLUG>@<sha7>`; execução no shell com cwd na raiz dele | Nenhuma ETAPA cita outro repositório por caminho; `gen-indice` mostra a coordenação e as duas frentes com estado |
| TC-PF-2 | Frente entregue a terceiro | Clone só de `ctx-shell` | Ler o PLAN da frente e seguir os links vivos | Todo link resolve dentro do repositório; acordo, `AGENTS.md` e contrato de erro presentes |
| TC-PF-3 | Executor muda o escopo | Repositório com CODEOWNERS (P10) | Pull request altera `docs/work/PLAN_*` | Merge bloqueado até a revisão do responsável |
| TC-PF-4 | Reutilizar IA do BTP no Azure (sob gatilho) | PR/FAQ do #5 | Revisar a tabela de reuso | Cada item marcado como componente, template ou adaptação; avaliações reaproveitadas e casos novos listados |
| TC-PF-5 | Índice com repositório ausente | Pasta de um repositório do manifesto ausente | `node scripts/gen-indice.js` | Repositório "não lido", exit 0 |
| TC-PF-6 | PLAN sem cabeçalho | PLAN sem `Status` | `node scripts/gen-indice.js` | Listado como "sem cabeçalho", sem estado inventado |
| TC-PF-7 | Atualizar uma cópia adaptada | Shell com guia adaptado e `ORIGEM.md` numa versão anterior do template | Receita do README do template | A mudança da origem e a adaptação local aparecem separadas; nada reprova |
| TC-PF-8 | Linha corrigida | Template, shell e CTX | `grep -c "absolutos quando o PROMPT cruza" docs/process/PROMPT_GUIDE.md` | 0 nos três |

### 5.2 Cadeia de observação — um trabalho entre frentes

| # | Elo | Fonte de verdade | Se quebrar |
|---|---|---|---|
| 1 | Quem planeja escreve a coordenação | `pf: ls docs/work/PLAN_PF_<SLUG>.md`; tabela `Frentes` | PLAN de coordenação fora de `pf` |
| 2 | Cada frente tem o seu PLAN | `<id>: grep -n "Coordenação:" docs/work/PLAN_*.md` aponta a coordenação | PLAN da frente sem `Coordenação` |
| 3 | A execução fica na frente | `<id>: grep -nE "\.\./mav-|[A-Za-z]:[\\/]" docs/work/PROMPT_*.md` → 0 | PROMPT gerado com caminho de outro repositório |
| 4 | O índice reflete o estado | `pf: node scripts/gen-indice.js`; linha da coordenação com o estado de cada frente | Cabeçalho fora do acordo |

Não há persistência em banco; a fonte de verdade é o sistema de arquivos.

---

## 6. Riscos

| # | Risco | Impacto | Mitigação |
|---|---|---|---|
| R1 | PLAN da frente muda sem a coordenação saber (RS09) | Entrega fora do acordado | A coordenação cita a frente pela versão; acordo, item 6; CODEOWNERS onde houver terceiro |
| R2 | Repositório da frente expõe outra frente (RS02, RS07) | Terceiro lê o que não devia | `pf` nunca é compartilhado; documentos vivos sem link para repositório restrito, conferidos no #3 e a cada contratação |
| R3 | Cópias divergem e melhorias não voltam (RS04) | Retrabalho repetido | `ORIGEM.md`; atualização por escolha; melhoria volta por proposta; a divergência é permitida por desenho |
| R4 | O acordo cresce até virar a metodologia inteira (RS08) | Volta a sede rígida | Acordo com versão e conteúdo fechado no §3.3; item novo só com a falha que fecha (§4.1) |
| R5 | Análise vira autorização para editar outro repositório (RS03) | Execução fora da frente | O planejamento escreve só em `pf`; cada PLAN da frente nasce com cwd no repositório dela |
| R6 | A adoção perde trabalho em andamento (RS10) | Histórico ou referência perdidos | Nada se move: PLANs e PROMPTs vivos terminam na regra em que nasceram; entram só arquivos novos, uma linha corrigida e 8 links |
| R7 | O primeiro incremento é apresentado como solução do que vem depois (RS11) | Expectativa falsa | O §3.10 e o §8.3 separam o entregue do que depende de gatilho; a nota de fecho lista os sucessores |
| R8 | O GitHub da organização não tem revisão obrigatória em repositório privado | O item 6 do acordo fica sem guarda | P10: revisão do pull request pelo responsável antes do merge |
| R9 | Reuso de IA com premissas diferentes (RS06) | Comportamento não avaliado no destino | Tabela de reuso no PR/FAQ; casos de avaliação novos para o que muda |
| R10 | Componente preso ao produto de origem (RS05) | Extração cara ou impossível | Só a parte sem domínio nem provedor vira componente; portas injetadas; extração só com consumidor |
| R11 | Índice desatualizado | Decisão sobre estado velho | Gerado quando se planeja; mostra a data e o que não leu; a fonte é o cabeçalho de cada PLAN |

---

## 7. Checklist

Verificável ao fim do #1 ao #4. **cwd:** raiz do repositório indicado pelo prefixo.

- [x] `tpl: ls docs/process/ACORDO_DE_ENTREGA.md docs/process/templates/TEMPLATE_PLAN_COORDENACAO.md` → 2 arquivos — reexecutado em 2026-10-04: os 2 arquivos listados.
- [x] `tpl: grep -c "Coordenação:" docs/process/templates/TEMPLATE_PLAN.md` → 1; `grep -c "Responsável:" docs/process/templates/TEMPLATE_PLAN.md` → 1; `grep -c "Contrato da frente" docs/process/templates/TEMPLATE_PLAN.md` → ≥ 1 — reexecutado em 2026-10-04: 1, 1 e 1.
- [x] `tpl: grep -c "absolutos quando o PROMPT cruza" docs/process/PROMPT_GUIDE.md` → 0; idem em `ctx-shell:` e, após o aceite, em `ctx:` — reexecutado em 2026-10-04: 0 no `tpl`, 0 no `ctx-shell` e 0 no `ctx`.
- [x] `tpl: grep -c "^Aceita" docs/architecture/adr/ADR-0004-metodologia-como-template-e-acordo-de-entrega.md` → 1; `tpl: ls docs/architecture/adr/archived/ADR-0006-*` → 1 arquivo — reexecutado em 2026-10-04: 1, e `archived/ADR-0006-apps-ui5-no-repositorio-do-produto.md` listado.
- [x] `tpl: npm run lint:docs && npm test` → verdes — reexecutado em 2026-10-04: `npm run lint:docs` com exit 0; `npm test` com `6 suíte(s): 5 pass, 0 fail, 1 skip`.
- [x] `pf: ls repos.json scripts/gen-indice.js INDICE.md docs/work docs/analises docs/decisoes docs/process/ORIGEM.md` → todos existem — reexecutado em 2026-10-04: exit 0, os 7 caminhos existem.
- [x] `pf: node scripts/gen-indice.js` → exit 0, com seções para `tpl`, `ctx`, `ctx-shell`, `crux` e `site`; `pf: node test/lib/test-gen-indice.js` → verde — reexecutado em 2026-10-04 com `--stdout`, sem gravar o `INDICE.md` (D5 de `pf:docs/work/PLAN_PF_CONSOLIDACAO_CAMADA_DE_TRABALHO.md`): exit 0, com as cinco seções; `test-gen-indice` com `Resultado: 17 passed, 0 failed`.
- [x] `ctx-shell: grep -rnE "\]\((\.\./)+mav-context-engine/" --include=*.md --exclude-dir=node_modules . | grep -vE "/(done|anexos)/"` → 0 — reexecutado em 2026-10-04: sem saída.
- [x] `ctx-shell: ls AGENTS.md docs/process/ACORDO_DE_ENTREGA.md docs/process/ORIGEM.md docs/api docs/debt` → todos existem — reexecutado em 2026-10-04: exit 0, os 5 caminhos existem.
- [x] `ctx` (após o aceite): `ls docs/process/ACORDO_DE_ENTREGA.md docs/process/ORIGEM.md` → 2 arquivos; `npm run lint:docs` → verde — reexecutado em 2026-10-04: os 2 arquivos; `npm run lint:docs` com exit 0, como conferência.

---

## 8. Ordem de execução

### 8.1 Tabela do portfólio

Legenda: P ≈ até 300 linhas de código, scripts e documentação normativa; M ≈ 300 a 700; G ≈ 700 a 1.500, dividido em PROMPTs irmãos.

| # | PLAN (repositório) | TL;DR | Depende de | Tamanho / PROMPTs |
|---|---|---|---|---|
| **Primeiro incremento (4 frentes, um PROMPT cada; este PLAN é o PLAN de cada uma, §3.3 item 4)** | | | | |
| 1 | `PROMPT_TPL_ACORDO_DE_ENTREGA` (tpl) | Acordo de entrega v1; `TEMPLATE_PLAN_COORDENACAO.md`; `Responsável` e `Coordenação` no cabeçalho do TEMPLATE_PLAN e a seção condicional `Contrato da frente`; linha 71 do PROMPT_GUIDE; PLAN_GUIDE apontando o acordo e o aprendizado genérico como proposta ao template; README com a receita de adoção e atualização de cópias e o formato do `ORIGEM.md`; skills `new-plan` e `new-prompt` alinhadas; ADR-0004 aceita, com Observação na ADR-0001; ADR-0006 arquivada como rejeitada, com o status `Rejeitada` no README de ADRs; CHANGELOG 1.9.0 | Nenhuma | M / 1 |
| 2 | `PROMPT_PF_REPOSITORIO_DE_PLANEJAMENTO` (pf, novo) | Cria `mav-portfolio`, restrito ao time interno: `README.md`, `AGENTS.md`, `CLAUDE.md`, `repos.json`, `docs/work`, `docs/analises`, `docs/decisoes`, acordo e lints de documentação copiados com `ORIGEM.md`, `gen-indice.js` com teste e `INDICE.md`; `CLAUDE.md` curto na pasta-mãe, fora de git | 1 | P–M / 1 |
| 3 | `PROMPT_CTXSHELL_ADOCAO_DO_ACORDO` (ctx-shell) | O shell se lê sozinho: `AGENTS.md`; acordo copiado do template; guias de processo copiados das cópias do CTX que o shell já segue, com a linha 71 do PROMPT_GUIDE corrigida; standards de UI e de teste e contrato de erro da API copiados do CTX com a origem; os 8 links vivos convertidos para essas cópias ou para `ctx:` em crase; `docs/debt` próprio (P11). PLANs e PROMPTs vivos intocados | 1 | M / 1 |
| 4 | `PROMPT_CTX_ADOCAO_DO_ACORDO` (ctx; Proposta) | Acordo copiado; `ORIGEM.md` registrando a origem das cópias atuais; linha 71 do PROMPT_GUIDE; `AGENTS.md` apontando o acordo. PROMPTs vivos terminam como estão | 1; **aceite** | P / 1 |
| **Sob gatilho** | | | | |
| 5 | `PLAN_PF_FRENTE_AZURE` (pf) | PR/FAQ da frente com a tabela de reuso entre BTP e Azure (§3.7) e as decisões de partida que valerem para mais de um repositório. Nenhum recurso criado | 2; Q6 respondida | P / 1 |
| 6 | `PLAN_CTX_IA_REUSO` (ctx; Proposta) | Golden path de IA no CTX (fichas, trava de prompts, avaliações) e extração do núcleo sem domínio nem provedor, com portas, para o primeiro consumidor Azure | 5, quando definir o consumidor; **aceite** | G / 2 |
| 7 | `PLAN_CTX_CONTRATO_API` (ctx; Proposta) | Detecção de quebra do contrato OData no CI do backend, contra o openapi versionado | Primeira quebra que chegue ao DEV sem aviso, ou terceiro no shell; **aceite** | P / 1 |

### 8.2 Por que esta decomposição

- #1: região `docs/process` e skills do template; risco de o acordo crescer (R4); M. Vem primeiro porque os outros copiam dele.
- #2: região nova; risco de o índice inventar estado (R11); P–M. Separado do #1 porque é outro repositório, com acesso restrito.
- #3: região documentos do shell; risco de deixar link para o backend (R2); M. É o primeiro repositório que um terceiro pode receber.
- #4: região `docs/process` e `AGENTS.md` do CTX; risco baixo; P. Separado do #3 porque o CTX exige aceite (P6).
- #5 a #7: cada um com gatilho próprio; nada se ganha antes dele.

**Decomposição rejeitada, um PLAN por requisito do operador:** doze PLANs com regiões sobrepostas, porque o acordo de entrega atende sozinho a seis requisitos. **Rejeitada também a adoção imediata em todos os repositórios:** crux e site trabalham numa frente só, e o acordo chega a eles quando atualizarem as suas cópias a partir do template.

### 8.3 Primeiro incremento: o que entrega e o que custa

**Entrega (#1 a #4):** RQ01, RQ02, RQ03, RQ04, RQ10 e RQ12 por inteiro; RQ05 e RQ11 para guias, templates de documento e skills; RQ07 para o shell, faltando só o que se faz ao contratar (P10). **Depende de gatilho:** RQ06, RQ08 e RQ09 (#5 e #6) e a detecção de quebra de contrato do RQ11 (#7).

**O que simplifica na rotina:** a mudança que toca backend e shell deixa de exigir PROMPT em dois repositórios; um terceiro recebe um repositório que se lê sozinho; ajustar um guia ou uma skill não depende de publicação central.

**Custo recorrente acrescentado:**
- Trabalho entre frentes: um PLAN de coordenação e um PLAN por frente, em vez de um PLAN que edita dois repositórios.
- Planejamento: rodar `gen-indice` quando quiser a visão do portfólio.
- Atualização de cópia: registrar a versão nova no `ORIGEM.md`.
- Repositório com terceiro: revisão do responsável em cada mudança de acordo.

Nada semanal e nenhuma rodada fixa de revisão. **Contexto do agente:** na execução, o repositório da frente; no planejamento, `mav-portfolio` e os repositórios que a análise pedir.

### 8.4 O que é do operador e não é ETAPA

Descritivo. Criar o repositório `mav-portfolio` no GitHub com acesso só ao time interno; versionar cada repositório e criar a tag de cada versão do template (P9); configurar CODEOWNERS e proteção de branch ao contratar, quando o plano da organização oferecer (P10).

### 8.5 Convivência com o trabalho vivo

PLANs e PROMPTs vivos terminam na regra em que nasceram, inclusive os que citam caminhos do outro repositório do CTX e o `PLAN_BACKEND_CREDIT_LINE_REGRA` do shell. A regra nova vale para o que nasce depois do #1.

---

## 9. Frontend — app UI5

Seção apagada: nenhum app é criado ou alterado. O shell muda só documentação (#3).

---

## 10. Capacidade de IA

Este PLAN não cria nem altera capacidade de IA. As seções do PLAN_GUIDE §4b entram no #6, sob gatilho.

---

## Anexo A — evidência

- [README dos anexos](../anexos/PLAN_PF_CAMADA_DE_TRABALHO/README.md): o que cada anexo contém e o que o produziu.
- [Anexo 5 — requisitos do operador e diagnóstico](../anexos/PLAN_PF_CAMADA_DE_TRABALHO/05-requisitos-do-operador-e-diagnostico.md): os requisitos RQ01 a RQ12, os riscos RS01 a RS11 e o DoD do operador, o diagnóstico que os avaliou e a decisão que orienta este PLAN.
- [Anexo 1 — levantamento e benchmark](../anexos/PLAN_PF_CAMADA_DE_TRABALHO/01-levantamento-e-benchmark.md): fatos medidos dos 12 diretórios da pasta-mãe e os seis benchmarks; continua válido como fato.
- [Anexo 4 — reprodução do gitlink](../anexos/PLAN_PF_CAMADA_DE_TRABALHO/04-reproducao-gitlink.txt): saída literal que sustenta a rejeição da pasta-mãe como repositório.
- Anexos 2, 3 e 6: painel de desenhos, revisões adversariais e texto integral da revisão anterior deste PLAN, substituída pelo desenho do anexo 5.
