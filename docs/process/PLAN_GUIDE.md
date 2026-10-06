# Guia de criação de PLAN

Como escrever um documento PLAN — o registro de decisão arquitetural que precede toda execução — cobrindo backend CAP e, condicionalmente, apps UI5 e capacidades de IA.

## 1. O que é um PLAN

**PLAN = registro de decisão arquitetural**: o que construir, por que, com que trade-offs. Não é roteiro de implementação — isso é o PROMPT (ver [PROMPT_GUIDE.md](PROMPT_GUIDE.md)).

A cadeia é: **PLAN → PROMPT → execução → findings de volta ao PLAN**. O PLAN referencia a arquitetura do projeto (e ADRs); o PROMPT referencia o PLAN; ao final da execução, o que ela ensinou volta ao PLAN como **nota de fecho** (§7).

O PLAN serve à **análise humana prévia**: o autor revisa, ajusta e aprova antes de gerar o PROMPT. Ele deve ser **completo o suficiente para derivar o PROMPT sem ambiguidade** e **conciso o suficiente para um humano revisar em 10–15 minutos**.

Regras de nomenclatura e localização (detalhes em [../work/README.md](../work/README.md)):

- Par com sufixo idêntico: `PLAN_<DOMINIO>_<SLUG>.md` ↔ `PROMPT_<DOMINIO>_<SLUG>.md`. Frente de uma coordenação que recebe só o PROMPT não tem PLAN par: o PLAN dela é o de coordenação ([ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §4).
- Ambos vivem em `docs/work/` enquanto ativos e são movidos para `docs/work/done/` quando concluídos (DoD de três portas — ver [PROMPT_GUIDE.md](PROMPT_GUIDE.md)).
- O esqueleto copiável está em [templates/TEMPLATE_PLAN.md](templates/TEMPLATE_PLAN.md) — a skill `/new-plan` o copia literalmente; nunca recrie a estrutura de memória.
- Onde mora: o PLAN da frente vive no repositório onde ela é executada; o que coordena mais de uma frente vive no repositório de planejamento, com o esqueleto de [templates/TEMPLATE_PLAN_COORDENACAO.md](templates/TEMPLATE_PLAN_COORDENACAO.md) ([ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §1 e §4).

**Princípios que todo PLAN respeita** (definidos nos standards do repo, não repetidos aqui): schema aditivo, zero breaking changes não planejados, guard sempre no backend, i18n obrigatório. Ver [../standards/cap-backend.md](../standards/cap-backend.md) e [../standards/ui5-frontend.md](../standards/ui5-frontend.md).

---

## 2. Quando criar (e quando não)

**Criar PLAN** quando há: decisão arquitetural não-óbvia; schema change; mudança em múltiplos componentes; nova entidade/serviço/pipeline/app; dependência entre mudanças; ou quando um PROMPT de execução vai referenciá-lo.

**Não criar** quando: a mudança é trivial e localizada (bug fix, label); já está coberta por PLAN existente; é puramente operacional (configuração de deploy); ou é exploratória sem decisão (use rascunho fora de `docs/work/`).

**Mudança em capacidade de IA nunca é trivial.** Texto de prompt, modelo, versão, parâmetro e o que chega ao modelo mudam o comportamento sem que o diff de código mostre — a mudança tem PLAN e acrescenta as seções do §4b.

**Decisão estrutural vira ADR, não parágrafo de PLAN.** Se a decisão define a arquitetura do projeto de forma duradoura (banco, separação de repos, protocolo), registre-a como ADR (ver [../architecture/adr/README.md](../architecture/adr/README.md)) e faça o PLAN **referenciar** o ADR. Decisões locais ao escopo do PLAN ficam no próprio PLAN (§3.5).

---

## 3. Estrutura obrigatória (toda mudança)

As seções abaixo valem para qualquer PLAN. Se a mudança inclui app UI5, acrescente também as seções condicionais do §4; se inclui capacidade de IA, as do §4b. Omita o que comprovadamente não se aplica (ex.: §3.4 sem schema change) — mas declare a omissão em uma linha ("Sem schema change"), nunca em silêncio.

> **Mapeamento para o template:** no [templates/TEMPLATE_PLAN.md](templates/TEMPLATE_PLAN.md) o conteúdo é o mesmo, mas duas seções vivem em outra posição: a tabela de corrida (§3.9) é a subseção 3.2 de "Arquitetura" e a cadeia de observação (§3.8) é a subseção 5.2 de "Testes". Só a posição muda — as regras destas seções valem integralmente lá. As seções condicionais do §4 (app UI5) e do §4b (capacidade de IA) são as seções 9 e 10 do template; a seção 11, *Contrato da frente*, é condicional pelo [ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §3.

### 3.1 Cabeçalho

```markdown
# PLAN — <Título descritivo>

**TL;DR:** Uma a três frases: o que será construído, para que serve, qual o resultado observável.
**Status:** Planejamento | Planejado | Executado
**Responsável:** pessoa ou equipe que responde pela frente
**Coordenação:** PLAN de coordenação com a versão, ou "nenhuma"
**Dependências:** PLANs/ADRs anteriores, ou "Nenhuma"
**Escopo:** Camadas e componentes afetados (Schema, Service, Worker, App UI5, Capacidade de IA, Docs)
**Arquivos afetados:**
- `caminho/do/arquivo` — o que muda nele (1 linha)
```

Todos os campos são obrigatórios. O TL;DR deve bastar para decidir se vale ler o resto — responda **o quê**, **onde**, **como** (stack/padrão) e **para quê**. `Responsável` e `Coordenação` vêm do [ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §2; com coordenação ou executor de fora do time interno, o PLAN preenche também a seção condicional *Contrato da frente* (acordo §3).

### 3.2 §0 Premissas — decisões já tomadas (fechadas)

Todo PLAN abre com uma seção `## 0. Premissas` listando `P1..Pn`: as decisões que o operador humano já tomou e que a execução **não reabre**. Cada premissa declara sua consequência no desenho:

```markdown
| # | Premissa | Consequência no desenho |
|---|---|---|
| P1 | Seleção pela hora de executar, nunca por idade/TTL | Predicado de idade é proibido; teste dedicado o proíbe |
| P2 | Kill-switch por variável de ambiente | `=false` restaura o comportamento anterior sem tocar o banco |
```

**Correção de premissa herdada:** se o PLAN nasce de uma DT ou de um levantamento anterior cujo texto contém um fato **errado** (caminho de arquivo inexistente, comportamento suposto que a leitura do código desmente), corrija em subseção própria (`### 0.1 Correção de premissa`), com a evidência (`grep`/`ls` que prova o fato real). Um PROMPT derivado de premissa falsa implementa contra um alvo que não existe.

### 3.3 Contexto — sempre pelo "por quê"

```
1. Estado atual — como funciona hoje, com arquivo:linha
2. Problema    — o que está errado, faltando ou inconsistente (específico, medível)
3. Objetivo    — estado desejado, VERIFICÁVEL (o que uma query/request/tela mostra depois)
```

Anti-padrão: pular direto para a solução. O objetivo deve ser escrito de forma que alguém consiga, ao final, responder "atingido ou não?" com uma verificação concreta — nunca "melhorar X".

### 3.4 Modelo de dados e referências verificáveis

Se há schema change: mostrar a entidade CDS completa com localização, tabela de campos (nome, tipo, default, descrição) e DDL separadamente quando houver migration. `db/schema.cds` é a fonte única do modelo (ver [../standards/cap-backend.md](../standards/cap-backend.md)).

**Toda referência a código, entidade, tabela ou recurso externo precisa ser verificável agora** com um `grep` ou `ls`:

```markdown
**Arquivo:** `srv/lib/exemplo.js`, função `calcularTotal` (linhas 40-58)
**Entidade existente:** `Pedidos` em `db/schema.cds:<linha>`
**Entidade NOVA (criada neste PLAN):** `PedidoItens` em `db/schema.cds` §X
**Recurso externo:** API de faturamento via `srv/lib/cliente-faturamento.js → buscarNotas`
```

Regras:

- Quando números de linha mudam com frequência, referencie pela **função**, não pela linha.
- Cada entidade/tabela citada é marcada **EXISTENTE** (com localização), **NOVA (criada neste PLAN)** ou **PENDENTE-CONSUMIDOR (comentada — consumidor em `<frente>`)**. Referência especulativa sem marca é bug do PLAN — o PROMPT derivado pode implementar contra recurso inexistente.
- **Terceira marca — PENDENTE-CONSUMIDOR**, a mesma palavra que o código carrega (invariante 8 do `AGENTS.md`): campo/função que o PLAN prevê mas cujo consumidor pertence a outra frente entra **comentado** no código, com `PENDENTE-CONSUMIDOR(<frente>)` ([cap-backend.md §4](../standards/cap-backend.md), regra 6). No PLAN, item assim marcado **não** aparece em §5 (Testes) nem em §7 (Checklist) como entregue — ele é desenho, não entrega — e a `<frente>` nomeada tem de existir (PLAN ou linha do roteiro), porque é ela que o consome ou remove ao fechar. Regra-mãe: adicionar campo é barato, remover é destrutivo; nada entra ativo sem quem o use.
- **Regra do `grep` validador:** antes de finalizar o PLAN, rode para cada entidade citada `grep -n "entity <Nome>" db/schema.cds`. Zero matches sem a marca NOVA = corrigir o PLAN.

### 3.5 Decisões de arquitetura — documentar opções

Quando há 2+ abordagens viáveis, listar e justificar a escolhida:

```markdown
**Opção A — middleware global:** Rejeitada — alto acoplamento.
**Opção B — annotation CDS:** Rejeitada — só cobre roles estáticas.
**Opção C — handler no service:** ← Escolhida. Baixo acoplamento, testável isolada.
```

- Se uma opção viola princípio do projeto, descarte em **1 frase** — não dê análise detalhada a opções inferiores (falsa simetria).
- Para decisões com múltiplos critérios, use tabela comparativa (`Critério | Opção A | Opção B (escolhida)`).
- Spec ambígua com `(a definir)` ou `(ou)` deixada para o PROMPT resolver é proibida: **a decisão fica no PLAN**.
- A decisão central do PLAN (a que muda tudo se estiver errada) merece subseção própria marcada como tal — ela não pode ser empurrada para a execução.

### 3.6 Implementação

Por componente, com código:

- **Alterações** — mostrar **antes e depois** com localização.
- **Funções novas** — implementação completa (assinatura + lógica), marcadas como NOVAS.
- Comentários de bloco que expliquem decisões não-óbvias entram já no código proposto — eles sobrevivem no repo depois que o PLAN for arquivado.

O nível de detalhe é o suficiente para o PROMPT executar sem inventar: SQL completo quando a query é a decisão; pseudocódigo não basta para a parte crítica.

### 3.7 Testes — tabela estruturada

| # | Cenário | Setup | Request | Esperado |
|---|---|---|---|---|

Cobertura mínima: happy path, guard/rejeição, fallback/default, retrocompatibilidade e — quando o projeto é multi-tenant — isolamento de tenant. Dê a cada caso um **ID estável** (ex.: `TC-<DOMINIO>-1`) que a suíte e o checklist possam citar. Convenções de suíte e runner: [../standards/testing.md](../standards/testing.md).

Testes que **proíbem** um comportamento (predicado de idade, escrita fora da tabela alvo, enum com grafia errada) valem tanto quanto os que exigem um — são eles que travam as decisões do §3.5 contra regressão.

### 3.8 Cadeia de observação ponta-a-ponta

Todo PLAN com **efeito visível ao usuário** (status em response OData, badge, contador, label em app) declara a sequência de transformações do estado de origem até a renderização final, com **fonte de verdade verificável em cada elo**:

```markdown
| # | Elo | Fonte de verdade (SQL, OData, log, UI) | Ação se quebrar |
|---|---|---|---|
| 1 | Usuário dispara a action `ReprocessarPedido` | `POST /servico/ReprocessarPedido {pedidoId}` → 200 com `jobId` | 4xx → bug no handler da action |
| 2 | Job aparece com `status='QUEUED'` | `GET /servico/Jobs?$filter=ID eq <jobId>` → 1 row `QUEUED` | row ausente → INSERT do handler não rodou |
| 3 | Worker assume o job | log `[worker] claim jobId=<X>` em <60 s | não loga → predicado do claim filtra errado |
| 4 | **SQL bruto** — resultado persistido | `SELECT status, resultado FROM <tabela> WHERE id='<X>'` → `('COMPLETED', …)` | vazio → UPDATE final não rodou |
| 5 | UI renderiza o badge | inspeção manual: badge "Concluído" na linha do pedido | mostra "Pendente" → controller lê campo errado ou formatter |
```

Regras:

- Cada elo tem **uma** fonte de verdade concreta: query SQL, endpoint OData com `$filter`, linha de log específica ou screenshot. "Verificar que funciona" é proibido.
- Quando há persistência, **pelo menos 1 elo é SQL bruto** (`SELECT ... FROM ...`) — endpoints OData mascaram bugs de projeção (view vs realidade do banco).
- A coluna "Ação se quebrar" é o **runbook embutido**: quando o operador reportar bug, ele localiza o elo quebrado e já sabe onde olhar.
- A cadeia vai **até a renderização final** — o gap entre "job COMPLETED" e o que o usuário vê é onde a maioria dos bugs reais aparece.
- A cadeia **não** substitui a tabela de testes (§3.7): testes validam unidades; a cadeia valida o fluxo end-to-end até o ponto de observação do usuário.

**Quando não aplicar:** PLAN puramente interno sem efeito visível (refactor de helper, rename) ou de documentação pura.

### 3.9 Tabela de corrida — caminho novo sobre estado que já tem dono

PLAN que introduz um caminho (varredor, reaper, watchdog, hook, job periódico) atuando sobre **linhas/estados que um caminho existente também alcança** precisa responder, **com números**, quem chega primeiro. Sem isso o mecanismo pode nascer **decorativo**: correto em semântica, inalcançável em runtime.

**Gatilho:** o PLAN usa qualquer destes verbos sobre um caminho já existente — *antecipa*, *complementa*, *cobre*, *garante*, *serve de rede de segurança*, *substitui*.

**Tabela obrigatória** (uma linha por caminho que toca as mesmas linhas):

```markdown
| Caminho | Periodicidade | Predicado de seleção | Estado terminal que grava |
|---|---|---|---|
| `claimJob` (existente) | 5 s | `status='QUEUED' AND scheduledAt <= NOW()` | `RUNNING` → `FAILED`/`COMPLETED` |
| `cancelarInelegiveis` (novo) | 60 s | o mesmo + `NOT <elegível>` | `CANCELLED` |
```

**Leitura mecânica da tabela:** se os conjuntos de seleção se intersectam e o caminho novo tem periodicidade **maior**, ele perde a corrida no caso comum. O PLAN então declara **em qual janela ele é de fato alcançado** (ex.: "só quando o claim está bloqueado por concorrência") — ou assume que o mecanismo é inerte e revê o desenho.

**Verbo sem número é proibido.** *"Antecipa o veredito"* não é verificável; *"antecipa em até 55 s, e só quando a fila está bloqueada"* é. Se o autor não consegue preencher a periodicidade dos dois lados, ainda não entende o caminho que está estendendo.

**Corolário do estado terminal:** se os dois caminhos gravam estados **diferentes** para a **mesma causa** (um grava `FAILED`, outro `CANCELLED`), o PLAN declara se isso é **divergência aceita** (e por quê) ou **defeito a reconciliar na origem**. Estado terminal particiona por **classe de causa**, nunca por qual caminho percebeu primeiro — senão o operador perde a distinção entre "falhou" e "não se aplica".

**Caso real (projeto de origem, 2026-08):** um cancelador de 60 s foi entregue sobre uma fila cujo claim rodava a cada 5 s, com o mesmo conjunto de seleção. A análise semântica estava correta e documentada; a palavra "antecipa" nunca foi quantificada. Aritmética de duas periodicidades — disponível na fase de PLAN — só apareceu na validação em runtime, depois de uma entrega inteira (bateria completa, mutações, revisões adversariais). O mecanismo cobria apenas a janela de concorrência, não o caminho comum.

### 3.10 Riscos

| # | Risco | Impacto | Mitigação |
|---|---|---|---|

Todo risco tem mitigação (mesmo que seja "aceito, porque…"). Riscos típicos que merecem linha: espelho de predicado que defasa quando o original muda; helper duplicado que sofre drift; texto de doc que a entrega torna falso; limite/truncamento silencioso.

### 3.11 Checklist — cada item verificável

```markdown
- [ ] `grep -n "function calcularTotal" srv/lib/exemplo.js` → 1 hit
- [ ] Mensagem de erro usa a chave i18n `pedido_invalido` nos 3 arquivos de i18n
- [ ] `node --check srv/lib/exemplo.js` sem erro
```

Cada item é verificável por `grep`, comando ou inspeção pontual. Anti-padrão: "verificar se funciona", "testar cenários". Para gaps declarados fechados, o checklist exige **arquivo:linha da guarda E do call site** — mecanismo sem chamador é gap aberto com aparência de fechado.

### 3.12 Ordem de execução

| Etapa | Tarefa | Arquivo |
|---|---|---|

Ordenada por dependência. Referencia **arquivos de código/teste/doc** — nunca "commit", "PR" ou "merge" (§5.4). A última etapa é sempre a rodada de validação (suítes + lints) comparada ao baseline.

---

## 4. Seções condicionais — a mudança inclui app UI5

Se o escopo cria ou altera um app UI5, acrescente as seções abaixo (numeração contínua no seu PLAN). Um PLAN cobre backend e frontend juntos só quando os dois vivem no mesmo repositório e compartilham região de risco; os critérios do §6 decidem se o app merece PLAN próprio. Com o app em repositório shell separado ([ADR-0002](../architecture/adr/ADR-0002-apps-ui5-em-shell-separado.md)), backend e app são frentes distintas, cada uma no seu repositório, e o trabalho que precisa das duas segue o [ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §1 e §4. Convenções de estrutura de app, build e i18n: [../standards/ui5-frontend.md](../standards/ui5-frontend.md).

### 4.1 Posicionamento — em qual shell o app vive

**Decisão obrigatória antes de tudo.** Se o projeto tem mais de um shell/portal (ex.: um para clientes finais e outro para operadores internos), o PLAN declara **explicitamente** onde o app vive — app construído no shell errado é refeito, não migrado. Subseção obrigatória:

| Campo | Valor |
|---|---|
| **Shell** | qual repositório/portal hospeda o app |
| **Justificativa** | 1–2 frases: público-alvo, escopo de dados (por tenant vs administrativo), roles necessárias |
| **Serviços consumidos** | endpoints OData — coerentes com o shell escolhido |
| **Roles** | roles do mecanismo de autorização do shell escolhido |
| **App de referência** | app existente **do mesmo shell** usado como base estrutural |

Regra de decisão: quem é o usuário? os dados são por tenant ou cross-tenant? os serviços necessários estão expostos no lado escolhido? Em dúvida, **parar e alinhar com o revisor** — refazer é mais barato que migrar.

### 4.2 Escopo do app

O que o app faz e o que **não** faz. "Fora de escopo" sempre indica **onde aquilo vive** (app existente) ou **quando será feito** — nunca de forma vaga. Declare pré-requisitos funcionais (feature flag habilitada, entidade com dados).

### 4.3 Integração com backend — fonte de verdade técnica

- **Entidades e actions** consumidas: tabela com nome, tipo (Entity/Action/Function) e uso no app.
- **Contrato por entidade**: apenas os campos que a UI exibe/envia (subset), com tipo e formatação.
- **Payloads por action**: parâmetros obrigatórios/opcionais, retorno, exemplo de resposta.
- **Observações críticas de contrato**: chaves compostas, nomes ambíguos, paginação, limites do serviço (ver [../standards/pitfalls.md](../standards/pitfalls.md)).

**Regra de não-redundância:** se a API já está documentada em `docs/api/`, referencie o arquivo e liste só o subset usado — nunca copie a documentação inteira.

### 4.4 UX — decisões de experiência, não código

- **Abordagem**: tipo de layout (tela única, list+detail, object page, tabs).
- **Diagrama ASCII do layout principal — obrigatório**: é a forma mais rápida de validar a UX na revisão humana.
- **Tabelas**: colunas, ordenação default, paginação (client-side vs server-side).
- **Filtros**: nome, tipo de controle, fonte dos valores.
- **Dialogs**: campos, validações, action chamada, comportamento pós-sucesso.
- **Cenários especiais**: sem dados, feature desabilitada, erro de carga.

### 4.5 Fluxo inicial do usuário

Sequência numerada do que acontece ao abrir o app: carga de contexto, verificação de pré-requisitos/permissões, seleção obrigatória, carga de dados, estado default da tela.

### 4.6 Regras de negócio e permissões por role

Regras que a UI respeita e que **não** são óbvias pelo contrato da API: ciclos de vida de status, conflitos esperados (409), mensagens recomendadas por cenário. E a tabela de roles:

| Role | Pode ver | Pode executar | Restrições |
|---|---|---|---|

Incluir como a role é detectada e o **default seguro** (`isReadOnly = true`). Lembrete: a UI esconde botões; **quem barra é o backend** (frontend nunca é barreira de segurança).

### 4.7 Arquivos, manifest e integração no shell

- Árvore de diretórios: **apenas** arquivos a criar; lista separada de arquivos a modificar; lista de referências de leitura.
- Manifest: id do app, datasources, navegação (semantic object + action), i18n com locales suportados.
- Rotas locais e rotas do approuter/portal do shell escolhido; tile/entrada no launchpad; chaves i18n do tile.
- **Pipeline de build:** se os apps do shell são servidos de artefato buildado (`dist/`), a entrega inclui o rebuild — editar o fonte sem rebuild não tem efeito (ver [../standards/ui5-frontend.md](../standards/ui5-frontend.md)).

### 4.8 Verificação do frontend

Três checklists `- [ ]`: **técnico** (ids, datasources, rotas, libs coerentes), **integração** (deploy descriptor, approuter, launchpad) e **funcional** (fluxos de usuário que devem funcionar). Mesma regra do §3.11: cada item verificável.

---

## 4b. Seções condicionais — a mudança inclui capacidade de IA

Se o escopo cria ou altera uma **capacidade de IA** — qualquer coisa que chame modelo de linguagem: geração embarcada, copiloto, agente, servidor MCP —, acrescente as seções abaixo (numeração contínua no seu PLAN). A norma é [../standards/ai-capabilities.md](../standards/ai-capabilities.md); este § diz **o que o PLAN declara**, e não repete a regra.

**Gatilhos** (qualquer um): prompt novo ou nova versão de prompt; operação nova no registry; troca de modelo, versão ou parâmetro; mudança no que chega ao modelo (contexto, pseudonimização, recuperação); canal novo para capacidade existente; mudança de classe de risco ou de autonomia.

### 4b.1 Adequação — entra nas Premissas (§3.2)

Cinco premissas a mais, fechadas pelo operador antes de o PLAN sair de `Planejamento`. É o portão de adequação do [standard §5](../standards/ai-capabilities.md).

| Premissa | O que fecha |
|---|---|
| Por que modelo | O que o código determinístico não resolve, e o degrau de complexidade escolhido (chamada única, encadeamento, agente) |
| Baseline sem IA | Como o resultado é obtido sem modelo e quanto custa — é contra ele que a métrica se mede |
| Métrica de sucesso | Medida observável e o valor que conta como sucesso |
| Classe de risco e autonomia | Por operação, dentro da matriz do [standard §4](../standards/ai-capabilities.md); a maior é a da capacidade |
| Fronteira de ação | Os sistemas em que a capacidade age e os que só lê |

### 4b.2 Ficha da capacidade

A ficha vive em `docs/ai/FICHA_<ID>.md` — contrato em [../ai/README.md](../ai/README.md). Capacidade **nova**: a ficha nasce em `Desenho` junto com o PLAN, pela skill `/new-ai-capability`. Capacidade **existente**: a ficha é editada diretamente junto com o PLAN, e o estado dela não muda pelo PLAN — quem o muda é a ETAPA de avaliação e snapshot do PROMPT. O PLAN a referencia e mostra só o que a mudança toca: a tabela de operações (antes e depois, quando altera) e as respostas do modelo de ameaças afetadas. Nunca copie a ficha inteira para o PLAN.

### 4b.3 Desenho pelas seis camadas

Para cada camada da arquitetura de referência ([standard §2](../standards/ai-capabilities.md)) que a mudança toca — canal, orquestração, porta de modelo, operações, conhecimento, governança —, o que entra e onde (`arquivo` + função, como em todo PLAN). Camada não tocada é declarada em uma linha. O degrau de complexidade é decisão do §3.5, com as opções rejeitadas.

### 4b.4 Avaliação planejada — entra nos Testes (§3.7)

- Casos com ID estável por origem (`G-` golden, `A-` adversarial), cada um com o grader que o confere; os adversariais mínimos e os pisos da classe são os do standard (§7.2 e §4.4); o limiar é declarado.
- O que a suíte com dublê prova (perímetro) e o que só a suíte com modelo real prova (comportamento), com o número de amostras por caso.
- Os testes que **proíbem** valem aqui como no §3.7: nome de modelo fora do registry, operação de classe R3 executada sem aprovação, referência fora da lista citável.
- A cadeia de observação (§3.8) vai até o **registro de geração**: um elo confere a linha gravada — operação, versão do prompt, modelo, consumo.

### 4b.5 Custo, latência e liberação

- Orçamento por operação (teto de saída, tamanho de contexto, gerações por turno) e o efeito no teto por tenant.
- O snapshot que a entrega produz: quais prompts, em que versão, com que modelo.
- A liberação conforme a classe — sombra, canário, direta — e **como o desligamento será provado**.
- O custo da própria avaliação com modelo real, contra o teto do ambiente de desenvolvimento.

### 4b.6 Riscos que merecem linha (§3.10)

Regra de prompt sem condição; instrução de forma longe do dado; dublê do modelo mais permissivo que o serviço; cache servindo resposta de prompt antigo; histórico realimentando deriva. Sintoma e regra prática de cada um: [../standards/pitfalls.md](../standards/pitfalls.md) §8.

---

## 5. Convenções transversais

### 5.1 Diagramas — ASCII art

Usar para pipelines, comparação entre módulos e layouts de UI. Manter compacto; o diagrama que não cabe numa tela está grande demais para revisão.

### 5.2 Doc de API e coleção de requests são etapa do PROMPT, não DT diferida

Se o PLAN introduz endpoint, action, entidade ou parâmetro novos, o PROMPT derivado precisa de **etapa dedicada** atualizando a doc de API (`docs/api/`, ver [../api/guide.md](../api/guide.md)) e a coleção de requests do projeto **na mesma janela**. Doc residual diferida raramente fecha: ~30 minutos na janela original custam muito menos que recriar contexto depois. DT de doc só é aceitável quando a doc do domínio inteiro precisa ser reescrita (esforço > 1 dia).

### 5.3 Conhecimento descoberto vira pitfall versionado

Armadilha de framework, contrato de lib ou comportamento de runtime descoberto durante o desenho do PLAN vai para [../standards/pitfalls.md](../standards/pitfalls.md) — não para a memória local de quem descobriu. O que serve a outros projetos vira proposta ao template; a memória do agente só aponta a sede ([ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §1).

### 5.4 Operações git ficam fora do PLAN

Commit, branch, push, merge e abertura de PR são **exclusivos do desenvolvedor humano** e **nunca** entram como etapa, tarefa ou item de validação em PLAN/PROMPT. Concretamente:

- A Ordem de execução (§3.12) referencia arquivos — não "PR" nem "commit".
- O Checklist (§3.11) lista validações no código — não "PR aberto" nem "merged".
- Todo PLAN/PROMPT termina em **código + testes + documentação**; quem mergeia e quando é decisão do operador.
- Referências contextuais ao ciclo de PR são aceitáveis quando puramente descritivas, nunca prescritivas. Dependência entre entregas se descreve como "após a fase X estabilizada".

---

## 6. Tamanho e portfólio — quando dividir em múltiplos PLANs

Alvo por PLAN: **~300–700 linhas de código + 8–15 cenários de teste**. Cada PLAN custa, ao final do PROMPT derivado, uma bateria completa de testes + revisão de DTs + atualização de doc + smoke da API. Sobre-decompor desperdiça esse overhead; sub-decompor produz entregas grandes demais para revisão focada. A decisão de quantos PLANs criar é **parte da arquitetura** — registre-a no PLAN master.

### 6.1 Critério de agrupamento (3 eixos)

**Agrupar** num mesmo PLAN quando satisfazem ≥ 2 eixos:

1. **Mesma região de código** — tocam o mesmo arquivo/função/SQL; os fixtures de teste se sobrepõem.
2. **Mesmo eixo de risco** — falham/regridem juntas; se uma quebra a outra, testam-se em conjunto.
3. **Tamanho equilibrado** — itens < ~150 linhas são absorvidos por adjacentes; > ~1000 linhas são divididos.

**Manter separados** quando: regiões disjuntas, riscos independentes, ou permitem execução paralela após um PLAN foundation.

### 6.2 Sinais de over-decomposition

- 2+ PLANs editam o mesmo arquivo na mesma região.
- A bateria de um PLAN cobre incidentalmente o escopo de outro.
- PLAN entrega < ~150 linhas reais ou < 6 cenários — overhead supera o valor.
- Vários PLANs compartilham o mesmo cluster de bugs.
- A doc do domínio é atualizada N vezes incrementalmente quando uma atualização única no fim entregaria o mesmo.

### 6.3 Heurística para um portfólio de N gaps

1. Agrupar por arquivo/função tocada.
2. Agrupar por bateria de teste (fixtures repetidos → juntar).
3. Identificar o **PLAN foundation** (o que introduz entidade/coluna/contrato base) — vira PLAN 1.
4. Distribuir o resto em 2–4 PLANs de regiões disjuntas, paralelizáveis após o foundation.
5. Validar tamanho (300–700 linhas cada); portfólio heterogêneo (1 gigante + 3 trivialidades) é sintoma de critério mal aplicado.
6. Validar o grafo de dependência: todo PLAN dependendo de todos = deveria ser 1 PLAN; nenhum dependendo de nenhum = talvez não precisasse de portfólio.

### 6.4 Documentar a decisão de agrupamento

No PLAN master: tabela do portfólio (`# | Arquivo | TL;DR | Depende de | Linhas estimadas`), bloco "Por que esta decomposição" (1 linha por PLAN via §6.1) e comparação com a decomposição rejeitada (geralmente "1 PLAN por gap") com ≥ 1 frase de justificativa — evita que o próximo PLAN no domínio repita o erro descartado.

---

## 7. Ciclo de vida e nota de fecho

Estados do campo **Status**:

1. **Planejamento** — em escrita/revisão.
2. **Planejado** — aprovado pelo revisor humano; PROMPT pode ser derivado.
3. **Executado** — PROMPT executado e validado em runtime (DoD de três portas do [PROMPT_GUIDE.md](PROMPT_GUIDE.md)).

Ao marcar **Executado**, acrescente logo após o cabeçalho uma **nota de fecho** em blockquote — os findings da execução voltam ao PLAN:

```markdown
> ## ✅ EXECUTADO E VALIDADO EM RUNTIME — <data> (nota de fecho)
>
> **Entregue e provado:** o que foi entregue, tamanho da bateria, resultado da suíte,
> o que a validação em runtime observou (comando + output real).
>
> **O que a execução ensinou sobre ESTE PLAN:** acertos e defeitos do desenho — leia
> antes de reusá-lo como modelo. Se um defeito gerou regra nova de metodologia,
> aponte-a aqui.
>
> **Sucessor:** PLAN/DT derivados, se houver.
```

A nota de fecho é o que transforma o PLAN arquivado em material de aprendizado: um PLAN executado sem nota de fecho perde exatamente a parte que o próximo autor precisava ler. Com a nota escrita e as DTs sincronizadas (ver [DT_GUIDE.md](DT_GUIDE.md)), o par PLAN/PROMPT é movido para `docs/work/done/`. Na frente que recebe só o PROMPT, a nota de fecho é de quem coordena, no PLAN de coordenação, depois da última frente; a frente deixa o que a execução revelou nos findings do PROMPT ([ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §4).

---

## 8. Anti-padrões (não faça)

| Anti-padrão | Correção |
|---|---|
| Pular o Contexto e ir direto à solução | Estado atual → problema → objetivo verificável (§3.3) |
| Solução única sem alternativas consideradas | Listar opções descartadas com justificativa curta (§3.5) |
| Falsa simetria (análise detalhada de opção inferior) | Descartar em 1 frase quando viola princípio do projeto |
| Código sem referência arquivo:linha/função | Toda referência verificável agora (§3.4) |
| Citar entidade/recurso sem marcar EXISTENTE, NOVA ou PENDENTE-CONSUMIDOR | §3.4 — grep validador antes de finalizar |
| Spec ambígua (`a definir`) empurrada para o PROMPT | A decisão fica no PLAN (§3.5) |
| Checklist vago ("verificar se funciona") | Cada item verificável por grep/comando (§3.11) |
| Caminho novo sobre linhas de caminho existente sem tabela de corrida | §3.9 — periodicidade + predicado dos dois lados; verbo sem número é proibido |
| Dois estados terminais diferentes para a mesma causa, sem declarar a divergência | §3.9 corolário — terminal particiona por classe de causa |
| Efeito visível sem cadeia de observação | §3.8 — cada elo com fonte de verdade; ≥1 elo SQL bruto |
| Cadeia com elos descritivos ("backend processa", "UI mostra") | §3.8 — query/endpoint/log concretos |
| Cadeia que para em "job COMPLETED" sem chegar à UI | §3.8 — estender até a renderização final |
| Endpoint/action novos com doc e coleção empurradas para DT | §5.2 — etapa do PROMPT na mesma janela |
| Operação git como etapa/checklist | §5.4 — PLAN termina em código + testes + docs |
| Descrever implementação linha a linha no lugar da decisão | O "como" detalhado é do PROMPT; o PLAN decide e delimita |
| Copiar documentação inteira de API para o PLAN | Referenciar e listar só o subset usado (§4.3) |
| App no shell errado (público/roles/serviços incoerentes) | Decidir o posicionamento antes de tudo (§4.1) |
| Frontend como barreira de segurança | Guard sempre no backend (§4.6) |
| Capacidade de IA sem adequação nas Premissas (por que modelo, baseline, métrica, classe e autonomia, fronteira de ação) | §4b.1 — cinco premissas fechadas antes de `Planejado` |
| "Ajuste de prompt" tratado como mudança trivial, sem PLAN | §2 e §4b — prompt é artefato versionado; texto novo é versão nova |
| Avaliação planejada como "testar com alguns exemplos" | §4b.4 — casos com ID, grader e limiar; adversariais bloqueantes |
| Sobre-decompor em PLANs triviais / portfólio heterogêneo | §6 — agrupar por região + risco + tamanho |
| Abstração prematura (helper compartilhado com 1 consumidor) | Implementar quando houver 2+ consumidores reais |
| PLAN sem testes ou checklist | Sem critério de aceite = sem PLAN |

---

## 9. Checklist de revisão do PLAN

Antes de aprovar (Status → Planejado) e derivar o PROMPT:

- [ ] TL;DR responde o quê, onde, como e para quê
- [ ] Cabeçalho completo (Status, Responsável, Coordenação, Dependências, Escopo, Arquivos afetados)
- [ ] §0 Premissas fechadas, com correção de premissa herdada quando houver
- [ ] Contexto com estado atual (arquivo:linha), problema específico e objetivo verificável
- [ ] Toda entidade/recurso citado marcado EXISTENTE, NOVA ou PENDENTE-CONSUMIDOR, com grep validador rodado
- [ ] Decisões com opções rejeitadas; decisão estrutural referencia ADR
- [ ] Testes em tabela com IDs estáveis e cobertura mínima (happy/guard/fallback/retrocompat)
- [ ] Efeito visível → cadeia de observação com ≥1 elo SQL bruto (quando há persistência)
- [ ] Caminho concorrente novo → tabela de corrida preenchida com números
- [ ] Riscos com mitigação; checklist grepável; ordem de execução sem operações git
- [ ] Mudança inclui app UI5 → seções do §4 presentes (posicionamento, integração, UX com ASCII, roles, shell)
- [ ] Mudança inclui capacidade de IA → seções do §4b presentes (adequação nas Premissas, ficha, camadas, avaliação planejada, custo e liberação) e `npm run lint:ai` verde
- [ ] Coordenação ou executor de fora do time interno → seção 11 *Contrato da frente* presente ([ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §3)
- [ ] Tamanho dentro do alvo (300–700 linhas de código) ou decisão de portfólio documentada
- [ ] O documento pode ser lido isoladamente por uma IA.

---

## 10. Fontes normativas

- [templates/TEMPLATE_PLAN.md](templates/TEMPLATE_PLAN.md) — esqueleto copiável deste guia (usado pela skill `/new-plan`).
- [templates/TEMPLATE_PLAN_COORDENACAO.md](templates/TEMPLATE_PLAN_COORDENACAO.md) — esqueleto do PLAN que coordena mais de uma frente.
- [ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) — o que é comum entre frentes e repositórios.
- [PROMPT_GUIDE.md](PROMPT_GUIDE.md) — o artefato de execução derivado do PLAN; DoD de três portas.
- [DT_GUIDE.md](DT_GUIDE.md) — ciclo de dívida técnica que o fecho do PLAN sincroniza.
- [../work/README.md](../work/README.md) — nomenclatura do par PLAN/PROMPT e fluxo para `done/`.
- [../architecture/adr/README.md](../architecture/adr/README.md) — quando a decisão vira ADR.
- [../standards/cap-backend.md](../standards/cap-backend.md), [../standards/ui5-frontend.md](../standards/ui5-frontend.md), [../standards/testing.md](../standards/testing.md), [../standards/pitfalls.md](../standards/pitfalls.md) — normas que todo PLAN respeita.
- [../standards/ai-capabilities.md](../standards/ai-capabilities.md) e [../ai/README.md](../ai/README.md) — norma e ficha das capacidades de IA (§4b).
