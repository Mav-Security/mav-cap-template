# Guia de Criação de PROMPT

Guia unificado backend+frontend para redigir PROMPTs — o roteiro de execução derivado de um PLAN aprovado, validado em camadas estática e runtime.

---

## 1. O que é um PROMPT

PROMPT = roteiro de **execução** derivado de um PLAN. Autônomo — invariantes, referências e restrições já incorporados.

**PLAN → PROMPT:** PLAN = decisão (o quê / por quê). PROMPT = execução (como). O PROMPT **executa, não re-decide** — decisões do PLAN são fonte da verdade e não se reabrem durante a execução. Findings da execução voltam ao PLAN/registro de dívidas ao final.

### 1.1 Princípios

1. **Autossuficiente** — contém tudo que o executor precisa. Referencia o PLAN e docs de API, mas nenhuma instrução depende de "entender o contexto": cada instrução é explícita. O modelo que executa pode ser menos capaz que o que redigiu o PLAN.
2. **Imperativo** — cada item é instrução direta: "Crie", "Verifique", "Corrija", "Adicione". Nunca "Considere" ou "Avalie".
3. **Sem redundância com o PLAN** — não repete análises, decisões nem justificativas; transforma decisões em instruções.
4. **Verificável** — cada item pode ser marcado "feito" ou "não feito". Sem itens vagos.
5. **Ordenado** — itens seguem a ordem de execução; dependências explícitas.
6. **Defensivo** — armadilhas conhecidas (nomes de campos, convenções, erros comuns) viram instruções explícitas do tipo "NÃO faça X". Cada "NÃO faça X" deve ter sido motivado por um erro real ou potencial identificado no PLAN.

---

## 2. Dois formatos

| Formato | Uso | Quando |
|---|---|---|
| **A — Texto corrido** | Criação do zero, escopo coeso (1 app, 1 serviço, 1 módulo) | Não há arquivos pré-existentes; escopo cabe em até 2-3 camadas; executor precisa de liberdade de composição |
| **B — Etapas estruturadas** | Correção / adequação / verificação **OU** criação ampla multi-componente | Arquivos existem (correção) **OU** a entrega cria 2+ apps/serviços ou mexe em 3+ camadas distintas (ex.: schema + serviço CDS + handler + app UI5 + approuter + mta.yaml) |

Escolher **1 formato por PROMPT** — nunca misturar os dois no mesmo arquivo. O template copiável do Formato B está em [templates/TEMPLATE_PROMPT.md](templates/TEMPLATE_PROMPT.md) (com nota sobre quando usar o Formato A).

### 2.1 Quando escalar de A para B

Mesmo em criação do zero, escalar para o Formato B quando ao menos 2 dos critérios se aplicam:

- **Multi-componente:** cria 2+ apps frontend ou 2+ serviços backend independentes.
- **Multi-camada:** mexe em 3+ camadas distintas.
- **Dependência externa não validada:** existe recurso (endpoint, tabela, env var) cuja existência precisa ser confirmada antes da implementação — vira ETAPA 0 (§5.3).
- **Risco de erro estrutural replicado:** decisão de design (FK composta, formato de payload) impacta múltiplos artefatos simultaneamente — falha numa etapa precoce contamina as demais.

**Por quê:** etapas entregáveis isoladamente reduzem o raio de dano de erros. Cada etapa tem critério de aceitação grepeável + entrada própria em `FINDINGS E DÍVIDA TÉCNICA`, capturando decisões e imprevistos sem perder o fio condutor.

### 2.2 Anti-padrão de fragmentação

Dividir uma entrega em N arquivos PROMPT (PROMPT_07A, PROMPT_07B, ...) quando as fases compartilham contexto invariante (mesmo PLAN, mesmo bloco IMPORTANTE) é anti-pattern: cada arquivo duplica cabeçalho, invariantes e referências, que divergem ao longo do tempo. Preferir **1 arquivo com N etapas**.

### 2.3 Quando NÃO criar PROMPT-filho

Antes de criar filho/sucessor para resolver dívida residual ou continuar entrega parcial:

1. Pai concluído e arquivado em `docs/work/done/`? Filho OK como arquivo independente.
2. Pai ainda em execução ou parcialmente executado (em `docs/work/`)? **Anexar nova ETAPA ao pai** — pai parcial herda premissas instáveis.
3. Exceção: domínio disjunto (backend vs frontend) com PLAN-pai compartilhado.

---

## 3. Cabeçalho (ambos os formatos)

```markdown
# PROMPT — <Título>

**Ref:** PLAN de origem + docs de arquitetura/API relevantes (fonte da verdade das decisões).
**Pré-requisito:** PROMPTs anteriores integrados, ou "Nenhum".
**Resultado:** estado final esperado em 1-3 frases verificáveis.
```

Regras do cabeçalho:

- **Referências dizem o que copiar/seguir**, nunca citam sem propósito: `` `app_x` — mesma stack; copiar scaffolding ``, `` `docs/api/<contrato>.md` — contrato das actions ``.
- Caminhos relativos à raiz do repositório onde o PROMPT vive, que é o cwd de toda ETAPA, inclusive quando a sessão abre numa pasta acima dele — o executor não conhece a estrutura do projeto. Outro repositório nunca é editado: quando precisa ser lido, é citado por `<id>:caminho`, e a mudança que ele exigir vira entrega coordenada ([ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §5).
- Frente de uma coordenação que recebe só o PROMPT: a **Ref** cita o PLAN de coordenação por `<id>:caminho` com a versão ([ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §4).
- **Resultado** descreve comportamento observável, não atividade ("campo X passa a retornar Y", não "implementar campo X").

---

## 4. Formato A — Texto corrido

Esqueleto (derivado do cânon de frontend, válido também para módulo backend coeso):

```markdown
# PROMPT — <Título>

[Ref, Pré-requisito, Resultado]

[Parágrafo de contexto: o que é, para que serve, qual componente-modelo seguir e por quê.]

Use como referências principais:
- `<app/módulo de referência>` — <o que copiar/seguir>
- `<contrato de API>`
- `<PLAN de origem>`

Arquivos principais envolvidos:
- `caminho/do/arquivo`

IMPORTANTE:
- <invariante 1>   ← só restrições que, se violadas, quebram silenciosamente
- <invariante 2>

Implemente os itens abaixo:

1- <GRUPO EM MAIÚSCULAS>     ← cada item = grupo coeso (scaffolding, manifest, controller...)
- <instrução — o que implementar, não como>

2- <PRÓXIMO GRUPO>

N- VERIFICAÇÃO FINAL
- <greps/inspeções/comportamentos a confirmar>
- build sem erros / `npx tsc --noEmit` com 0 erros / `cds compile` sem erros

N+1- RELATÓRIO FINAL
- arquivos criados / alterados
- como ficou o fluxo principal e o tratamento de erro
- limitações remanescentes
- findings e dívida técnica
```

**Regras:**

- `IMPORTANTE` = **só** invariantes não-óbvios (campo calculado pelo backend, chave composta, nome com restrição, status específico, desvio do padrão REST). Nada que o executor derivaria lendo o código.
- Cada item numerado = grupo coeso; não misturar camadas.
- Itens descrevem **o quê**, não como. Snippets apenas quando o formato é obrigatório (payload de action, filtro OData, expression binding crítico).
- Citar padrões existentes por nome ("mesmo padrão de `<arquivo>`").
- Lógica consumida por 2+ serviços: instruir a criação do módulo compartilhado **desde o início**, não duplicar para extrair depois.
- Sempre terminar com VERIFICAÇÃO FINAL + RELATÓRIO FINAL.

### 4.1 Tipos de item (referência para apps UI5)

| Tipo | Quando usar |
|---|---|
| SCAFFOLDING | Estrutura de arquivos, package.json, configs — copiar de app-base e substituir referências |
| BOOTSTRAP | index.html, Component — resourceroots, libs, idioma |
| MANIFEST E ROUTING | manifest.json, xs-app.json — datasources, rotas, semantic object |
| CONTROLLER | Lógica de negócio — fluxo, fetch/OData, actions, formatação |
| VIEW | XML views e fragments — layout, bindings, visibilidade |
| i18n | Chaves completas, todos os idiomas suportados, com paridade |
| INTEGRAÇÃO | mta.yaml, approuter, launchpad/tile |
| VERIFICAÇÃO | Build, tsc, lint — comandos e resultado esperado |
| CORREÇÃO | Fix de bug — descrever **problema, causa, solução** |

### 4.2 Nível de detalhe por complexidade

O detalhe do PROMPT é proporcional à complexidade e ao risco de erro:

- **Alto detalhe (snippet + valores exatos):** payloads de actions OData (campos obrigatórios, tipos, defaults), expression bindings complexos, tratamento de erro HTTP com mensagens i18n, convenções de nomenclatura que divergem do padrão, chaves i18n completas em todos os idiomas.
- **Médio detalhe (comportamento descrito, sem snippet):** lógica de fluxo, filtros e tipos de controle, formatação de colunas, visibilidade condicional por role.
- **Baixo detalhe (referenciar padrão existente):** estrutura de scaffolding ("copiar de app X"), fragments compartilhados, build e deploy ("seguir padrão do mta.yaml").

> **Nota — PROMPT copiável:** quando o PROMPT for alimentado diretamente a um modelo de IA (fluxo típico dos apps frontend), embrulhar todo o conteúdo em um bloco ` ```text ` dentro do `.md`, para que a formatação markdown não interfira na cópia.

---

## 5. Formato B — Etapas estruturadas

Esqueleto completo e copiável em [templates/TEMPLATE_PROMPT.md](templates/TEMPLATE_PROMPT.md). Estrutura: cabeçalho → **Diretivas de Implementação** → **Protocolo de execução** (§10) → **Contexto** → **ETAPA 0 bloqueadora** → ETAPAs 1..N (cada uma com Validação Estática + Runtime) → **Resumo de Etapas** → **FINDINGS E DÍVIDA TÉCNICA** → última etapa de sincronização de registries + arquivamento (§7) → seção opcional **ATALHO DE VALIDAÇÃO PROFUNDA**, mantida só em entrega crítica (§5.5).

### 5.1 As 7 Diretivas fixas

Todo PROMPT Formato B abre com estas 7 diretivas (adicionar específicas do escopo depois delas, se houver):

1. **Consistência de padrão** — replicar funções/padrões existentes; apontar a referência estrutural por `arquivo:linha`.
2. **Zero breaking changes** — env vars, APIs e comportamento atual preservados como fallback; kill-switch quando aplicável.
3. **Leitura antes de escrita** — ler o código existente antes de alterar. Verificar, não assumir.
4. **Validação de premissas externas** — toda entidade CDS, tabela de banco, módulo `require()`ado, env var ou recurso externo citado precisa ter a existência verificada (`grep`, `ls`, `cat schema.cds`) **antes** da primeira linha de código. Referência inexistente ou especulativa → a ETAPA 0 vira INVESTIGAÇÃO/DECISÃO, não implementação (§5.3).
5. **Findings** — registrar divergências e dívidas ao final de cada etapa na tabela `FINDINGS E DÍVIDA TÉCNICA`.
6. **Premissas de framework** — API do CAP/OData/UI5 prescrita pelo PLAN ou por intuição exige smoke descartável ou link de evidência antes de entrar em caminho de produção (§6.4).
7. **Contrato de retorno de lib externa** — quando o código a escrever (ou o padrão a copiar) depende da **forma de retorno** de uma lib externa (`db.run` rowCount/changes, shape de response de fetch/axios, wrapper de ORM), ler o source da lib pelo menos uma vez antes de usar `r?.X` como guarda de fluxo. Colar trecho (≤5 linhas) no PROMPT como evidência. Padrão consistente no codebase **não substitui** essa verificação — bugs sistêmicos são propagados por copy-paste convencido (§6.5).

### 5.2 Regras estruturais das ETAPAs

- Uma etapa = 1 escopo coeso. Não misturar backend+frontend, nem docs+código funcional.
- Etapas entregáveis isoladamente — a falha de uma não bloqueia as seguintes.
- Snippets completos para funções novas; **antes/depois** para alterações.
- `FINDINGS E DÍVIDA TÉCNICA` é preenchida **durante** a execução, não ao final de tudo.
- **Operações git (commit/branch/push/PR/merge) NUNCA são etapa do PROMPT** — são exclusivas do operador humano. A última etapa termina em sincronização de dívidas + checklist verde (§7); o ato de commitar/mergear é externo ao documento.

### 5.3 ETAPA 0 — bloqueadora, sempre a primeira

Toda incerteza vira ETAPA 0 explícita; nada de adendo entre parênteses.

**Anti-padrão:** `INSERT em nome_da_tabela (a definir conforme infra disponível)`. O executor lê como instrução acionável + adendo informativo, implementa o caminho concreto e descobre na execução que a tabela não existe.

**Conteúdo da ETAPA 0:**

- [ ] `grep`/`ls`/`cat` confirmando existência (ou ausência esperada) de **cada** recurso citado pelo PROMPT — entidades, tabelas, funções, env vars, âncoras `arquivo:linha`.
- [ ] Se um recurso está ausente: opções alternativas listadas com prós/contras; a decisão é escrita **no PROMPT atualizado**, não no código; etapas seguintes referenciam a decisão.
- [ ] Se a opção depende de recurso externo não verificável hoje: mover a etapa correspondente para "DEFERIDA até <evento>" — entregar apenas o que pode ser validado agora.
- [ ] **Re-validação por envelhecimento:** premissas do tipo "X não existe", "Y tem N hits" têm timestamp implícito = data de redação. Se passaram **>7 dias** entre redação e execução, a ETAPA 0 re-roda todos os greps e aborta/atualiza em divergência.
- [ ] **Pré-requisito "integrado", não só presente:** `grep` no working tree não distingue código commitado de código não commitado. Quando a ETAPA 0 confirma que uma entrega anterior é pré-requisito, rodar o procedimento completo:

```bash
# 1. Existe em working tree?
grep -n "<token>" <arquivo>
# 2. Último commit que tocou o arquivo
git log --oneline -1 -- <arquivo>
# 3. Working tree diverge de HEAD?
git diff HEAD -- <arquivo> | grep -q . && echo "WORKING TREE DIVERGE DE HEAD"
# 4. O trecho específico está commitado?
git blame -L<ini>,<fim> <arquivo>   # "00000000 (Not Committed Yet)" => NÃO integrado
```

Se (3) diverge OU (4) mostra `00000000`: pré-requisito **ausente na main** — aplicar a diretiva de abort do PROMPT ou registrar dívida explícita se o PROMPT permitir continuar com warning. Sem essa verificação, a ETAPA 0 é um falso OK. (Pular apenas quando o pré-requisito é arquivo criado nesta mesma entrega.)

A ETAPA 0 fecha com `**Runtime:** n/a (only static)` — é etapa de leitura/verificação.

### 5.4 Validação por etapa — Estática + Runtime

Cada ETAPA termina com um bloco de validação em duas camadas:

**Estática** (sintaxe + tipos + paridade textual — não prova comportamento):

- [ ] Critérios grepeáveis: `grep -n "<token>" <arquivo>` → resultado esperado exato (contagem, linha).
- [ ] `node --check <arquivo>` / `npx tsc --noEmit` / `cds compile srv/` sem erros.

**Runtime** (só em ETAPAs com efeito observável — **pelo menos 1 ETAPA do PROMPT deve declarar**):

- [ ] Comando concreto que executa o caminho alterado contra dependência real (suíte de teste, smoke script, request HTTP).
- [ ] Output esperado **concreto** — valor específico, nunca "sem erros". Ex.: `SELECT campo FROM tabela WHERE id='<uuid>'` retorna `'VALOR'`.
- [ ] Quando o ambiente do executor não permite (sem `node_modules`, sem banco, sem login na plataforma): registrar `DT-VALIDATION-RUNTIME-PENDING` na tabela de findings com **3 campos obrigatórios**: (1) comando exato, (2) output esperado concreto, (3) bloqueador — o par não pode ser arquivado antes de o operador rodar (§7).

**Sessão autenticada no DEV — obrigatória quando há credencial, sem pedir.** Havendo na conversa credencial de **usuário temporário de DEV**, informada pelo operador agora ou antes, o executor **abre a sessão e exercita o artefato deployado** como parte da validação de runtime, sem perguntar se deve. O mesmo vale quando o operador pede a verificação com outras palavras. A receita executável é a skill [`/sessao-dev`](../../.claude/skills/sessao-dev/SKILL.md); esta seção diz **quando** ela se aplica e **o que** ela tem de provar.

O degrau importa porque são quatro, e só os dois últimos falam do produto no ar:

| Degrau | O que exercita | O que ainda não prova |
|---|---|---|
| Bancada com dublês | O código do working tree | Que o deployado é esse código; que o servidor concorda |
| Sonda no contêiner | O servidor deployado, com autenticação **simulada** | Autorização real; que o artefato servido é o esperado; o caminho do usuário |
| Sessão autenticada | Rota pública, token real, autorização real, **artefato baixado de `dist/`** | Renderização |
| **Navegador** | **Renderização e comportamento**: a página abre sem exceção, o controle existe, o clique dispara a requisição certa, o texto é o esperado, a rede mostra o que a entrega afirma | **Juízo**: legibilidade, harmonia, adequação |

Com a sessão aberta, a validação inclui, no mínimo: (1) o serviço **recusa** sem token e responde com ele; (2) os dados chegam pelo **mesmo caminho da tela**, não por atalho; (3) os artefatos que o navegador baixaria são comparados com a fonte — paridade de conteúdo, bundles de idioma depois de desescapar, coluna×célula das tabelas e todo caminho de binding da view contra quem o escreve no controller.

**Quem executa: o agente, em ciclo.** Build, deploy e a sonda em navegador são do agente, em todo repositório do produto (backend e shell), em ciclo build → prova → ajuste até a ETAPA fechar. A última volta roda contra o artefato **deployado**, com a pós-condição de build verde antes do deploy e o exit do build capturado antes de qualquer pipe. Build que falha por bloqueio de plataforma (login, instância parada, entitlement) é parada do §10.2, nunca pendência. **Git não entra:** commit, push, PR e merge são do operador e não são porta, dívida nem pendência (§7).

**O que a sessão NÃO fecha:** renderização. **O que o navegador NÃO fecha: juízo.** Se ficou legível, bonito, no lugar certo é do olho do operador. Por isso toda ETAPA de runtime traz DOIS blocos: **Prova de máquina** (comando + output, executados pelo agente) e **Juízo do operador** (item, onde olhar, o que tem de aparecer, o que era antes). A `DT-VALIDATION-RUNTIME-PENDING` só carrega itens do segundo bloco — ou ambiente genuinamente indisponível — e o par segue sem arquivar até o operador confirmar esses itens (§7). ETAPA com bloco de juízo e sem bloco de máquina é reprovada em revisão e pela guarda `check-prompt-validacoes`: entrega de UX ainda tem controle que existe e clique que dispara.

**Transição, até o ferramental de navegador existir** (`tools/navegador/` no repositório do shell, entregável do PLAN de ferramental de navegador do projeto): o agente sobe até a sessão autenticada; os itens de **comportamento** que o navegador provaria entram na dívida marcados `aguarda degrau 4`, ao lado dos de juízo, e o operador confirma os dois tipos. Esta cláusula sai da norma no arquivamento daquele PLAN, e os itens `aguarda degrau 4` de dívidas ainda abertas passam ao agente.

**Higiene da credencial, sem exceção:** a senha entra por variável de ambiente e **nunca** é escrita em arquivo, nem em log, nem em linha de comando repetida; o token pode ficar em cache no diretório de rascunho durante a bateria e é **apagado no fim**; nada disso entra no repositório. Credencial de DEV é temporária e rotacionável — o que a torna utilizável, não descartável.

**ETAPAs sem efeito observável** (docs, rename, limpeza de comentários, arquivamento):

- [ ] Linha `**Runtime:** n/a (only static)` + 1 frase justificando por que não há caminho observável a validar.

Distinção por nível — o que cada ferramenta captura:

| Nível | Ferramentas | Captura | NÃO captura |
|---|---|---|---|
| Sintaxe | `node --check`, parse de XML/JSON | Typo, parêntese faltando | Tipos, contratos, comportamento |
| Tipos | `tsc --noEmit`, `cds compile` | Shape estático, entidades CDS válidas | Retorno de lib não tipada |
| Paridade textual | `grep -nE`, contagem de matches | Token presente/ausente | Token presente com semântica errada |
| Runtime | Suíte contra dependência real, smoke, SQL | Contrato real, side effects, integração | — |

**Regra:** PROMPT que termina apenas com validação estática NÃO está validado funcionalmente. Bugs de contrato (lib retorna shape diferente, WHERE não casa, FK não popula) só aparecem em runtime. A fórmula vaga "smoke runtime pendente (operador) — checks listados", sem comando + output concreto, equivale a não registrar e deve ser rejeitada em review.

### 5.5 ATALHO DE VALIDAÇÃO PROFUNDA — somente em entrega crítica

O template traz uma seção final opcional, `ATALHO DE VALIDAÇÃO PROFUNDA` (resumo factual de mudanças, objetos-chave com verificação copy-paste-runnable, libs cujo contrato controla flow, sintomas preditivos e comandos de smoke profundo). Regras:

- **Critério de criticidade:** **CRÍTICO** = a entrega toca persistência transacional, workers, máquina de estados, isolamento de tenant ou contrato entre serviços → **manter e preencher** a seção. **SIMPLES** (mudança localizada sem essas superfícies) ou **FRONTEND PURO** → **remover** a seção inteira. **MEIO-TERMO** (não se encaixa com clareza em nenhuma categoria) → **perguntar ao operador** e registrar a resposta no campo `Categoria` (`confirmado com o usuário em <data>`).
- **Quando preencher:** na redação do PROMPT, junto com as etapas. A seção **não é executada** durante a entrega original — é consumida apenas se o smoke pós-deploy identificar comportamento inesperado não explicado pelas dívidas declaradas.
- **Anti-padrões de preenchimento:** manter a seção em entrega simples "por garantia" (ruído que dilui o sinal); preencher objetos-chave com generalidades ("verificar que funciona") em vez de comando exato + valor esperado; duplicar as validações das ETAPAs — a seção serve ao diagnóstico pós-deploy, não ao DoD (§7).

### 5.6 ETAPA de avaliação e snapshot — entrega que toca capacidade de IA

PROMPT derivado de um PLAN com as seções do [PLAN_GUIDE §4b](PLAN_GUIDE.md) — prompt, modelo, parâmetro, operação, contexto ou conhecimento de uma capacidade de IA — carrega uma ETAPA dedicada, depois das ETAPAs de código e antes da validação consolidada. Ela não é uma quarta porta: distribui pelas três portas do §7 o que a norma exige nos portões de avaliação e de liberação ([../standards/ai-capabilities.md](../standards/ai-capabilities.md) §5). O esqueleto está em [templates/TEMPLATE_PROMPT.md](templates/TEMPLATE_PROMPT.md).

O estado da ficha durante as ETAPAs de código depende de a capacidade existir ou não ([../ai/README.md](../ai/README.md) §3):

- **Capacidade nova:** a primeira ETAPA que cria código dela muda o cabeçalho de `Desenho` para `Construção` — é o primeiro item dessa ETAPA. A guarda cobra da ficha o desenho completo, e só. A capacidade ganha suíte, snapshot e o estado seguinte nesta ETAPA de avaliação.
- **Capacidade no ar:** o estado **não muda** durante a entrega — `Ativa` continua `Ativa` —, e a ficha continua descrevendo o snapshot vigente até esta ETAPA. Seções 4 e 5 mudam junto com a linha nova do histórico, depois de a avaliação fechar; mudá-las antes deixa o snapshot vigente citando prompts e modelo que a ficha já não declara, e o lint reprova. Prompt novo convive com o publicado no diretório (versão nova é arquivo novo, §8.2 da norma) até a ficha o adotar.

Prompt novo nasce na ETAPA de código que o consome — arquivo `srv/ai/prompts/<id-do-prompt>.v<N+1>.md`, call site apontando para ele, `npm run gen:ai` registrando-o na trava, tudo na mesma ETAPA. Editar a versão publicada reprova no lint; a correção é a versão nova, nunca alterar o hash na trava.

O que esta ETAPA entrega, nesta ordem:

1. **As suítes e os casos** — capacidade nova: as duas suítes e o arquivo de casos nascem aqui, dos esqueletos (skill `/new-ai-capability`, parte B). Capacidade existente: os casos novos entram no arquivo. Em qualquer dos dois, os casos são os do PLAN, com os mesmos IDs; guarda nova do perímetro (allowlist, conferência de referência, recusa) entra com o teste discriminador do §6.7.
2. **A trava conferida** — `npm run lint:ai` prova que todo prompt que as ETAPAs de código criaram está registrado e que nenhum publicado mudou. Prompt fora da trava aqui é ETAPA de código que não rodou `gen:ai`; a correção é rodá-lo e olhar o diff.
3. **Ficha atualizada** — operações, modelo, prompts, e o estado que a entrega alcança.
4. **Snapshot novo** no histórico da ficha, citando os prompts e o modelo, só depois de a avaliação com modelo real fechar — e, em capacidade no ar, na mesma mudança que as seções 4 e 5.

Validação da ETAPA:

| Camada | O que roda | Esperado |
|---|---|---|
| Estática | `npm run lint:ai` | exit 0 — ficha, trava de prompts e inventário coerentes |
| Runtime — prova de máquina (Porta 2) | `node test/evals/test-eval-<id>.js` | `Resultado: N passed, 0 failed` — o harness já reprova a suíte que não cumpre os pisos da classe |
| Runtime — prova de máquina (Porta 3) | `AI_EVAL=1 node test/evals/test-eval-<id>-modelo.js`, com a credencial da porta de modelo no ambiente | taxa no limiar, com as amostras da classe; a saída inteira colada nos findings; a `Linha para a ficha` copiada, sem alteração, para o cabeçalho da ficha |
| Runtime — juízo do operador (Porta 3) | Leitura de transcrições: quantas, de quais casos, onde estão | O que tem de aparecer em cada uma, e o que era antes |

Regras:

- **Avaliação com modelo real é prova de máquina, e é do agente** — como build e deploy no §5.4. Ela só vira `DT-VALIDATION-RUNTIME-PENDING` com ambiente genuinamente indisponível (sem credencial de modelo, teto do ambiente estourado).
- **Estado e snapshot só avançam com a Porta 3 inteira atravessada.** Qualquer item pendente — a prova de máquina, ou a leitura das transcrições pelo operador — segura a ficha no estado em que estava e deixa o snapshot fora do histórico. Capacidade no ar continua no snapshot anterior; capacidade nova continua em `Construção`.
- **Uma execução não valida mudança de prompt.** Cada caso roda até o número de amostras da classe e para na primeira que falha; hipótese de causa é medida com sonda, reportada como "k de N", antes de virar mudança ([../standards/pitfalls.md](../standards/pitfalls.md) §8.2).
- **A régua não se ajusta para passar.** Piso de casos e de amostras abaixo do da classe só com a exceção nomeada na suíte (`excecaoDePiso`), citando pelo nome o PLAN cuja premissa a autoriza — o harness reprova a exceção sem `PLAN_…`; caso restrito ao dublê só quando não se reproduz com modelo real.
- **Transcrição é item de juízo, com par de olhos.** Quem construiu o prompt não é o único a ler: o bloco *Juízo do operador* nomeia quantas transcrições, de quais casos e o que tinha de aparecer.
- **Todo defeito achado na leitura vira caso antes de virar correção** — caso novo de origem `producao` ou `adversarial`, que falha; depois a correção que o faz passar.

---

## 6. Conteúdo de qualidade

### 6.1 O que vai em IMPORTANTE / Diretivas específicas

Apenas restrições **não deriváveis da leitura do código**: comportamento do backend (campo calculado, status específico, chave composta), desvios do padrão REST (actions OData vs CRUD), ordens de carregamento com dependência. **Não incluir** convenções óbvias, instruções de implementação nem detalhes de UX (vão no corpo ou no PLAN).

### 6.2 Registro de parâmetros e variáveis de ambiente

Sempre que o PROMPT introduz/modifica/remove env var ou parâmetro de configuração, incluir **etapa dedicada** (Formato B) ou item numerado antes da VERIFICAÇÃO FINAL (Formato A) atualizando o registro de parâmetros do repositório, com validação grepeável (`grep -n "<PARAM>" <registro>` retorna as linhas). Omitir somente quando o PROMPT não toca parâmetros. Se o repositório mantém teste de completude do registro, ele deve continuar verde.

### 6.3 DT de documentação

Toda documentação auxiliar afetada mas não atualizada nesta entrega vira **dívida técnica registrada** (README, guias de arquitetura, docs de API, collections de request, CLAUDE.md/AGENTS.md quando muda convenção que o agente precisa conhecer). Identificou divergência → registra a dívida mesmo sem corrigir agora — backlog auditável. Exceção: doc de API e collection de requests de endpoint/action/parâmetro **introduzido pelo próprio PROMPT** são etapa da mesma entrega, não dívida diferida.

### 6.4 Premissas de framework — provar antes de prescrever

Frameworks têm semântica não-óbvia que a spec presume "óbvia". Exemplos reais de quebra silenciosa:

- `req.reply([])` em `BEFORE READ` no CAP **não interrompe** a query — o fix é injetar `WHERE 1=0` em `q.where`.
- `req.data.<chave>` em `BEFORE UPDATE-by-key` — o CAP remove a chave do body antes do handler; a guarda nunca dispara.
- `{= a and b }` em expression binding UI5 — `and`/`or`/`not` não são operadores válidos; usar `&&`/`||`/`!` (quebra silenciosa em runtime).
- Config de plugin CAP em `cds.requires.<service>`: **remover** uma chave do `package.json` do app não desativa o default herdado do plugin — validar o config **resolvido pós-merge** com `node -e 'const cds=require("@sap/cds"); console.log(JSON.stringify(cds.env.requires["<service>"],null,2))'`, não apenas inspecionar o `package.json`.

Quando o PROMPT prescreve API de framework fora do padrão já provado no repo: smoke descartável ou link de evidência antes de adotar.

### 6.5 Contrato de retorno de lib externa — auditar antes de copiar

Caso real que motivou a Diretiva 7: `(r?.rowCount ?? 0) > 0` como guarda após UPDATE, padrão copiado de 10+ pontos do codebase — mas o adapter `@cap-js/postgres` retorna `{ changes: rowCount }` para DML, **não** `{ rowCount }`; a guarda era sempre falsa e o bug viveu meses, propagado por copy-paste. Detectável em 30 segundos lendo o source da lib.

Corolários para CAP + Postgres (generalizáveis):

- `db.run(<SQL cru>)` só retorna rows quando o statement começa com `SELECT|WITH|CALL`; DML (mesmo com `RETURNING`) retorna `{ changes }` e descarta as rows.
- Colunas de SELECT cru voltam em **minúsculas** — `r.ID` é `undefined`; stubs de teste devem emular o lowercase, senão viram tautologia.
- Usar guarda de compatibilidade (`r?.changes ?? r?.rowCount ?? 0`) ou helper compartilhado do repo.

### 6.6 Paridade entre componentes — diff, não analogia

"X tem o mesmo desenho que Y" é **afirmação verificável**, não contexto. Gatilhos: "mesmo desenho", "espelho de", "paridade com", "análogo ao", "portar o desenho de". Antes de virar premissa:

1. Localizar o construto nos **dois** componentes e colar os dois trechos com `arquivo:linha`.
2. Paridade sobre seleção de trabalho (cláusulas de `WHERE`, predicado de fila): diffar as **cláusulas**, não a prosa — duas queries com a mesma técnica podem ter conjuntos de filtro opostos.
3. Paridade sobre comportamento em runtime (quem chega primeiro, o que é selecionado): grep não basta — exige probe executável. Código lido prova estrutura; só execução prova quem vence a corrida.

### 6.7 Guardas precisam de teste discriminador

Toda guarda introduzida (filtro de tenant, anti-órfão, dedup, fencing) precisa de teste que **falha quando a guarda é removida**. Validação: rodar a suíte com a guarda comentada — pelo menos 1 teste deve falhar; se passa com ou sem, a guarda pode ser dead code. Para guardas críticas, elevar a **prova por mutação**: tabela de mutações (remover predicado, comentar call site, trocar literal) × caso de teste que TEM de falhar, com hash do arquivo conferido após cada revert.

**Gap fechado exige guarda E call site:** mecanismo implementado sem ponto de chamada é inerte — a validação exige `arquivo:linha` dos dois lados.

### 6.8 Checklist frontend UI5 (por PROMPT que toca apps)

- Expression bindings: `&&`/`||`/`!` — `grep -nE '\{=.*\b(and|or|not)\b' webapp/view/*.xml` retorna 0.
- Todo campo usado em binding validado contra o schema/serviço antes do bind (`grep "<campo>" db/schema.cds srv/**/*.cds`).
- Nova rota: validar os 3 níveis — `xs-app.json` do app + `xs-app.json` do approuter + `manifest.json dataSources.<service>.uri`.
- i18n: toda chave presente em **todos** os bundles suportados, com paridade; `supportedLocales`/`fallbackLocale` declarados no manifest.
- Novo app: registrar nos manifestos/arrays de build compartilhado do shell (artefatos comuns não se propagam para app não registrado).
- Tratamento de erro explícito: listar status HTTP (`400/403/404/409`) + comportamento + mensagem i18n.
- Smoke manual: list view + detail + edit + caminho de erro — `npm run build` + `tsc --noEmit` não detectam bug de runtime.

### 6.9 Debug em runtime — padrão impossível sinaliza detector quebrado

Se um log de WARN/ERROR que deveria ser raro aparece em **100% das execuções**, o problema provavelmente está no **detector** (a condição que dispara o log), não na operação. Se o estado real (banco/UI/response) mostra que a operação aconteceu mas o detector diz que falhou, auditar primeiro o contrato de retorno (§6.5), antes de hipotetizar timing de deploy ou race condition.

### 6.10 Sem consumidor nesta entrega? Entrega COMENTADO

Invariante 8 do `AGENTS.md`. Durante a execução é comum enxergar o campo/função que a próxima frente vai precisar — **escrever é permitido, ativar não**. O item entra comentado no lugar exato onde viverá, com a frente dona e a serventia em 1 linha:

```js
// PENDENTE-CONSUMIDOR(F3): agrupa itens por chave de faturamento antes de gerar a nota.
// function groupByBillingKey(items) { … }
```

Na redação do PROMPT:

- Etapa que introduz item comentado declara na Validação **Estática**: `grep -n "PENDENTE-CONSUMIDOR" <arquivo>` → N hits, cada um com frente dona identificada.
- **Nenhum teste, doc de API, coleção de requests ou item de checklist referencia código comentado** — se referenciar, ou o item tem consumidor (descomente) ou a referência é falsa (remova).
- Etapa que **traz o call site** de um item pendente descomenta na mesma etapa e o cita na validação: guarda **e** call site com `arquivo:linha`, como qualquer gap fechado (§6.7).
- Ao ler o repo antes de executar (Diretiva 3), tratar bloco `PENDENTE-CONSUMIDOR` como **desenho**, nunca como código existente: ele não roda, não tem coluna no banco e não está testado.
- **Consumidor de coluna é leitor** ([cap-backend §4 regra 6](../standards/cap-backend.md)): etapa que grava numa coluna nova sem etapa que a leia entrega a coluna comentada, não ativa.
- **A última ETAPA roda o inventário e decide — nada é herdado** ([TEMPLATE_PROMPT N+1.0](templates/TEMPLATE_PROMPT.md)): `grep -rn "PENDENTE-CONSUMIDOR" db/ srv/ app/ mta.yaml`. Marcador cuja frente é esta entrega, ou cujo par já está em `docs/work/done/`, é consumido ou removido aqui; os demais ficam listados com a frente dona. Todo símbolo novo da entrega sem consumidor (export, coluna com escritor e sem leitor, handler, chave i18n) recebe uma de três decisões: call site citado, comentado com marcador e frente, ou apagado. É o que preserva a liberdade de escrever o código completo no momento do desenho sem deixar sobra: o custo vai para o fim, e lá é mecânico.

---

## 7. Definition of Done — as 3 portas, ciclo de vida e arquivamento

Um PROMPT só está **concluído** quando atravessa as 3 portas, nesta ordem:

| Porta | O que exige | Evidência |
|---|---|---|
| **1 — Checklist verde** | Todas as validações estáticas de todas as ETAPAs verdes | Greps com resultado esperado + `node --check`/`tsc`/`cds compile` sem erros |
| **2 — Suíte verde** | Suíte de testes do repositório verde, sem regressão vs baseline (contrato 0/42/FAIL — ver [testing.md](../standards/testing.md)) | `npm test` → exit 0; contagens anotadas na tabela de findings |
| **3 — Runtime observado** | Pelo menos 1 ETAPA com validação runtime executada e output concreto conferido; **nenhuma `DT-VALIDATION-RUNTIME-PENDING` ativa com item de prova de máquina** (§5.4) | Comando + output real colados na tabela de findings; itens de juízo confirmados pelo operador |

É a mesma trinca do [DT_GUIDE.md](DT_GUIDE.md) §4.2 (checklist verde + suíte verde + validação em runtime observada). A **sincronização de registries e o arquivamento do par (§7.2) não são uma porta**: são a consequência obrigatória pós-DoD, executada depois de as 3 portas atravessadas.

**Bloqueador:** PROMPT com `DT-VALIDATION-RUNTIME-PENDING` ativa **não pode** ser movido para `docs/work/done/` até o operador confirmar os itens de juízo e fechar a dívida. **O arquivamento não espera git:** commit, push e PR são do operador, fora do DoD, e nunca aparecem em nota de "parcial" nem em dívida.

### 7.1 Estrutura de pastas

```
docs/
├── work/                              ← PLANs/PROMPTs em execução ou parcialmente executados
│   ├── PLAN_<X>.md
│   ├── PROMPT_<X>.md
│   └── done/                          ← pares com Definition of Done totalmente atendido
│       ├── PLAN_<X>.md
│       ├── PROMPT_<X>.md
│       └── DIVIDA_TECNICA_RESOLVIDA.md ← histórico append-only (resolvidas + descartadas)
└── debt/                              ← registries de dívida ATIVA (ver DT_GUIDE §2)
    ├── DIVIDAS_PENDENTES.md           ← view de trabalho: índice priorizado das DTs ativas
    ├── DIVIDA_TECNICA_CONSOLIDADA.md  ← registro canônico / fonte de verdade das DTs abertas
    └── DIVIDAS_REPRESADAS.md          ← adiadas de propósito, cada uma com gatilho conferível
```

**Regras de ouro:**

- **Não existe DT resolvida em `docs/debt/`** — a regra e o histórico são do [DT_GUIDE.md](DT_GUIDE.md); o que esta etapa acrescenta é a forma: a entrada na RESOLVIDA fica em seção dedicada por PROMPT de origem.
- DT nasce sempre **nos dois registries ativos no mesmo ato**: linha na PENDENTES (prioridade correta) + entrada na CONSOLIDADA (ver [DT_GUIDE.md](DT_GUIDE.md) §4.1).
- Dívida (ou seção) 100% resolvida é **REMOVIDA** da CONSOLIDADA, da PENDENTES e — se lá estiver — da REPRESADAS (removida, não tachada).
- PROMPT/PLAN vivem em **uma** das duas pastas, nunca em ambas: em execução ou parcial → `docs/work/`; DoD atendido → `docs/work/done/`.

### 7.2 Última ETAPA obrigatória — sincronização de registries + arquivamento do par

Todo PROMPT que resolve, descarta ou cria dívidas inclui como **última etapa** (Complexidade: Trivial):

**(a) Dívidas resolvidas/descartadas por este PROMPT:**

- [ ] Adicionar entrada em `docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md`, em **seção dedicada a este PROMPT** (nunca misturar dívidas de PROMPTs distintos na mesma seção): status final (`Resolvida` ou `Descartada por decisão`), data, PROMPT/PLAN de origem com link relativo, resolução técnica em 2-3 linhas.
- [ ] **Remover** a entrada da `docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md` (linha e, se for a última da seção, a seção inteira) **e** a linha da `docs/debt/DIVIDAS_PENDENTES.md`; se a DT estava represada, remover também a entrada da `docs/debt/DIVIDAS_REPRESADAS.md` e o marcador `[⏸️ represada]`. Atualizar contagens/índices dos registries tocados.

**(b) Dívidas novas residuais criadas por este PROMPT:**

- [ ] Adicionar em `docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md` em seção dedicada, com PROMPT de origem + arquivo afetado + gatilho para reabrir + prioridade.
- [ ] Adicionar a linha correspondente em `docs/debt/DIVIDAS_PENDENTES.md`, na faixa de severidade correta — DT nasce nos dois registries no mesmo ato ([DT_GUIDE.md](DT_GUIDE.md) §4.1).

**(c) Arquivamento do par (somente com as 3 portas atravessadas):**

- [ ] Mover PROMPT **e** PLAN de `docs/work/` para `docs/work/done/`.
  > **PLAN compartilhado:** se o PLAN-pai cobre N PROMPTs irmãos e algum ainda não concluiu, MANTER o PLAN em `docs/work/` até o último irmão concluir — senão os links dos PROMPTs em curso quebram.
  > Frente que recebe só o PROMPT: não há PLAN par neste repositório; move-se só o PROMPT, e o PLAN de coordenação fica com quem coordena ([ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §4).
- [ ] Atualizar links cruzados que referenciavam o caminho antigo: `grep -rln "work/PROMPT_<NOME>\|work/PLAN_<NOME>" docs/ srv/ test/ | grep -v "/done/"` → 0 links quebrados após a correção.
- [ ] Registrar marco de execução na RESOLVIDA (sumário de 1-2 linhas + dívidas resolvidas/criadas + contagens de teste).

**Validação da última etapa:**

- [ ] `grep -r "DT-<ID>" docs/debt/` → 0 ocorrências para cada dívida fechada (removida de CONSOLIDADA, PENDENTES e REPRESADAS — não tachada).
- [ ] `grep -c "DT-<ID>" docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md` → ≥1 (seção dedicada + marco).
- [ ] Para cada DT nova: `grep -c "DT-<ID>" docs/debt/DIVIDAS_PENDENTES.md` → 1 **e** `grep -c "DT-<ID>" docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md` → ≥1.
- [ ] `ls docs/work/PROMPT_<NOME>.md` → não existe; `ls docs/work/done/PROMPT_<NOME>.md` → presente.
- [ ] `**Runtime:** n/a (only static)` — sincronização de registries e arquivamento não exercitam código.

**Quando NÃO arquivar (par permanece em `docs/work/`):** DoD parcial (fase adiada), aguardando validação operacional externa, dívida crítica bloqueando retomada, ou PLAN-pai com irmãos em curso. Nesses casos, nota explícita no cabeçalho do PROMPT: `**Status (AAAA-MM-DD):** parcial — <o que falta>. Move para done/ após <gatilho>.`

**Git nunca é etapa:** a última etapa do PROMPT é esta sincronização + checklist verde. Commit, branch, push, PR e merge são atos exclusivos do operador humano, externos ao documento.

---

## 8. Anti-padrões (não faça)

| Anti-padrão | Correção |
|---|---|
| `IMPORTANTE` com UX ou convenções óbvias | Só invariantes não-deriváveis (§6.1) |
| Etapa que mistura camadas | Uma etapa = 1 camada/escopo coeso |
| Snippet para cada detalhe | Snippet só quando o formato é obrigatório |
| Formato A para correção de código existente | Formato B — preserva o que funciona |
| Formato B para criação coesa do zero | Formato A — etapas ficam artificiais |
| Repetir conteúdo do PLAN | PROMPT referencia, não duplica |
| Instrução vaga ("verifique se está correto") | Especificar o quê verificar e contra o quê |
| Ausência de VERIFICAÇÃO/RELATÓRIO FINAL (Formato A) | Sempre incluir os dois itens finais |
| `(a definir)`/`(a confirmar)` como adendo | ETAPA 0 explícita de decisão + grep validador (§5.3) |
| Implementar contra recurso não validado | Diretiva 4 — `grep`/`ls` antes da 1ª linha de código |
| ETAPA 0 que confirma pré-requisito só por grep no working tree | `git log`/`git blame` — `00000000` = não integrado (§5.3) |
| Premissa redigida há >7 dias usada sem revalidar | Re-validar na ETAPA 0 (§5.3) |
| `r?.X` copiado do codebase sem auditar o source da lib | Diretiva 7 + snippet do source como evidência (§6.5) |
| Paridade "X = Y" usada como premissa sem diff dos dois lados | Colar os 2 trechos com `arquivo:linha`; cláusulas, não prosa (§6.6) |
| Guarda nova sem teste que falha quando removida | Teste discriminador / prova por mutação (§6.7) |
| PROMPT que termina só com `node --check` + grep | Pelo menos 1 ETAPA runtime; sem ambiente → `DT-VALIDATION-RUNTIME-PENDING` bloqueia arquivamento (§5.4) |
| "Smoke pendente (operador)" sem comando+output concreto | Cada check exige comando exato + valor esperado específico; pendência real vira `DT-VALIDATION-RUNTIME-PENDING-<SUFIXO>-<NN>` completa (§5.4, §10.4) |
| `and`/`or`/`not` em expression binding UI5 | `&&`/`||`/`!` (§6.8) |
| Campo OData ambíguo ou não validado contra o schema | Nome exato, validado antes do bind (§6.8) |
| Chaves i18n omitidas ("o modelo inventa") | Listar TODAS as chaves, todos os idiomas (§6.8) |
| Introduzir parâmetro sem atualizar o registro | Etapa dedicada obrigatória (§6.2) |
| Doc de API/collection como dívida diferida quando o PROMPT introduz o endpoint | Etapa da mesma entrega (§6.3) |
| Resolver dívida sem sincronizar os registries | Última etapa obrigatória (§7.2) |
| Par concluído esquecido em `docs/work/` | Mover para `docs/work/done/` + atualizar links (§7.2) |
| PROMPT-filho criado com pai parcial em `docs/work/` | Anexar nova ETAPA ao pai (§2.3) |
| Duplicar lógica entre serviços "por simplicidade" | 2+ consumidores → módulo compartilhado desde o início |
| Etapa de commit/push/PR dentro do PROMPT | Git é do operador — remover a etapa (§7.2) |
| Parar entre ETAPAs para pedir confirmação com validação verde | Sequência é a regra-mestra — validação verde autoriza a próxima etapa (§10) |
| Mudar prompt, modelo ou parâmetro sem ETAPA de avaliação e snapshot | §5.6 — casos, versão nova do prompt, avaliação com modelo real, snapshot na ficha |
| Editar o arquivo de um prompt já publicado | §5.6 — texto novo é `v<N+1>`; a trava reprova a edição no lugar |
| Validar mudança de prompt com uma execução | §5.6 — cada caso roda até as amostras da classe e para na primeira falha; sonda de hipótese reporta "k de N" |
| Avançar o estado da ficha com transcrição por ler ou avaliação pendente | §5.6 — Porta 3 inteira antes do estado e do snapshot |
| Mudar seções 4 e 5 da ficha de capacidade no ar antes do snapshot novo | §5.6 — seções 4 e 5 e a linha do histórico mudam juntas, depois da avaliação |

---

## 9. Checklist de revisão antes de executar

- [ ] Cabeçalho com Ref, Pré-requisito e Resultado verificável.
- [ ] Formato único (A ou B) escolhido conforme §2.
- [ ] Referências dizem o que copiar/seguir; caminhos resolvíveis.
- [ ] `IMPORTANTE`/Diretivas só com invariantes não-deriváveis.
- [ ] Formato B: 7 Diretivas presentes; ETAPA 0 bloqueadora cobrindo toda premissa externa.
- [ ] Cada ETAPA com Validação Estática; pelo menos 1 ETAPA com Runtime (comando + output concreto) ou justificativa `n/a`.
- [ ] Guardas novas com teste discriminador previsto.
- [ ] Item sem consumidor previsto entra comentado com `PENDENTE-CONSUMIDOR(<frente>)`; nada comentado é referenciado por teste/doc/checklist; a última etapa decide cada marcador da frente que fecha e cada símbolo novo sem consumidor (§6.10, N+1.0).
- [ ] Etapa de registro de parâmetros, se aplicável (§6.2).
- [ ] Entrega toca capacidade de IA → ETAPA de avaliação e snapshot presente, com `npm run lint:ai`, a suíte com dublê, a suíte com modelo real e o bloco de juízo com as transcrições (§5.6).
- [ ] Última etapa: sincronização de `docs/debt/` + arquivamento em `docs/work/done/` (§7.2).
- [ ] Nenhuma etapa de git.
- [ ] Formato A: VERIFICAÇÃO FINAL + RELATÓRIO FINAL presentes; i18n e tratamento de erro explícitos quando frontend.
- [ ] Sem redundância com o PLAN — instruções, não justificativas.
- [ ] Ordem de execução respeita dependências.
- [ ] O documento pode ser lido isoladamente por uma IA.
- [ ] Bloco `## Protocolo de execução` presente, herdado intacto do template — a execução segue o §10, não improvisação.

---

## 10. Protocolo de execução (para o agente executor)

Os §1–§9 disciplinam a **redação**; este § disciplina a **execução**. Ele consolida em UMA lista fechada as regras de parada até então espalhadas pelos guias — fora dessa lista, a execução não para. Todo PROMPT gerado pelo template carrega este contrato em bloco próprio ([templates/TEMPLATE_PROMPT.md](templates/TEMPLATE_PROMPT.md)); a skill `/run-prompt` o aplica.

**Regra-mestra: EXECUTE AS ETAPAS EM SEQUÊNCIA.** A validação verde da ETAPA N é a autorização automática para a ETAPA N+1 — pedir permissão para continuar é desvio de protocolo, não prudência.

### 10.1 Três regras de qualidade

1. **Read antes de Edit, no MESMO turno.** Toda edição é precedida pela leitura do trecho alvo no turno em que a edição acontece — leitura de turnos anteriores envelhece (a própria execução muda o arquivo). Sem grounding do turno, não editar. (Diretiva 3 aplicada ao ato de editar.)
2. **Validação imediata + linha de progresso.** Ao fechar as edições da ETAPA N, rodar o bloco `Validação da ETAPA N` inteiro e reportar em **1-2 linhas** com o resultado-chave verbatim (contagem do grep, exit code, `N passed, 0 failed`) — não parágrafos, não interpretação ("parece ok"). Falha trivial (typo, import, caminho) dentro do escopo da etapa: corrigir e re-rodar sem consultar.
3. **TodoWrite de todas as ETAPAs, antes da primeira edição.** Uma entrada por ETAPA (0 → N+1), na ordem do `Resumo de Etapas`; `in_progress` ao iniciar, `completed` somente quando a validação da etapa passou. (Agente sem ferramenta de todos: manter lista equivalente visível nas linhas de progresso.)

### 10.2 PARE E PERGUNTE — lista fechada

Interromper e devolver ao operador **somente** nestes casos:

1. **Premissa caiu** — grep/comando da ETAPA 0 diverge do esperado (§5.3; ETAPA 0 do template: ABORTAR): premissa caída devolve ao PLAN ([ONBOARDING §3](../ONBOARDING.md)).
2. **Âncora morta** — linha/função/entidade citada pelo PROMPT (`arquivo:linha`) não existe no arquivo real. Variante de premissa caída (§5.3) — não "procurar algo parecido" e seguir.
3. **Contrato divergente** — shape/tipo/retorno real difere do que o PROMPT assume (Diretiva 7, §6.5).
4. **Falha não trivial de validação** — comando do bloco de Validação da etapa (`cds compile`, `node --check`, `npx tsc --noEmit`, `npm test`, grep) falha por causa fora do escopo da etapa ou cuja correção re-decidiria o PLAN.
5. **Ambiguidade real** — decisão não coberta pelo PROMPT, com 2+ caminhos razoáveis e **nenhum claramente mais conservador**. Existindo caminho conservador claro: tomá-lo e registrar como finding/DT ([DT_GUIDE §1](DT_GUIDE.md)) — sem parar.
6. **Invenção** — prosseguir exigiria inventar nome, caminho, shape, valor ou endpoint não derivável do PROMPT/PLAN/repo (Diretiva 4).
7. **Finding crítico** — risco de regressão ou dado incorreto: interromper a etapa e informar antes de continuar ([DT_GUIDE §1](DT_GUIDE.md)).
8. **Dúvida de fronteira** — shell/tenancy/exposição de serviço ([PLAN_GUIDE §4.1](PLAN_GUIDE.md)) ou categoria MEIO-TERMO do atalho de validação (§5.5): parar e alinhar.

### 10.3 NÃO PARE PARA

- **Confirmar etapa verde** — reportar a linha de progresso e seguir; "concluí a ETAPA 2, posso ir para a 3?" é proibido.
- **Anunciar plano de ação entre etapas** — o plano é o próprio PROMPT.
- **Re-perguntar o que o PLAN/PROMPT já decidem** — executar, não re-decidir (§1).
- **Registrar finding não-crítico** — linha na tabela `FINDINGS E DÍVIDA TÉCNICA` + caminho conservador + seguir (Diretiva 5).
- **Pedir deploy ao operador** — validação runtime exigindo buildar/deployar (`mbt build`, `cf deploy`): o agente executa o deploy e valida; parada só se o próprio deploy falhar por bloqueio externo (login/credencial ausente) — aí vale a pendência do §10.4 — em todo repositório do produto, shell incluído; a sonda em navegador também é do agente (§5.4).
- **Preencher o RELATÓRIO FINAL ou executar a última etapa (§7.2)** — fazem parte da execução, não são um novo pedido ao operador.

### 10.4 RELATÓRIO FINAL — contrato de saída

Uma única mensagem, após a última ETAPA:

1. **Linha-resumo:** `ETAPAs 0–N+1 concluídas · F findings · D DTs novas · R DTs resolvidas` (+ etapas DEFERIDAS, se houver).
2. **Arquivos tocados** — caminho + linhas relevantes.
3. **Tabela `FINDINGS E DÍVIDA TÉCNICA` preenchida NO PROMPT** — o chat não é registro (§5.2).
4. **As 3 portas do §7, com evidência real:** Porta 1 — greps/compilações verdes; Porta 2 — comando da suíte + exit code + contagens (`N passed, 0 failed`); Porta 3 — comando + output runtime observado; deploy e sonda em navegador necessários para observar (`mbt build`/`cf deploy`/roteiro) são executados pelo agente, nunca motivo de pendência; a dívida só carrega itens de juízo (§5.4). Só com ambiente genuinamente indisponível (sem login/credencial/dados): `DT-VALIDATION-RUNTIME-PENDING-<SUFIXO>-<NN>` com os 3 campos obrigatórios (comando exato, output esperado concreto, bloqueador — §5.4; [DT_GUIDE §6.5](DT_GUIDE.md)). A fórmula vaga "smoke runtime pendente (operador) — checks listados" é rejeitada (§5.4); o par **não** é arquivado com a DT aberta.
5. **Estado do par:** movido para `docs/work/done/` (3 portas + registries sincronizados, §7.2) ou nota `**Status (AAAA-MM-DD):** parcial — <o que falta>` com gatilho.
6. **Git: nada executado, nada sugerido como próximo passo do agente** — commit/branch/PR são do operador (§5.2, §7.2) — e git nunca é o que falta para arquivar.

---

## 11. Fontes normativas

- [PLAN_GUIDE.md](PLAN_GUIDE.md) — o registro de decisão do qual todo PROMPT deriva.
- [ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) — o que é comum entre frentes e repositórios: onde mora cada artefato, cabeçalho e referência a outro repositório.
- [DT_GUIDE.md](DT_GUIDE.md) — ciclo de vida da dívida técnica que a última etapa sincroniza; DoD de três portas (§4.2).
- [templates/TEMPLATE_PROMPT.md](templates/TEMPLATE_PROMPT.md) — esqueleto copiável do Formato B (usado pela skill `/new-prompt`).
- [../standards/testing.md](../standards/testing.md) — pirâmide de testes e contrato de suítes (0/42/FAIL).
- [../standards/ai-capabilities.md](../standards/ai-capabilities.md) — norma das capacidades de IA: avaliação, snapshot e liberação que a ETAPA do §5.6 executa.
- [../work/README.md](../work/README.md) — nomenclatura do par PLAN/PROMPT e fluxo para `done/`.
