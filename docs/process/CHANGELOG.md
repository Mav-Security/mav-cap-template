# CHANGELOG da metodologia

Registro versionado da evolução da metodologia PLAN/PROMPT/DT deste template; cada entrada espelha o valor do arquivo `TEMPLATE_VERSION` na raiz.

## Como registrar uma mudança

Mudança de metodologia (regra nova, formato alterado, correção de processo) entra aqui como nova entrada **no topo**, no formato `## X.Y.Z (AAAA-MM-DD)`, dizendo o que mudou e por quê. Na mesma mudança: o arquivo [`TEMPLATE_VERSION`](../../TEMPLATE_VERSION) é atualizado para o mesmo valor e os guias/templates afetados são atualizados junto — o CHANGELOG registra a evolução, não substitui os guias. Projetos absorvem mudanças comparando cada cópia registrada no seu `docs/process/ORIGEM.md` com a origem na versão registrada (receita no [README](../../README.md), "Como a metodologia evolui").

## 1.9.0 (2026-10-01)

**Acordo de entrega entre frentes: só o necessário para integrar e aceitar uma entrega é comum; o resto da metodologia é template adaptável, com a origem de cada cópia registrada** — decisão do operador em 2026-10-01, registrada na [ADR-0004](../architecture/adr/ADR-0004-metodologia-como-template-e-acordo-de-entrega.md).

- [ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) (novo): sede e responsável de cada artefato, roteamento do PLAN, cabeçalho `Responsável` e `Coordenação`, contrato da frente, PLAN de coordenação, referência a outro repositório, mudança de acordo e entrega a terceiro. Não se adapta localmente.
- [templates/TEMPLATE_PLAN_COORDENACAO.md](templates/TEMPLATE_PLAN_COORDENACAO.md) (novo): esqueleto do PLAN que coordena mais de uma frente.
- TEMPLATE_PLAN: `Responsável`, `Coordenação` e a seção condicional 11, *Contrato da frente*.
- PROMPT_GUIDE §3: caminho relativo à raiz do repositório do PROMPT; outro repositório só é lido. Sai a frase que admitia caminho absoluto entre repositórios.
- PLAN_GUIDE §1, §3.1, §5.3, §9 e §10 apontam o acordo.
- README, "Como a metodologia evolui": cópias registradas em `docs/process/ORIGEM.md` e atualização por comparação com a origem.
- ADR-0004 aceita, com Observação na ADR-0001; ADR-0006 arquivada como `Rejeitada`, estado novo do README de ADRs §4.
- Skills `new-plan` e `new-prompt` alinhadas ao acordo.
- Da revisão consolidada das quatro frentes, no mesmo dia:
  - README e DT_GUIDE §2: o template guarda o próprio trabalho e a própria dívida; o projeto instanciado ou que adota não os herda, e os registros entram vazios. A instanciação cria o `docs/process/ORIGEM.md`.
  - PLAN_GUIDE §4: um PLAN só cobre backend e frontend juntos quando os dois vivem no mesmo repositório; com o shell separado, são frentes coordenadas pelo acordo. §9 confere a seção 11.
  - Frente que recebe só o PROMPT, do acordo §4, percorre o fluxo inteiro: PLAN_GUIDE §1, PROMPT_GUIDE §7.2, TEMPLATE_PROMPT, `docs/work/README.md` e as skills `new-prompt` e `run-prompt`.
  - README de ADRs: onde a ADR `Rejeitada` pode ser citada e onde mora o motivo. AGENTS.md aponta o acordo.

**Como adotar:** copiar o acordo sem adaptar e registrar em `docs/process/ORIGEM.md` cada arquivo copiado do template, com a versão.

## 1.8.0 (2026-09-30)

**Golden path de capacidades de IA: tudo que chama modelo de linguagem nasce com ficha, classe de risco, suíte de avaliação e snapshot — e o DoD continua com três portas** — mecanismo ORIGINADO neste template, por decisão do operador em 2026-09-30. O que passou a valer:

- **[../standards/ai-capabilities.md](../standards/ai-capabilities.md)** (novo, **sede**): nove princípios; arquitetura de referência em seis camadas (canal, orquestração, porta de modelo, operações tipadas, conhecimento, governança); a **capacidade de IA** como unidade governada, com oito artefatos; classes de risco **R1–R3** e níveis de autonomia **A0–A3** com a matriz do que cada classe admite e o rigor mínimo por classe; sete portões com nome — adequação, desenho, construção, avaliação, liberação, operação, revisão periódica — mapeados ao ciclo PLAN → PROMPT → DT; governança que nasce ligada (identidade, dados, segurança, transparência, custo, conformidade); avaliação; snapshot, baixa explícita de prompt e liberação; operação e revisão periódica com dezessete classes de discrepância (`IA-1`…`IA-17`); chapéus e rituais para time de três; e o **§11**, a parte genérica que vale para o agente de desenvolvimento.
- **[../../AGENTS.md](../../AGENTS.md) invariante 9** — capacidade de IA nasce governada — e a linha nova na tabela de frentes de mudança.
- **[../ai/](../ai/README.md)** (pasta nova): o contrato das fichas, os estados (`Desenho` → `Construção` → `Sombra` → `Canário` → `Ativa`; `Desligada`), o que a guarda confere em cada degrau e os seis limites que ela declara, e o inventário **gerado**. Esqueleto em [templates/TEMPLATE_FICHA_IA.md](templates/TEMPLATE_FICHA_IA.md): dez seções, entre elas o modelo de ameaças em doze perguntas e a conformidade como linhas da ficha.
- **Guarda [scripts/check-ai-capacidades.js](../../scripts/check-ai-capacidades.js)** — `npm run lint:ai`, dentro de `npm run lint:docs`; `npm run gen:ai` regrava o inventário e registra prompt novo. Dois degraus de rigor pelo estado: **desenho completo** (cabeçalho, operações dentro da matriz classe × autonomia, as doze ameaças, modelo escolhido) em `Desenho` e `Construção`; **no ar**, tudo isso mais marcadores, contrato das operações, as duas suítes declarando classe e ID, modelo pinado, prompts, snapshot vigente coerente com prompts e modelo, avaliação com modelo real **do snapshot vigente** e aritmeticamente coerente, dados, operação, conformidade e ficha × código. Lê a ficha sem comentário HTML nem bloco de código, uma tabela por seção, com pipe escapado, BOM e CRLF. E a **trava de hash dos prompts**: publicado não muda, não some sem baixa explícita, não fica fora da trava; o diretório só contém prompts e a trava; `--gen` nunca altera hash existente e avisa quando recria a trava. Guard-do-guard em `test/lib/test-check-ai-capacidades.js`, que também prova que o template da ficha e a guarda concordam campo a campo.
- **Harness de avaliação [test/evals/support/eval-harness.js](../../test/evals/support/eval-harness.js)**, sobre o runner existente: casos em JSONL por origem (`golden`, `adversarial`, `producao`), graders por código com argumentos validados, adversarial bloqueante por padrão, caso restrito ao dublê por `modos`, **pisos de casos e de amostras aplicados a partir da classe da ficha** (reduzir exige exceção nomeada), prazo por chamada, exceção e saída ausente reprovando antes de qualquer grader, campo ausente reprovando os graders negativos, reprovação estrutural contada no fecho, e a linha de avaliação que a guarda exige na ficha. Duas suítes por capacidade — dublê (Porta 2) e modelo real opt-in, que sai `42` sem o ambiente (Porta 3). Esqueletos copiáveis ao lado; guard-do-guard em `test/lib/test-eval-harness.js`, com paridade entre a tabela de pisos do standard e a constante do harness.
- **[scripts/run-all-tests.js](../../scripts/run-all-tests.js)** ganhou `--only <trecho>` (`npm run test:evals`) e `TEST_SUITE_TIMEOUT_MS`, com o orçamento efetivo impresso no cabeçalho; filtro que não casa nenhuma suíte é falha. Guard-do-guard em `test/lib/test-runner-only.js`.
- **[PLAN_GUIDE §2, §3 e §4b](PLAN_GUIDE.md)** (mais linhas em §8, §9 e §10) + seção 10 do [TEMPLATE_PLAN](templates/TEMPLATE_PLAN.md): mudança em capacidade de IA nunca é trivial; cinco premissas de adequação, ficha, desenho pelas camadas, avaliação planejada, custo e liberação.
- **[PROMPT_GUIDE §5.6](PROMPT_GUIDE.md)** (mais linhas em §8, §9 e §11) + ETAPA 4 do [TEMPLATE_PROMPT](templates/TEMPLATE_PROMPT.md): a ETAPA de avaliação e snapshot, onde as suítes nascem. Prompt novo nasce na ETAPA de código que o consome, já registrado na trava; capacidade nova vai a `Construção` no primeiro item da primeira ETAPA de código; capacidade no ar não muda de estado nem de seções 4 e 5 até a avaliação fechar. Avaliação com modelo real é prova de máquina, do agente; leitura de transcrições é juízo do operador; estado e snapshot só avançam com a Porta 3 inteira; a régua não se ajusta para passar.
- **[../standards/testing.md](../standards/testing.md)** §1, §2, §3, §5b, §6 e §9: a camada de avaliação na pirâmide e como ela cumpre o contrato 0/42/FAIL.
- **[../standards/pitfalls.md](../standards/pitfalls.md)**: §8 nova, com dez armadilhas de modelo, prompt e avaliação, e §7.6 (revisão adversarial com agente que escreve) — todas generalizadas do projeto de origem. "Como registrar" e "Fontes normativas" passaram a §9 e §10.
- **Skills** novas [`/new-ai-capability`](../../.claude/skills/new-ai-capability/SKILL.md) (ficha com o PLAN; suítes na ETAPA de avaliação) e [`/run-evals`](../../.claude/skills/run-evals/SKILL.md); `/new-plan`, `/new-prompt`, `/run-prompt` e `/verify-docs` apontam para a sede. O subagente [revisor-adversarial](../../.claude/agents/revisor-adversarial.md) passa a ser declarado sem as ferramentas de edição de arquivo — o shell que lhe resta ainda escreve, por isso a prova continua sendo o hash antes e depois — e ganha a frente de capacidade de IA, mapeada às classes `IA-n`.
- **Ao redor:** [../../README.md](../../README.md), [../ONBOARDING.md](../ONBOARDING.md), [../architecture/OVERVIEW.md](../architecture/OVERVIEW.md), o [modelo de PR](../../.github/PULL_REQUEST_TEMPLATE.md) (bloco de capacidades de IA), o comentário do [CI](../../.github/workflows/ci.yml) e os scripts `lint:ai`, `gen:ai` e `test:evals` no `package.json`.

**Como foi revisado:** três revisões adversariais de leitura sobre a entrega — consistência documental e código na primeira rodada, e uma segunda rodada sobre as próprias correções —, com impressão digital da árvore conferida antes e depois (nenhum arquivo tocado pelos revisores). Dos 55 achados (39 na primeira rodada, 16 na segunda), os que valiam foram corrigidos com teste escrito **antes** da correção: a suíte nova rodou vermelha contra o código antigo e verde contra o novo. Entre eles: a ordem em que as suítes nascem era contraditória entre norma, skill e guia; a guarda não cobrava em `Desenho` o que o portão de desenho fecha; aposentar um prompt era impossível sem violar a regra da trava; um caso adversarial obrigatório só é reproduzível com dublê e faria a suíte de modelo real reprovar sempre; grader negativo aprovava sobre exceção, saída ausente e campo ausente; a guarda lia só a primeira tabela de cada seção e tratava comentário HTML como texto; marcador de template dentro de crase passava. Na segunda rodada: aposentar a capacidade contradizia a regra de que prompt citado por registro fica; capacidade no ar passava por `Construção` e quebrava a coerência do snapshot vigente; a skill de verificação respondia a trava apagada recriando-a — agora a guarda distingue trava ausente de prompt fora da trava, e a skill nunca roda `gen:ai` sobre trava ausente ou ilegível; a exceção de piso aceitava qualquer texto de dez caracteres — agora tem de nomear o `PLAN_…`; e uma suíte cujos casos estão todos restritos a outro modo aprovava com zero casos rodados.

**Por que virou norma:** no projeto de origem a camada de IA foi construída descobrindo. As decisões de arquitetura chegaram a ADRs — porta única de inferência, contexto montado por código, modelo que propõe e perímetro que decide, fronteira de ação —, mas a disciplina ao redor ficou no produto ou não existiu: nenhum conjunto de casos nem script de avaliação (a única medição por amostragem virou prosa dentro de um PROMPT); modelo sem versão fixada; prompts publicados editados no lugar, com cache cuja chave leva a versão e não o texto; chamada que falha sem registro de geração; entidades de conversa sem anotação de dado pessoal. E nada disso existia neste template para o projeto seguinte não redescobrir.

**Decisões do operador que delimitam a entrega:** (1) o padrão cobre também o agente de desenvolvimento, só na parte genérica que serve a qualquer projeto; (2) é camada deste template — um template de outra plataforma deriva daqui; (3) avaliação caseira sobre o runner existente, sem ferramenta externa; (4) classes R1–R3; (5) a aplicação ao projeto de origem espera revisão do operador — nada foi alterado lá; (6) conformidade é mapeamento na ficha, sem processo paralelo.

**Prova:** mutação em **cópia isolada** da árvore, com hash dos arquivos vivos conferido antes e depois — 66 mutações no harness e 95 na guarda, nenhuma sobrevivente.

**O que o template não traz, de propósito:** nenhuma capacidade de IA, nenhum cliente de modelo e nenhum prompt. E os seis limites que a guarda declara em [../ai/README.md](../ai/README.md) §4 — entre eles o teste que compara as chaves do registry com as operações das fichas, e a prova em runtime da anotação de dado pessoal, que só existem com código.

**Pendências de retropropagação que continuam:** `1.6.0`, `1.6.1` e `1.6.3` (PLAN de revisão, README do anexo, finding crítico). Como o guia de revisão periódica ainda não está neste template, as classes de discrepância de IA nasceram no standard (§9.4) e no roteiro do revisor adversarial; entram no catálogo do guia de revisão quando ele for retropropagado.

## 1.7.0 (2026-09-23)

**Uma porta de runtime para todo repositório do produto: build, deploy e navegador são do agente; juízo é do operador, item a item; git fica fora do DoD** — regra ORIGINADA no `mav-context-engine` (decisão do operador em 2026-09-23, medida antes de ser escrita) e retropropagada na mesma data, junto da `1.6.4`:

- [PROMPT_GUIDE §5.4](PROMPT_GUIDE.md) é a **única sede** de quem executa a porta de runtime: build, deploy e a sonda em navegador são do agente, em ciclo build → prova → ajuste até a ETAPA fechar, com a última volta contra o artefato deployado. A tabela de degraus ganha o quarto, **navegador** (renderização e comportamento; o que ele não fecha é **juízo**). Toda ETAPA de runtime traz dois blocos — *Prova de máquina* e *Juízo do operador* —, e a `DT-VALIDATION-RUNTIME-PENDING` só carrega itens do segundo. Cláusula de transição, com gatilho: até `tools/navegador/` existir no shell, os itens de comportamento entram na dívida marcados `aguarda degrau 4`. Um projeto com repositório de shell separado **não** escreve regra própria de quem executa: o guia do shell aponta para esta sede e guarda só as armadilhas específicas dele.
- [PROMPT_GUIDE §7 e §10.4](PROMPT_GUIDE.md) e [DT_GUIDE §6.5](DT_GUIDE.md): **git não é porta, não é dívida, não é pendência** — o arquivamento não espera commit. A dívida de runtime só nasce de item de juízo ou de ambiente genuinamente indisponível, e o ID leva o **sufixo do PROMPT** (`DT-VALIDATION-RUNTIME-PENDING-<SUFIXO>-<NN>`): no projeto de origem a série reciclou `-01` três vezes e `-03` duas mesmo com a regra do "próximo número livre" escrita.
- [templates/TEMPLATE_PROMPT.md](templates/TEMPLATE_PROMPT.md): o bullet 7 do protocolo e o bloco `Runtime` com as duas listas. No projeto de origem a guarda `scripts/check-prompt-validacoes.js` ganhou a regra **(e)**, que reprova bloco de juízo sem bloco de máquina — projeto que instanciar a guarda a leva junto.
- Skills [`/run-prompt`](../../.claude/skills/run-prompt/SKILL.md) (FASE 3, itens 6 e 7; FASE 4, item 3) e [`/sessao-dev`](../../.claude/skills/sessao-dev/SKILL.md): apontam para a sede em vez de repetir a regra.
- [../standards/ui5-frontend.md §8](../standards/ui5-frontend.md): a regra-mãe do `dist/` diz quem builda e deploya.

**Por que virou norma — a medição no projeto de origem:** uma decisão de 2026-09-08, sem razão registrada, tinha tirado build e deploy do shell do agente; desde ela, dos 7 fechamentos de porta de runtime do shell, 2 tiveram ressalva escrita de evidência não colada e 1 nunca foi confirmado. Antes do corte, o ciclo já existia e já era do agente — em 2026-08-19, *"Chromium headless (Playwright) com sessão real de usuário … em 3 rodadas de correção + build + deploy … 3 defeitos Altos que nenhum teste em node pegaria"*. A decisão tinha juntado numa frase só build/deploy (parte da entrega) e git (gestão do repositório, do operador); esta entrada as desamarra.

**Pendências de retropropagação que continuam:** `1.6.0`, `1.6.1` e `1.6.3` (PLAN de revisão, README do anexo, finding crítico) seguem originadas no projeto e não retropropagadas — nomeadas em `TEMPLATE_VERSION`.

## 1.6.4 (2026-09-23 — retropropagada; originada no `mav-context-engine` em 2026-09-18)

**Sessão autenticada no DEV como degrau mais alto da porta de runtime** — pedido do operador, depois de a prática achar três defeitos que a suíte não via, um deles reproduzido no artefato deployado:

- [PROMPT_GUIDE §5.4](PROMPT_GUIDE.md) passa a exigir, **sem perguntar**, que havendo credencial de usuário temporário de DEV na conversa o executor abra a sessão e exercite o artefato deployado. A seção nomeia os degraus, o que a sessão tem de provar, o que ela **não** fecha (renderização) e a higiene da credencial. *(Retropropagada já na forma da `1.7.0`, com o quarto degrau.)*
- Skill nova [`/sessao-dev`](../../.claude/skills/sessao-dev/SKILL.md) carrega a receita executável — rotas, *password grant* no subdomínio do assinante, o fluxo de navegador até o cookie do approuter, a bateria e o cruzamento em cinco lentes. Ela referencia a norma em vez de repeti-la. Os nomes de app são placeholders (`<produto>-srv`, `<produto>-shell`).
- A skill [`/run-prompt`](../../.claude/skills/run-prompt/SKILL.md) ganha o passo correspondente na FASE 3.

**Por que virou norma:** a mesma entrega tinha passado por suíte verde, sonda no contêiner e roteiro conferido, e ainda assim três defeitos sobreviveram — o mais grave travava os campos de conteúdo da segunda regra aberta em diante. Nenhum caso encadeava os verbos na ordem em que o usuário os usa. Sessão autenticada e comparação do artefato servido contra a fonte é o que os achou.

## 1.5.1 (2026-09-12)

**Nada sem consumidor entra ativo — e o marcador morre com a frente** — regra ORIGINADA no `mav-context-engine` (invariante 11 lá, vigente desde 2026-08-07) e retropropagada a este template com a correção de 2026-09-12: medida no produto, a regra parava o código antecipado mas não o código morto real — sobre-exportação, coluna com escritor e sem leitor, marcador que sobrevive à própria frente. O que passou a valer:

- **[../../AGENTS.md](../../AGENTS.md) invariante 8** e **[../standards/cap-backend.md §4 regra 6](../standards/cap-backend.md)** (sede): campo, função, action, handler, parâmetro ou env var sem consumidor nesta entrega entra comentado com `PENDENTE-CONSUMIDOR(<frente>)`; consumidor de coluna é **leitor**, não escritor; o marcador é consumido ou removido antes de o par da frente ir para `done/`, nunca herdado.
- **[PLAN_GUIDE §3.4](PLAN_GUIDE.md)** — terceira marca de recurso citado, com a mesma palavra do código.
- **[PROMPT_GUIDE §6.10](PROMPT_GUIDE.md)** e **[templates/TEMPLATE_PROMPT.md](templates/TEMPLATE_PROMPT.md) N+1.0** — tratamento na execução e inventário com decisão na última ETAPA de todo PROMPT.

## 1.5.0 (2026-08-26)

**Leitura por tarefa e invariante como ponteiro** — mecanismo originado no `mav-context-engine` e
retropropagado a este template na mesma data. O que passou a valer:

1. [docs/ONBOARDING.md](../ONBOARDING.md): armadilhas se listam por `grep -n "^### "` em
   `pitfalls.md`; o arquivo inteiro é leitura de referência, não de rotina. Contexto de produto se lê
   **conforme a tarefa** — o projeto instanciado declara no seu ONBOARDING o que cada tipo de tarefa lê.
2. [AGENTS.md](../../AGENTS.md): cada invariante é a regra em uma linha + link para a **sede** do texto
   integral; a numeração é estável porque outros documentos a citam por número. A sede manda; o AGENTS
   não a repete.
3. `docs/standards/cap-backend.md` §1 ganhou o item 8 — escrita é CRUD guardado; action só com
   semântica própria.
4. **"Uma regra tem UMA sede" virou gate executável**: [scripts/lint-regra-uma-sede.js](../../scripts/lint-regra-uma-sede.js)
   (tag `[lint:regra-uma-sede]`, dentro de `npm run lint:docs`) acusa regra com lead em negrito copiada ou
   quase-copiada (Jaccard ≥ 0,75) entre dois documentos normativos vivos **sem que um referencie o outro**
   — link, nome-base do documento ou `invariante N`. Referenciar isenta, porque é o que a regra pede.
   Fora do corpus: `work/`, `done/`, `archived/`, templates, CHANGELOG, INDEX. Guard-do-guard em
   `test/lib/test-lint-regra-uma-sede.js` (positivos, negativos e o corpus real). O lint não julga
   paráfrase — isso continua sendo o `grep` de revisão.

Motivação: contexto gasto em leitura que a tarefa não usa é contexto que falta para o código. A regra
geral: **uma regra tem uma sede** — e princípio genérico de engenharia mora em `standards/`, nunca em ADR.

## 1.4.0 (2026-08-21)

**ADR é princípio puro — regra endurecida para o documento INTEIRO e tornada executável** (diretriz do operador, após reincidência do defeito em ADRs novas de projeto instanciado: *"ADR é princípio de arquitetura e não deve conter menção ou justificativa atrelada a evento temporal ou estado atual do projeto […] todo resto é PLAN"*; a versão anterior da regra protegia só a seção Decisão e ainda permitia fatos datados no Contexto):

1. [AGENTS.md](../../AGENTS.md) **invariante 7b reescrita**: nenhuma seção da ADR (Contexto incluso) menciona evento temporal, estado do projeto, medição datada, infraestrutura viva, arquivo:linha ou artefato de processo; o Contexto descreve as forças como princípios; tudo que é foto do momento vive no PLAN que materializa a ADR. Permitido: referenciar outra ADR e a data da linha Status. Teste: o documento continua verdadeiro em 5 anos sem editar uma linha.
2. [scripts/lint-adr-principle.js](../../scripts/lint-adr-principle.js) **(novo)** — a regra vira gate: dentro de `npm run lint:docs`, reprova ADR nova com data de calendário, âncora `arquivo:linha`, artefato de processo (`PLAN_`/`PROMPT_`/`DT-`/`TC-`/`docs/work/`/levantamento), linguagem temporal/medição ("hoje", "atualmente", "estado atual", "passa a ser", "antes … agora", família de medição, corpus) ou nome de ambiente (DEV/PRD/HML), fora das seções exemptas `## Status` e `## Observações`. Allowlist **congelada** nos números pré-norma (aqui ≤ 0003) — nunca cresce; em falso positivo o remédio é mover o texto para o PLAN, nunca afrouxar o detector. Prosa não segurou a reincidência; gate executável segura (mesma lição do `[lint:adr-archived]` da 1.3.0).
3. [templates… TEMPLATE_ADR.md](../architecture/adr/TEMPLATE_ADR.md): a instrução do Contexto pedia literalmente "Estado atual, restrições (custo, prazo, plataforma…)" — era a raiz da reincidência; agora pede as forças como princípios e proíbe estado/medição/âncora.
4. [adr/README.md §6](../architecture/adr/README.md): item do checklist reescrito no escopo novo (documento inteiro) + ponteiro para o lint.
5. Skill `/new-adr`: validação explícita `node scripts/lint-adr-principle.js` → exit 0 antes de entregar.

Motivação: a regra em prosa (1.x) não impediu ADRs novas de nascerem ancoradas em "processos vivos", virando "o sumário de um PLAN" — com o gate, a violação derruba o build nomeando arquivo:linha, detector e trecho, e o fluxo das skills (`/new-adr`, `/new-plan`, `/run-prompt`) já a executa por dentro do `lint:docs`.

Na mesma versão, três complementos fecham o ciclo:

6. **Normalização editorial retroativa** — os ADRs existentes foram reescritos para a forma nova (autorização explícita do operador), e a §4 do [adr/README.md](../architecture/adr/README.md) ganhou o bloco **"Normalização editorial (forma, nunca conteúdo)"**: reescrever o corpo de um ADR aceito para conformá-lo a uma norma de FORMA é permitido sob três condições cumulativas (autorização do operador; nenhuma definição funcional muda; registro datado no Status). Sem esse bloco, a regra "corpo inalterável" e a rodada de normalização se contradiziam.
7. **Exceção única no lint: ADR cujo objeto é a própria metodologia** — o ADR-0001 define PLAN/PROMPT/DT, e nele `docs/work/`, `PLAN_<X>` e o prefixo `DT-VALIDATION-RUNTIME-PENDING-<NN>` são o vocabulário que a decisão cria, não ancoragem em processo alheio. O lint isenta **só esses arquivos** e **só o detector `artefato-de-processo`**; data, âncora de código, linguagem temporal e ambiente continuam valendo neles.
8. **Allowlist zerada** — com todos os ADRs normalizados, `GRANDFATHER_MAX` cai para `0`: não há mais ADR isento por antiguidade, e a checagem cobre o registro inteiro.

## 1.3.0 (2026-08-10)

**ADR substituída sai do diretório ativo (`archived/`), com lint como call site** — a §4 dizia como marcar o Status mas deixava o arquivo morto convivendo com os vivos, obrigando cada leitor (humano ou IA) a conferir o Status de todo arquivo de `adr/` antes de confiar nele. Mecanismo originado no primeiro produto instanciado e propagado de volta ao template:

1. [adr/README.md §4](../architecture/adr/README.md): tabela de estados ganhou a coluna **"Onde vive o arquivo"**; arquivamento definido como **os quatro atos de um só passo** — Status com link para o sucessor → `mkdir -p … && mv` para `archived/` (com o ajuste de um nível nos links internos do arquivo movido) → linha migra para a tabela **Arquivadas** da §5 → **relink** dos documentos ativos (só o Contexto do sucessor, a tabela Arquivadas e os pares em `docs/work/done/` continuam apontando para o arquivado). §3 item 3: a varredura de numeração passa a incluir `archived/` (número de ADR arquivada continua ocupado para sempre). §5 ganhou a subseção **Arquivadas**, vazia — o diretório nasce no primeiro arquivamento. Três anti-padrões novos.
2. [scripts/lint-doc-links.js](../../scripts/lint-doc-links.js): segunda checagem **`[lint:adr-archived]`** — ADR-NNNN no diretório ativo cuja seção `## Status` diga `Substituída por` **derruba o build**, com arquivo:linha e o ponteiro para os 4 passos. O eixo "link resolve" não enxergava ADR morta (link para arquivo mal-arquivado resolve normalmente), então a política ficava sem call site executável. README/TEMPLATE e `archived/` estão fora da varredura por construção.
3. [AGENTS.md](../../AGENTS.md): **invariante 7** nova, com o corolário da 1.2.0 (corpo inalterável, adendos em `## Observações`).
4. Skill `/new-adr`: bifurcação "adendo × mudança de decisão" agora leva aos 4 atos completos no ramo da substituição; o comando de numeração do passo 1 passou a varrer `archived/`.

Motivação: sem o lint, o passo do `mv` dependia de disciplina — e a primeira substituição real de ADR num projeto instanciado recriaria em silêncio o estado que a regra existe para evitar.

## 1.2.0 (2026-08-10)

**ADR aceito: corpo inalterável + seção Observações apendável** — a regra "imutável sem exceção" obrigava a espalhar por outros documentos o efeito de decisões posteriores sobre ADRs aceitos (diretriz do operador: *"essa regra de nunca modificar ADR está prejudicando o projeto"*, dada na revisão de escopo do MAV Context Engine em que o ADR-0029 de lá restringiu a leitura de três ADRs aceitos):

1. [adr/README.md §4](../architecture/adr/README.md): o **corpo** (Contexto, Decisão, Alternativas, Consequências) segue inalterável após o aceite, mas o ADR pode ganhar uma seção final **`## Observações`** (criada no primeiro adendo), com entradas **aditivas e datadas** (`- **AAAA-MM-DD** — texto`) para três usos: adendo de regra (ADR posterior restringe/afeta a leitura — com link para quem manda), correção factual descoberta depois, esclarecimento de leitura. **Limite: observação nunca muda a Decisão** — mudança de decisão continua exigindo ADR novo + Status `Substituída`. Anti-padrões atualizados em coerência.
2. [templates… TEMPLATE_ADR.md](../architecture/adr/TEMPLATE_ADR.md): instrução da seção Status atualizada (o esqueleto continua nascendo **sem** a seção Observações).
3. Skill `/new-adr` (`.claude/skills/new-adr/`): o fluxo "atualizar um ADR aceito" agora bifurca — adendo/esclarecimento/correção → apendar em Observações, sem ADR novo; mudança de decisão → ADR novo + substituição.

Motivação: adendos legítimos (ex.: "a fonte X citada aqui saiu do portfólio por decisão do ADR-NNNN") ficavam sem lugar dentro do próprio ADR e viravam conhecimento espalhado ou frase defasada no documento vigente.

## 1.1.0 (2026-08-08)

**Protocolo de execução para PROMPTs** — a metodologia passa a disciplinar também o comportamento do agente EXECUTOR, não só a redação:

1. [PROMPT_GUIDE.md](PROMPT_GUIDE.md) ganhou o **§10 — Protocolo de execução** (Fontes normativas renumeradas para §11): execução em sequência como regra-mestra; 3 regras de qualidade (Read-antes-de-Edit no mesmo turno, validação por etapa com linha de progresso verbatim, TodoWrite de todas as ETAPAs); lista FECHADA de "PARE E PERGUNTE" consolidando as paradas antes espalhadas (ETAPA 0 divergente §5.3, finding crítico DT_GUIDE §1, MEIO-TERMO §5.5, fronteira PLAN_GUIDE §4.1, premissa caída ONBOARDING §3) mais os gatilhos de âncora morta, contrato divergente, ambiguidade sem caminho conservador e invenção; lista "NÃO PARE PARA" (etapa verde não pede confirmação); contrato do RELATÓRIO FINAL alinhado ao DoD de 3 portas — pendência de runtime só como `DT-VALIDATION-RUNTIME-PENDING-<NN>` completa, nunca "smoke pendente — checks listados" (§5.4).
2. [templates/TEMPLATE_PROMPT.md](templates/TEMPLATE_PROMPT.md) carrega o bloco `## Protocolo de execução` — todo PROMPT novo nasce com o contrato inline; checklist do §9 e anti-padrões do §8 amarrados ao §10.
3. Skill nova `/run-prompt` (`.claude/skills/run-prompt/`) executa PROMPTs sob o protocolo (com handoff para `/close-dt`); `/new-prompt` valida a presença do bloco; `AGENTS.md` aponta o §10.

Motivação: execuções paravam entre etapas verdes para pedir confirmação (fricção sem ganho de segurança) e relatórios registravam pendência de runtime na fórmula vaga que o §5.4 já rejeitava.

## 1.0.0 (2026-08-04)

Primeira versão do template. Conteúdo destilado dos repositórios do produto MAV Sentinel (backend CAP e shells UI5, 2025–2026): as variantes backend e frontend da metodologia foram unificadas, tudo que era específico do domínio de origem foi removido e os defeitos estruturais observados na prática foram corrigidos deliberadamente:

1. Guias normativos vivem em `docs/process/` e `docs/standards/` — nunca em pasta `archive/` (norma viva não sinaliza obsolescência).
2. Todo formato normatizado tem template copiável ao lado, em [templates/](templates/TEMPLATE_PLAN.md) — na origem os formatos eram descritos apenas em prosa.
3. ADRs existem desde o dia zero ([../architecture/adr/README.md](../architecture/adr/README.md)); decisão arquitetural não fica enterrada dentro de PLAN.
4. **Remover, não tachar** é a regra única para dívida técnica resolvida — a contradição entre os guias de origem foi resolvida a favor de remover ([DT_GUIDE.md](DT_GUIDE.md)).
5. `docs/INDEX.md` é GERADO por `scripts/gen-index.js` — não existe índice manual defasado.
6. Metodologia única backend+frontend — fim das duas variantes divergentes ([PLAN_GUIDE.md](PLAN_GUIDE.md) e [PROMPT_GUIDE.md](PROMPT_GUIDE.md) unificados, com seções condicionais por camada).
7. CI existe desde o dia zero e roda os lints de invariante: links relativos, INDEX em dia, suíte de testes e compilação CDS.
8. Instrução de agente vive em UM lugar (`AGENTS.md` + `.claude/`), sem duplicatas em outros diretórios de instruções.
9. Conhecimento de execução é versionado no repositório em [../standards/pitfalls.md](../standards/pitfalls.md) — nunca em memória local de agente.
10. Scripts de automação em Node.js puro (não bash), portáveis Windows/Linux, com contrato de saída de suítes `0`/`42`/FAIL.

Contexto histórico completo e alternativas rejeitadas: [ADR-0001 — Metodologia PLAN/PROMPT/DT](../architecture/adr/ADR-0001-metodologia-plan-prompt-dt.md).
