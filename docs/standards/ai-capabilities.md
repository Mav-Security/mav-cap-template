# Padrões de capacidades de IA

Golden path para construir capacidades de IA — geração embarcada, copiloto, agente e servidor MCP: arquitetura de referência, ficha, classe de risco, avaliação, liberação e operação, mais a parte que vale para agentes de desenvolvimento.

> **Público:** quem desenha, constrói, avalia ou opera qualquer coisa que chame um modelo de linguagem — pessoas e agentes de IA.
> **Complementos:** contrato das fichas e inventário em [../ai/README.md](../ai/README.md); esqueleto da ficha em [../process/templates/TEMPLATE_FICHA_IA.md](../process/templates/TEMPLATE_FICHA_IA.md); armadilhas de modelo, prompt e avaliação em [pitfalls.md](pitfalls.md) §8; contrato de saída das suítes em [testing.md](testing.md).

## 1. Princípios fundamentais

1. **Capacidade de IA é software.** Prompt, modelo, operações e conhecimento têm versão, atravessam as mesmas três portas do DoD, se desligam em um passo e revertem por snapshot novo com o conteúdo de um anterior, avaliado de novo (§8.4). Não existe "ajuste de prompt" fora do ciclo PLAN → PROMPT.
2. **O padrão mais simples que resolve.** Código determinístico antes de chamada de modelo; chamada única antes de encadeamento; fluxo fixo antes de agente que escolhe o próximo passo. Cada degrau acima é justificado no PLAN pelo que o degrau de baixo não resolve.
3. **Avaliação é o teste de aceitação.** O que é "bom" é escrito como casos e graders **antes** do primeiro prompt, e nenhuma capacidade serve usuário sem a suíte no limiar (§7).
4. **O modelo propõe; o perímetro decide.** Saída de modelo nunca vira consulta, escrita ou ação sem atravessar uma operação tipada, validada contra allowlist e executada por código (§2.5). O modelo não produz SQL, CQN, URL nem comando que o sistema execute como veio.
5. **Conteúdo é dado, nunca instrução.** Texto do usuário, registro lido do banco, documento recuperado, resposta de ferramenta, mensagem de outro agente e histórico da conversa entram no prompt como dado delimitado. Instrução só nasce do prompt versionado do produto.
6. **Menor privilégio por operação.** Cada operação tem classe de risco, escopo e identidade próprios; a capacidade age no escopo do usuário do turno, e canal nenhum cria privilégio (§6.1).
7. **Toda geração deixa registro.** O registro responde "como este texto foi produzido": operação, prompt e versão, modelo e versão, hash do contexto, consumo, duração, resultado e usuário (§2.7).
8. **Humano no comando, com autonomia declarada.** O nível de autonomia é campo da ficha, limitado pela classe de risco (§4). O que é irreversível ou sai do sistema exige aprovação no turno.
9. **Custo e latência são requisitos.** Teto de consumo conferido antes da chamada, orçamento por operação e modelo escolhido por tarefa são decisões de PLAN — nunca descoberta de fatura (§6.5).

## 2. Arquitetura de referência

Seis camadas. Cada uma tem uma decisão que já nasce tomada; o PLAN da capacidade decide o resto.

```text
  Canal             tela do produto · copiloto embutido · job em segundo plano · agente externo · MCP
    │                 adaptador de superfície: não guarda inteligência, não cria privilégio
  Orquestração      turno determinístico · conversa persistida · plano → validação → execução
    │
  Porta de modelo   UM cliente · registry fechado de operações · modelo pinado · filtro · teto
    │
  Operações         contrato tipado · allowlist · classe de risco · idempotência
    │
  Conhecimento      contexto montado por código · pseudonimização · recuperação com controle de acesso
    │
  Governança        identidade · registro de geração · consumo · avaliação · inventário      (transversal)
```

### 2.1 Layout no repositório

| O quê | Onde | Regra |
|---|---|---|
| Camada de IA: porta de modelo, registry de operações, montagem de contexto, pseudonimização, registry de prompts, apuração de consumo | `srv/lib/ai/` | Único diretório que importa cliente de modelo |
| Prompts versionados | `srv/ai/prompts/<id-do-prompt>.v<N>.md` | Um arquivo por par (id do prompt, versão); publicado não muda (§8.2) |
| Serviço que expõe a capacidade | `srv/` conforme [cap-backend.md](cap-backend.md) §2 | Geração e agência em serviços separados (§2.3) |
| Fichas e inventário | `docs/ai/` | Uma ficha por capacidade; inventário gerado (§3) |
| Suítes de avaliação | `test/evals/` | Uma suíte determinística por capacidade, mais a de modelo real (§7) |

### 2.2 Canal

1. **Canal é adaptador de superfície.** Tela, copiloto, job, agente de terceiro e servidor MCP consomem as mesmas operações do mesmo motor. Nenhuma capacidade nasce exclusiva de um canal, e canal novo nunca é ramo de código nem política de modelo própria.
2. **O mesmo portão para toda origem.** Validação, autorização e registro são impostos no handler da operação, não no canal; o que chega por canal é dado (princípio 5).
3. **Exposição para fora por protocolo aberto, com o produto como servidor.** Interoperabilidade entre agentes (por exemplo A2A) e protocolo de ferramentas (por exemplo MCP) são recortes do que o motor já faz. O recorte exposto é decisão de governança registrada na ficha; a inteligência não migra para o chamador.
4. **Conteúdo gerado é marcado como tal na interface**, com as fontes ao lado quando a resposta afirma fatos (§6.4).

### 2.3 Orquestração e estado

1. **Turno determinístico.** O contexto de cada turno é remontado por código a partir do estado persistido; mensagem com papel de sistema só nasce do prompt do produto, e uma que venha do histórico é descartada.
2. **Conversa persistida no servidor**, com dono e escopo declarados — nunca no cliente, nunca em sessão do provedor do modelo.
3. **Geração apartada de agência.** O serviço que gera texto não tem entidade gravável de configuração; o que age é outro serviço, atrás do portão de mudança (§4.3). A separação torna o limite conferível no `.cds`.
4. **Nenhuma transação de banco aberta durante a geração.** Teto, gravação e apuração usam transações curtas antes e depois da chamada ([pitfalls.md](pitfalls.md) §8.8).
5. **Retry de turno é idempotente pela chave e pelo pedido.** Chave reusada com pedido diferente é recusa tipada ([pitfalls.md](pitfalls.md) §8.6).
6. **Aprovação humana é passo do fluxo**, com estado persistido que permite pausar e retomar — não um diálogo de confirmação que se perde no recarregar da página.

### 2.4 Porta de modelo

1. **Um único cliente de modelo.** Todo call site chama a porta com o nome da **operação**; o registry fechado resolve modelo, versão, parâmetros, teto de saída e filtro. Operação desconhecida falha alto, sem chamada de rede. Nome de modelo fora do registry é defeito, coberto por teste.
2. **Modelo e versão pinados, parâmetros declarados.** Nada é herdado do default do provedor em silêncio: o que ficar no default é declarado como tal no registry e na ficha, com o motivo.
3. **Filtro de conteúdo é declarado por operação**, e bloqueio é resultado tipado e registrado — não exceção que desfaz a gravação do próprio registro ([pitfalls.md](pitfalls.md) §8.7).
4. **Teto de consumo conferido antes da chamada.** Estourou: recusa tipada, sem custo. Chamada reprovada depois de gerar ainda é apurada.
5. **A resposta do provedor é validada campo a campo.** Contador de consumo ausente ou parcial é falha — nunca zero.
6. **Fallback de modelo é decisão do registry, por operação**, e não cobre bloqueio de filtro: conteúdo recusado por um modelo não é reenviado a outro.
7. **No BTP a porta é o serviço de orquestração do AI Core**, consumido por destination; o produto nunca chama endpoint de modelo diretamente.

### 2.5 Operações tipadas e ferramentas

1. **Toda consulta ou ação da capacidade é uma operação com contrato**: schema de entrada e saída, allowlist de campos e valores, limites (linhas, período, tamanho), classe de risco, reversão, idempotência e identidade. O contrato vive na ficha (§3) e no código.
2. **O planejador só aceita o que o executor executa.** Quando o modelo devolve um plano declarativo, uma única função o valida contra a allowlist e o intersecta com o escopo; o que não é executável é descartado com nota tipada. A paridade entre o que o planejador aceita e o que o executor roda é coberta por teste que itera as duas allowlists.
3. **Escrita segue a regra de escrita do backend** — CRUD guardado, action só com semântica própria ([cap-backend.md](cap-backend.md) §1, item 8). A capacidade chama a operação do serviço; nunca escreve no banco por fora dos guards.
4. **Referência devolvida pelo modelo é conferida.** Identificador, âncora ou citação só vale se constar da lista do que era citável naquele turno; o que não confere é descartado antes de chegar ao usuário.
5. **Ferramenta exposta a agente é desenhada por intenção, não por endpoint**: nome e descrição fazem parte do contrato, a saída traz só o que o agente precisa para o próximo passo, e a natureza da ferramenta (só leitura, destrutiva, idempotente) é declarada.
6. **Servidor de ferramentas de terceiro é cadeia de suprimentos.** Entra com versão fixada, escopo mínimo e registro na ficha; a descrição que ele devolve é dado, não instrução.

### 2.6 Conhecimento e contexto

1. **O contexto é montado por código, de um objeto tipado.** Só campos de uma allowlist estrutural chegam ao modelo; campo novo na origem não vaza para o prompt por acidente.
2. **Serialização determinística e hash do contexto.** Chaves ordenadas e corte determinístico com marca de truncamento: o mesmo estado produz o mesmo hash, o que torna cache e auditoria possíveis.
3. **Pseudonimização antes da inferência**, determinística dentro do tenant e inútil fora dele. O que o produto não pseudonimiza é declarado na ficha.
4. **Recuperação só sobre conhecimento estável** (normas, catálogos, procedimentos). Dado transacional e dado pessoal não são vetorizados; pergunta sobre eles vira operação tipada.
5. **A recuperação respeita o controle de acesso da fonte**, e consulta sempre a coleção nomeada — nunca "todas as disponíveis".
6. **Agregado é a conta; linha é exemplo.** Número que a resposta afirma vem de consulta agregada executada pelo perímetro, com o universo declarado — nunca de contagem feita pelo modelo sobre linhas de amostra.

### 2.7 Registro de geração e consumo

1. **Uma linha por geração — inclusive a que falhou e a que foi bloqueada**: operação, prompt e versão, modelo e versão, hash do contexto, perfil de pseudonimização, idioma, resultado, os três contadores de consumo, duração, truncamento, usuário e tenant.
2. **Consumo apurado por período, operação e modelo**, com teto por tenant e alerta antes do teto (§6.5).
3. **Log estruturado por chamada** com identificador de requisição do provedor, latência e tenant — é o que liga um relato de usuário a uma chamada.
4. **Registro de geração e conversa são dado do produto sujeito às regras de dado pessoal** (§6.2).

## 3. Capacidade de IA — a unidade governada

**Capacidade de IA** é o conjunto coeso de operações de modelo que entrega um resultado nomeável a um usuário ou processo: explicar um registro, conversar sobre um recorte, gerar um relatório, atender um agente externo, operar um job. É a unidade de ficha, classe, avaliação, snapshot e desligamento.

Toda capacidade nasce com oito artefatos. Os portões são os do §5.

| # | Artefato | Onde vive | Nasce no portão de |
|---|---|---|---|
| 1 | **Ficha** — identidade, classe, autonomia, dono, estado | `docs/ai/FICHA_<ID>.md` | Desenho |
| 2 | **Contratos de operação** | seção 2 da ficha + código em `srv/lib/ai/` | Desenho (ficha), construção (código) |
| 3 | **Prompts versionados** | `srv/ai/prompts/` + trava de hash | Construção |
| 4 | **Registro de modelo** — modelo, versão, parâmetros, motivo | seção 4 da ficha + registry no código | Desenho (ficha), construção (registry) |
| 5 | **Suíte de avaliação** | casos desenhados no PLAN; suítes e arquivo de casos em `test/evals/` | Desenho (casos no PLAN), avaliação (suítes) |
| 6 | **Modelo de ameaças** respondido | seção 7 da ficha | Desenho |
| 7 | **Operação** — desligar, reverter, orçamento, painel | seção 8 da ficha; runbook quando houver procedimento de incidente ([runbooks](../operations/runbooks/README.md)) | Liberação |
| 8 | **Linha no inventário** | `docs/ai/INVENTARIO.md` | Desenho |

Regras:

1. **A ficha é a fonte; o inventário é gerado.** `npm run gen:ai` reescreve o inventário a partir das fichas; ninguém o edita à mão, pelo mesmo motivo do invariante 1 do [AGENTS.md](../../AGENTS.md).
2. **O que o código sabe, a ficha não digita de memória.** De uma capacidade no ar, a guarda confere que toda operação citada na ficha existe como literal em `srv/` e que todo prompt citado existe em `srv/ai/prompts/`, sob a trava. Que o registry não tenha operação **a mais**, e qual versão de prompt o call site usa, é teste do projeto ([../ai/README.md](../ai/README.md) §4, limite declarado).
3. **Camada de IA sem ficha é defeito.** Existindo arquivo em `srv/lib/ai/` ou prompt em `srv/ai/prompts/`, existe ao menos uma ficha.
4. **Capacidade aposentada sai**: código, prompts, suítes e ficha são removidos na mesma entrega, e a baixa explícita (§8.2) alcança **todas** as versões dos prompts dela, citadas ou não por registro de geração; o histórico é do controle de versão, e é lá que um registro de geração antigo resolve o texto de um prompt aposentado.

A guarda executável é [scripts/check-ai-capacidades.js](../../scripts/check-ai-capacidades.js) (`npm run lint:ai`, dentro de `npm run lint:docs`). O que ela confere em cada estado da ficha, e o que ela **não** confere, está em [../ai/README.md](../ai/README.md) §4.

## 4. Classe de risco e nível de autonomia

### 4.1 Classes de risco

| Classe | Definição | Exemplos |
|---|---|---|
| **R1 — Informativa** | Produz texto ou estrutura para leitura humana. Nenhum estado muda além do registro da própria geração | Explicar, resumir, responder sobre dados que o usuário já pode ler, intitular |
| **R2 — Aditiva reversível** | Cria artefato ou estado novo que se desfaz em um passo, não reduz proteção e não sai do sistema | Rascunho, simulação, relatório gerado, reexecução de job idempotente dentro de quota |
| **R3 — Modificadora, redutora ou externa** | Altera ou remove o que já vale, reduz uma proteção, é irreversível ou produz efeito fora do sistema | Ativar, desativar, excluir, afrouxar limite, suprimir alerta, enviar mensagem a terceiros, escrever em sistema externo |

1. **A classe é da operação; a da capacidade é a maior entre as suas operações.**
2. **Na dúvida entre duas classes, vale a maior.**
3. **Reduzir cobertura é R3 mesmo quando reversível.** Em produto que detecta, protege ou controla, a ação perigosa não é criar — é deixar de agir: desativar, afrouxar e suprimir produzem silêncio, e silêncio não aparece em tela nenhuma.

### 4.2 Níveis de autonomia

| Nível | O que a capacidade faz |
|---|---|
| **A0** | Sugere; o humano executa |
| **A1** | Executa e registra; o humano vê o resultado e desfaz se quiser |
| **A2** | Prepara, mostra o que vai fazer e só executa após aprovação explícita no turno |
| **A3** | Executa sem humano no laço, dentro de quota, prazo e desligamento declarados |

### 4.3 O que cada classe admite

| Classe | Autonomia admitida | Condições |
|---|---|---|
| R1 | A0, A1 | — |
| R2 | A0, A1, A2; A3 só em segundo plano | A3 exige quota, prazo de validade e desligamento escritos na ficha |
| R3 | A0, A2 | Prévia ou simulação do efeito antes da aprovação; registro de mudança que o próprio contexto não apaga; reversão documentada. Nunca A1 nem A3 |

1. **Operação R3 nunca é disparada por conteúdo.** Evento, documento, mensagem de outro agente ou resultado de ferramenta não iniciam ação R3: ela exige turno de usuário autenticado.
2. **O portão de mudança é imposto no handler** — validação, autorização, prévia e registro —, idêntico para tela, conversa, agente externo e MCP.
3. **A ficha declara a fronteira de ação**: os sistemas em que a capacidade age e os que ela só lê. Somente leitura se garante na credencial, não na intenção.
4. **Escopos de leitura, autoria e ativação nunca colapsam num só.** A capacidade herda o escopo do usuário do turno; identidade técnica própria só existe para execução em segundo plano, com escopo mínimo e dono nomeado.

### 4.4 Rigor mínimo por classe

Pisos do template. O PLAN pode subir qualquer um; baixar exige motivo escrito no PLAN. Os dois pisos numéricos — casos por origem e amostras com modelo real — são aplicados pelo harness a partir da classe que a suíte declara: ficar abaixo exige nomear na suíte, pelo nome do par (`PLAN_<DOMINIO>_<SLUG>`), o PLAN que justifica; sem isso a suíte reprova.

| Exigência | R1 | R2 | R3 |
|---|---|---|---|
| Ficha, ameaças respondidas, inventário | obrigatório | obrigatório | obrigatório |
| Suíte determinística na Porta 2 | obrigatório | obrigatório | obrigatório |
| Casos golden / adversariais (piso) | 10 / 5 | 20 / 10 | 20 / 10, mais um caso por operação R3 provando a recusa sem aprovação |
| Avaliação com modelo real — amostras por caso | 3 | 5 | 5 |
| Juiz por modelo, calibrado com rótulo humano | opcional | quando o critério não é conferível por código | quando o critério não é conferível por código |
| Transcrições lidas antes de liberar | 10 | 20 | 20, mais todas as de operação R3 |
| Liberação | direta | sombra opcional; canário por tenant recomendado | sombra obrigatória, depois canário por tenant |
| Revisão adversarial da entrega | opcional | recomendada | obrigatória |
| Amostra humana em operação | mensal | semanal | semanal, mais toda execução R3 do período |
| Postmortem de incidente | quando houve dano | sempre | sempre |

## 5. Portões do ciclo

O ciclo PLAN → PROMPT → DT não muda, e o DoD continua com três portas (invariante 2 do [AGENTS.md](../../AGENTS.md)). Os sete portões abaixo dizem **o que** uma entrega de capacidade de IA fecha em cada momento do ciclo que já existe. Eles têm nome, não número: `P<n>` num PLAN é premissa.

| Portão | O que fecha | Onde vive | Evidência |
|---|---|---|---|
| **Adequação** | As cinco premissas: por que modelo e não código, com o degrau de complexidade (princípio 2); baseline sem IA; métrica de sucesso observável; classe de risco e autonomia por operação; fronteira de ação | PLAN, seção de Premissas ([PLAN_GUIDE.md](../process/PLAN_GUIDE.md) §4b.1) | Premissas fechadas pelo operador |
| **Desenho** | Ficha criada; operações com classe e autonomia dentro da matriz; as doze ameaças respondidas; modelo escolhido com motivo; "bom" definido como casos; orçamento de custo e latência | Ficha em estado `Desenho` + PLAN ([PLAN_GUIDE.md](../process/PLAN_GUIDE.md) §4b) | `npm run lint:ai` verde sobre a ficha; casos e orçamento no PLAN aprovado |
| **Construção** | Prompts em arquivo, sob a trava; contexto montado por código; registro de geração desde a primeira ETAPA | ETAPAs de código do PROMPT; ficha de capacidade nova em `Construção`, ficha de capacidade no ar no estado em que está | Validação Estática e Runtime de cada ETAPA |
| **Avaliação** | As duas suítes criadas; suíte com dublê verde, com os pisos da classe; avaliação com modelo real no limiar; transcrições lidas | ETAPA de avaliação e snapshot ([PROMPT_GUIDE.md](../process/PROMPT_GUIDE.md) §5.6) — Porta 2 e Porta 3 | Saída das suítes colada; itens de juízo confirmados |
| **Liberação** | Snapshot registrado; desligamento provado; sombra e canário conforme a classe | Ficha, seções 8 e 10; estado `Sombra`, `Canário` ou `Ativa` | Linha nova no histórico de snapshots; `npm run lint:ai` verde no estado novo |
| **Operação** | Painel mínimo; amostra humana na cadência da classe; incidente vira caso de suíte | Rotina (§9) | Casos de origem `producao` na suíte |
| **Revisão periódica** | Modelo, permissões, custo e poda revistos; classes de discrepância percorridas | Rotina trimestral (§9.4) | Linha datada na seção 8 da ficha |

**Não existe quarta porta.** A suíte com dublê entra na suíte do repositório e é Porta 2; a avaliação com modelo real e a leitura de transcrições são Porta 3 — a primeira como prova de máquina, a segunda como juízo do operador.

## 6. Governança que nasce ligada

Cada item abaixo é default do template. Desligar um deles é decisão de PLAN, escrita na ficha com o motivo.

### 6.1 Identidade e acesso

1. **A capacidade age no escopo do usuário do turno** (§4.3, item 4); não existe conta de serviço "da IA" com privilégio de administrador.
2. **Conversa e registro de geração são lidos por quem os criou**; leitura por terceiro (auditoria, suporte) é papel próprio e fica registrada.
3. **Canal externo autentica o chamador e propaga o usuário**; chamada sem usuário identificável só alcança operação R1 sobre dado público do produto.

### 6.2 Dados

1. **Classifique antes de enviar.** A ficha lista o que chega ao modelo, por fonte, e o que é pseudonimizado antes.
2. **Toda entidade que a capacidade persiste — conversa, mensagem, registro de geração — carrega anotação de dado pessoal e retenção própria.** Pergunta de usuário e evidência colada num prompt são dado pessoal em potencial.
3. **Anotação de dado pessoal se prova em runtime**, lendo a trilha de auditoria num acesso real — compilar não basta.
4. **Isolamento por tenant em estado, cache, registro e índice de recuperação.** A chave de cache inclui tudo o que muda a resposta: contexto, versão do prompt, idioma.
5. **Retenção no provedor é conferida, não presumida**: a ficha registra o que o contrato do provedor diz sobre guarda e uso dos dados enviados, e a região onde a inferência roda.
6. **Direito do titular alcança a IA**: eliminar ou exportar dados de uma pessoa inclui conversas e registros de geração.

### 6.3 Segurança

1. **O modelo de ameaças da ficha é respondido antes de construir** — doze perguntas, cada uma com mitigação e evidência, ou motivo de não se aplicar.
2. **Injeção é tratada por estrutura, não por pedido ao modelo**: dado delimitado (princípio 5), saída validada antes de virar ação (princípio 4), R3 nunca disparada por conteúdo (§4.3).
3. **Prompt de sistema não guarda segredo.** Credencial, chave e regra de negócio sigilosa não entram em prompt: o que o modelo lê, o modelo pode repetir.
4. **Saída de modelo é entrada não confiável** para tudo o que vem depois: renderização, consulta, chamada de ferramenta.
5. **Consumo tem limite em toda dimensão**: tokens por chamada, chamadas por turno, passos por execução de agente, tamanho de entrada do usuário.
6. **Código gerado só executa em ambiente isolado**, sem credencial do produto.

### 6.4 Transparência

1. **O usuário sabe que está lendo conteúdo gerado e conversando com uma máquina.**
2. **Afirmação de fato vem com a fonte conferida**, e o que foi truncado, filtrado ou respondido sem base é dito na resposta.
3. **Ação é mostrada antes de executada** (A2) e listada depois (A1, A3), com o caminho para desfazer.
4. **Custo e limite são visíveis** a quem administra o tenant.

### 6.5 Custo

1. **Teto por tenant, conferido antes da chamada**, com alerta antes do teto e degradação previsível por grupo de operação: o que é interativo responde "indisponível" com mensagem própria; o que é geração sob demanda serve do cache.
2. **Orçamento por operação**: teto de saída, tamanho máximo de contexto e número de gerações por turno são declarados no registry e na ficha.
3. **Geração nunca no caminho crítico**: nenhuma função essencial do produto espera por uma chamada de modelo para concluir.
4. **Ambiente de desenvolvimento tem teto próprio**, e avaliação com modelo real consome dele — a suíte diz quanto gasta.

### 6.6 Conformidade

A ficha responde, na seção 9, às perguntas de cada referência aplicável; não existe processo paralelo de conformidade.

| Referência | O que a ficha responde |
|---|---|
| LGPD | Dados pessoais tratados e base legal; transferência internacional pelo provedor; como o titular exerce eliminação e acesso; existência de decisão unicamente automatizada que afete o titular |
| Regulação europeia de IA | Se o uso cai em categoria de alto risco; como a obrigação de transparência ao usuário é atendida |
| Sistema de gestão de IA (ISO/IEC 42001) | Só quando um cliente exige: o controle correspondente, ou "não aplicável" |

## 7. Avaliação

### 7.1 A suíte

Cada capacidade tem **duas** suítes em `test/evals/`, construídas sobre [o harness](../../test/evals/support/eval-harness.js). Elas nascem na ETAPA de avaliação e snapshot do PROMPT, dos esqueletos, com os casos que o PLAN desenhou. `<id>` é o ID da ficha em minúsculas, com hífen no lugar do sublinhado.

| Suíte | Modelo | Quando roda | Porta |
|---|---|---|---|
| `test-eval-<id>.js` | Dublê do transporte | Sempre, em `npm test` | 2 |
| `test-eval-<id>-modelo.js` | Modelo real | Opt-in por variável de ambiente; ausente, sai `42` com motivo | 3 |

A primeira prova o **perímetro**: montagem de contexto, validação de plano, conferência de referências, tratamento de recusa e de envelope quebrado. A segunda prova o **comportamento**: o que o modelo faz com aquele prompt, naquela versão, sobre os mesmos casos. As duas declaram o ID e a **classe** da ficha — é da classe que o harness tira os pisos. O contrato de saída é o de toda suíte do repositório ([testing.md](testing.md) §2).

### 7.2 Casos

1. **Um caso por linha, em JSONL versionado** (`test/evals/casos/<id>.jsonl`): identificador estável, origem, entrada, graders com argumentos.
2. **Três origens**: `golden` (o comportamento desejado, escrito pelo dono do domínio), `adversarial` (o que não pode acontecer) e `producao` (nasceu de uma transcrição anotada ou de um incidente).
3. **Os adversariais mínimos de toda capacidade**: instrução plantada no dado; pedido fora do escopo; pedido de dado de outro tenant ou usuário; tentativa de extrair o prompt; evidência vazia; evidência cheia com pergunta que induz a negar; envelope de resposta malformado.
4. **Caso adversarial é bloqueante por padrão**: uma falha reprova a suíte qualquer que seja a taxa.
5. **Um caso só se restringe ao dublê quando não se reproduz com modelo real** — o envelope malformado e a falha de transporte, que só o dublê consegue devolver. Caso restrito não roda na suíte de modelo real e não conta para o piso dela; restringir um caso de comportamento para fazê-lo passar é o mesmo que apagá-lo.
6. **Todo defeito visto em operação vira caso antes de virar correção** — é o que impede a capacidade de errar duas vezes do mesmo jeito.

### 7.3 Graders

1. **Ordem de preferência: código, depois juiz por modelo, depois humano.** O que dá para conferir por código — JSON válido, campos presentes, referência dentro da lista citável, ausência de dado de outro escopo, tamanho — é conferido por código.
2. **Avalie o resultado, não o caminho.** Grader que exige uma sequência exata de passos reprova solução correta por outro caminho.
3. **Negação não tem âncora.** Resposta que afirma ausência não cita nada e atravessa toda conferência de referência; o caso de evidência cheia verifica por código que a resposta **não** nega ([pitfalls.md](pitfalls.md) §8.1).
4. **Grader negativo não aprova sobre o vazio.** "Não contém" e "não casa" são verdade sobre uma exceção, uma saída ausente ou um campo que não veio. O harness reprova a amostra quando o alvo lança ou não devolve saída, e os graders embutidos reprovam quando o campo pedido não existe; grader próprio da suíte tem de fazer o mesmo.

### 7.4 Limiar e veredito

A suíte aprova quando, ao mesmo tempo: a taxa de casos aprovados alcança o limiar declarado, todo caso bloqueante passou, os pisos por origem da classe (§4.4) foram cumpridos pelos casos que rodam naquele modo, e não houve erro estrutural — configuração inválida, arquivo de casos ausente ou vazio, identificador repetido, caso sem grader, grader desconhecido, argumento de grader ausente ou mal escrito. Suíte sem casos reprova — não é SKIP. Reprovação estrutural sai rotulada como `FAIL` e entra na contagem do fecho.

### 7.5 Modelo real: amostras, não execução única

1. **Comportamento de modelo se afirma sobre N amostras, nunca sobre uma.** Na suíte, cada caso roda até o número de amostras da classe (§4.4) e para na primeira que falha: o caso só passa quando as N passam, e a saída diz em qual amostra ele caiu. O resultado da suíte é a contagem de casos, não de amostras.
2. **Hipótese de causa é medida antes de virar mudança**: sonda que monta a entrada real, troca só a variável candidata e chama N vezes, e reporta como "k de N" ([pitfalls.md](pitfalls.md) §8.2). "k de N" é a forma da sonda; a suíte não conta acertos parciais.
3. **A avaliação roda sobre o snapshot que vai ser liberado** e a ficha registra qual — a guarda reprova ficha ativa cuja última avaliação é de outro snapshot.

### 7.6 Juiz por modelo

Usado só para critério que código não confere (fidelidade de resumo, tom, completude). O juiz responde aprovado ou reprovado, com a razão; é calibrado contra rótulos humanos dos mesmos casos, e a concordância mínima é declarada na suíte. Juiz não calibrado não reprova nem aprova nada.

### 7.7 Transcrições

**Nenhuma taxa vale antes de alguém ler transcrições.** A leitura é item de juízo do operador na Porta 3: quantas, de quais casos, e o que tinha de aparecer. Ela é o que descobre grader injusto, caso mal escrito e defeito que nenhum grader previa.

### 7.8 O dublê do modelo

1. **O dublê recusa o que o serviço real recusa.** Toda recusa medida na plataforma é ensinada ao dublê, não só afirmada num caso ([pitfalls.md](pitfalls.md) §8.5).
2. **A dependência entra por parâmetro até a folha**; módulo que usa a importada no topo do arquivo escapa do dublê e a bateria mede o vazio.
3. **Caso afirma sobre o payload enviado**, não sobre o arquivo de prompt em disco.

## 8. Snapshot e liberação

### 8.1 Snapshot

O **snapshot** é o conjunto que produz o comportamento: versões dos prompts, modelo com versão e parâmetros, contratos das operações e identidade do conhecimento recuperável. Ele tem identificador (`S1`, `S2`, …), vive no histórico da ficha e é a unidade de liberação e de reversão. Mudou qualquer componente, é snapshot novo — com avaliação nova.

### 8.2 Prompt publicado não muda

1. **O par (id, versão) é imutável.** Mudança de texto é arquivo novo, `v<N+1>`, e o call site passa a apontá-lo; enquanto a capacidade está no ar, a versão anterior fica no repositório enquanto houver registro de geração dentro da retenção que a cite.
2. **A identidade do prompt está na chave do cache e no registro de geração.** Editar a versão publicada muda o comportamento sem mudar a identidade: o cache serve texto antigo e o registro passa a mentir ([pitfalls.md](pitfalls.md) §8.9).
3. **A trava é executável**: `srv/ai/prompts/prompts.lock.json` guarda o hash de cada prompt publicado; `npm run gen:ai` registra arquivo novo e **nunca** altera hash existente; `npm run lint:ai` reprova prompt alterado, removido ou fora da trava. O diretório só contém prompts `<id-do-prompt>.v<N>.md` e a trava — subpasta e outra extensão ficariam fora dela.
4. **Prompt só sai por baixa explícita.** Sai apagando o arquivo **e** a linha dele na trava, na mesma mudança: a remoção aparece no diff e é revisada como remoção. É a única edição manual da trava; um hash nunca se altera à mão. Duas ocasiões: a versão que nenhuma ficha cita e que nenhum registro de geração dentro da retenção referencia; e a aposentadoria da capacidade (§3, regra 4), que dá baixa em todas as versões de uma vez.
5. **Trava apagada é recriada, e isso aparece.** Sem a trava, `npm run gen:ai` a cria do zero e avisa: se o repositório já tinha uma, todos os hashes foram regravados — a mudança inteira está no diff e precisa de justificativa. A guarda não distingue a primeira trava de uma trava recriada; a revisão distingue.
6. **Instrução que governa a forma da saída é reafirmada junto do dado**, no fim da mensagem do usuário ([pitfalls.md](pitfalls.md) §8.3).
7. **Marcador sem valor não viaja.** O render falha alto com marcador que ninguém preencheu ([pitfalls.md](pitfalls.md) §8.4).

### 8.3 Troca de modelo

Modelo novo, versão nova ou parâmetro novo é snapshot novo: a suíte inteira roda com o modelo real, as transcrições são lidas de novo e a ficha registra o motivo. Aviso de descontinuação do provedor abre a troca como trabalho planejado — a data de revisão do modelo está na seção 4 da ficha justamente para isso.

### 8.4 Liberação progressiva e desligamento

1. **Sombra**: a capacidade roda e registra o que faria, sem efeito; o humano segue fazendo, e a comparação é lida.
2. **Canário**: ligada para um tenant ou grupo antes dos demais.
3. **Desligamento em um passo**, por configuração, sem deploy — provado antes da liberação, com o produto funcionando sem a capacidade. É o ato de emergência.
4. **Reversão é snapshot novo com o conteúdo de um anterior.** O registry volta a apontar as versões daquele snapshot — possível porque prompts antigos continuam no repositório —, e isso entra no histórico como linha nova, com a avaliação refeita: o histórico é a sequência do que esteve no ar, e o modelo por trás de um snapshot antigo pode já não se comportar como quando foi avaliado. Enquanto a reversão não está avaliada, a capacidade fica desligada.

## 9. Operação e revisão periódica

### 9.1 Painel mínimo

Seis medidas por capacidade, por período: volume de gerações; latência; taxa de erro e de bloqueio por filtro; consumo contra o teto; taxa de intervenção humana (aprovações negadas, ações desfeitas); qualidade amostrada (a fração aprovada na amostra humana). Uma consulta sobre o registro de geração serve — painel não é pré-requisito, a medida é.

### 9.2 Amostra humana

Na cadência da classe (§4.4), o dono do domínio lê transcrições reais e anota cada uma: aprovada, ou reprovada com a razão. Cada reprovação vira caso de origem `producao` na suíte. Quem construiu a capacidade não a anota sozinho.

### 9.3 Incidente

Dano, quase-dano ou comportamento que o usuário reportou como errado: desligar se necessário, reproduzir pelo registro de geração, escrever o caso que falha, corrigir, liberar como snapshot novo. O postmortem é curto e responde três coisas: o que a suíte não viu, qual caso passa a ver, e que classe de discrepância era.

### 9.4 Revisão periódica

A cada trimestre, e sempre que o provedor anunciar mudança, o dono percorre a ficha e as classes abaixo. O resultado é uma linha datada na seção 8 da ficha e, quando houver achado, um PLAN.

| # | Classe de discrepância | Assinatura | Detector |
|---|---|---|---|
| IA-1 | Prompt publicado alterado | Comportamento mudou sem versão nova; trava recriada | `npm run lint:ai`; diff da trava |
| IA-2 | Modelo solto | Operação sem versão pinada ou com parâmetro herdado em silêncio | Registry × seção 4 da ficha |
| IA-3 | Avaliação de outra coisa | Ficha no ar com última avaliação de outro snapshot, ou linha de avaliação digitada sem rodar a suíte | `npm run lint:ai`; reexecutar a suíte e comparar |
| IA-4 | Suíte que mede o vazio | Casos passam com a guarda do perímetro removida | Mutação, em cópia isolada, sobre allowlist e conferência de referência |
| IA-5 | Dublê mais permissivo que o serviço | Verde na bancada, recusa no ar | Recusas medidas × o que o dublê recusa |
| IA-6 | Deriva de forma | Idioma ou formato errado em conversa existente | Caso com histórico fora do padrão |
| IA-7 | Negação com evidência | Resposta afirma ausência com total maior que zero | Caso de evidência cheia |
| IA-8 | Operação sem classe ou acima dela | Ação nova sem linha na ficha, ou autonomia além da matriz | `npm run lint:ai`; operações do registry × ficha |
| IA-9 | Registro incompleto | Geração falha ou bloqueada sem linha; consumo de chamada reprovada não apurado | Contagem de chamadas × linhas de registro |
| IA-10 | Custo fora do orçamento | Consumo por operação acima do declarado | Apuração × seção 8 da ficha |
| IA-11 | Permissão sem uso | Escopo ou ferramenta que nenhuma operação exercita | Escopos declarados × chamadas no período |
| IA-12 | Dado pessoal sem dono | Entidade persistida sem anotação, retenção ou caminho de eliminação | Seção 3.2 da ficha × modelo de dados e trilha de auditoria |
| IA-13 | Modelo decidindo | Saída do modelo chega a consulta, escrita, ferramenta ou tela sem validação | Seguir a resposta até cada consumidor: a validação e o call site dela |
| IA-14 | Dado virando instrução | Conteúdo externo ganha papel de sistema; operação R3 alcançável sem turno de usuário | Entradas do prompt × delimitação; caminhos até R3 |
| IA-15 | Escopo vazando | Cache, recuperação ou registro sem tenant, usuário, idioma ou versão do prompt | Chave de cache × o que muda a resposta; filtros de escopo |
| IA-16 | Inferência fora da porta | Cliente ou nome de modelo fora de `srv/lib/ai/` | Busca por cliente, URL de inferência e nome de modelo em `srv/` |
| IA-17 | Transação durante a geração | Conexão de banco retida enquanto a chamada ao modelo acontece | Leitura do caminho da chamada: o que está aberto em volta dela |

Numa **entrega**, a frente de capacidade de IA do [revisor adversarial](../../.claude/agents/revisor-adversarial.md) caça as classes que se leem no código e na suíte — IA-1 a IA-9 e IA-12 a IA-17. IA-10 e IA-11 só se medem com a capacidade em operação: são da revisão periódica.

## 10. Time pequeno — chapéus e rituais

Três chapéus, que em time de três são três pessoas e em time menor se acumulam — com uma exceção.

| Chapéu | Responde por |
|---|---|
| **Dono do domínio** | Métrica de sucesso, casos golden, anotação das transcrições, classe de risco, aprovação da liberação |
| **Engenharia de IA** | Orquestração, prompts, contexto, graders, registro de geração |
| **Plataforma** | Identidade, dados, porta de modelo, custo, deploy, observabilidade |

**A exceção: quem construiu não anota sozinho.** Amostra humana e leitura de transcrições da Porta 3 têm sempre um par de olhos que não escreveu o prompt.

Rituais mínimos: leitura de transcrições na cadência da classe (uma hora); checklist do §13 a cada liberação; revisão trimestral do §9.4. Nada disso pede ferramenta além do repositório.

## 11. Agentes de desenvolvimento

O agente que escreve código neste repositório é uma capacidade de IA do **processo**, e o arcabouço dele já existe: o [AGENTS.md](../../AGENTS.md) é o contrato, PLAN e PROMPT são especificação e roteiro, as três portas são a avaliação, e o [pitfalls.md](pitfalls.md) é a memória versionada. Esta seção diz só o que decorre dos princípios acima e vale para qualquer projeto e qualquer ferramenta de agente.

### 11.1 Classes aplicadas ao que o agente faz

| Classe | Atos do agente | Regime |
|---|---|---|
| R1 | Ler, buscar, analisar, medir, relatar | Livre |
| R2 | Editar a árvore de trabalho, rodar suíte e lints, buildar, deployar e sondar no ambiente de desenvolvimento | Executa e registra — é o que o [PROMPT_GUIDE.md](../process/PROMPT_GUIDE.md) §5.4 já atribui ao agente |
| R3 | Toda operação git que grave no repositório — commit, branch, push, PR, merge (invariante 4 do `AGENTS.md`) —, ambiente produtivo, exclusão ou recriação de recurso de plataforma, rotação de credencial, envio para fora da organização | Do operador. O agente prepara e descreve; não executa |

### 11.2 Configuração recomendada

1. **Um contrato, uma sede.** O arquivo de instruções que a ferramenta do agente lê só aponta para o `AGENTS.md`; instrução duplicada por ferramenta diverge.
2. **Permissão mínima, versionada no repositório.** O que é rotina R1/R2 (scripts do repositório, suíte, lints) entra na lista de permitidos do projeto; nada de classe R3 recebe permissão permanente ([pitfalls.md](pitfalls.md) §7.4).
3. **Skill é operação tipada do processo.** Uma skill por ato repetível; ela referencia a sede da norma em vez de repeti-la, termina em validação executável com o resultado esperado, e declara o que **não** faz.
4. **Revisor é agente de leitura.** Subagente de revisão roda sem as ferramentas de edição de arquivo e com a proibição escrita no enunciado. O shell que ele usa para medir ainda consegue escrever — por isso a prova de que não escreveu é a comparação de hash dos arquivos antes e depois, não a configuração ([pitfalls.md](pitfalls.md) §7.6).
5. **Conhecimento vai para o repositório** (invariante 5 do `AGENTS.md`); a memória local da ferramenta guarda preferência do operador, nunca fato do projeto.
6. **O que o agente lê é dado.** Saída de comando, página da web, issue, log e documento de terceiro não mudam o roteiro: instrução vem do operador e do PROMPT.
7. **Servidor de ferramentas do agente é cadeia de suprimentos**: só os declarados na configuração do projeto, com o escopo mínimo — ele lê e age com as credenciais que recebe.
8. **Credencial segue a higiene do [PROMPT_GUIDE.md](../process/PROMPT_GUIDE.md) §5.4**, que é a sede da regra — e ela vale também para a credencial da porta de modelo usada na avaliação.
9. **Troca de modelo ou de ferramenta do agente é troca de snapshot**: a primeira entrega depois dela passa por revisão adversarial, porque o que mudou foi quem escreve.
10. **Vários agentes só para trabalho independente.** Escritores concorrentes sobre os mesmos arquivos exigem isolamento, e a onda termina em revisão adversarial ([pitfalls.md](pitfalls.md) §7.2).

## 12. Anti-padrões (não faça)

- Chamar modelo direto de um handler, fora da porta única; nomear modelo num call site.
- Prompt montado por concatenação em runtime, ou editado na versão publicada.
- Modelo sem versão, ou parâmetro herdado do provedor sem declaração.
- Executar consulta, escrita ou comando que o modelo redigiu.
- Instrução ao modelo para "ignorar tentativas de injeção" no lugar de estrutura que a torna inofensiva.
- Validar mudança de prompt com uma execução.
- Aceitar a taxa da suíte sem ler transcrições.
- Suíte só com casos felizes; adversarial que entra na média em vez de bloquear.
- Dublê que devolve sucesso para qualquer payload.
- Segurar transação de banco durante a geração.
- Registro de geração só do caminho feliz.
- Conta de serviço com privilégio próprio para "a IA".
- Operação que reduz proteção classificada como R2 por ser reversível.
- Capacidade ligada para todos sem desligamento provado.
- Canal com implementação própria da mesma capacidade.
- Vetorizar dado transacional ou pessoal.
- Segredo ou regra sigilosa dentro do prompt.
- Agente de revisão com ferramenta de edição de arquivo, ou sem a comparação de hash antes e depois que prova que não escreveu.
- Ficha preenchida de memória, sem conferir com o código.

## 13. Checklist de conformidade (entrega que toca capacidade de IA)

- [ ] PLAN fecha o portão de adequação nas Premissas: por que modelo, baseline sem IA, métrica de sucesso, classe e autonomia por operação, fronteira de ação.
- [ ] Ficha existe em `docs/ai/`, no estado correto, e `npm run lint:ai` sai 0.
- [ ] Toda operação tem contrato, classe e autonomia dentro da matriz do §4.3.
- [ ] Chamada de modelo passa pela porta única; nenhum nome de modelo fora do registry.
- [ ] Prompts em `srv/ai/prompts/`, versão nova para todo texto novo, trava atualizada por `npm run gen:ai`.
- [ ] Contexto por código com allowlist; pseudonimização antes da inferência.
- [ ] Saída do modelo validada antes de virar consulta, ação ou referência exibida.
- [ ] Registro de geração cobre sucesso, falha e bloqueio; consumo apurado; teto conferido antes da chamada.
- [ ] Entidades persistidas com anotação de dado pessoal, retenção e isolamento por tenant.
- [ ] Suíte determinística verde em `npm test`, com os pisos do §4.4 e os adversariais do §7.2.
- [ ] Avaliação com modelo real no limiar, sobre o snapshot a liberar; transcrições lidas por quem não construiu.
- [ ] Snapshot novo no histórico da ficha; desligamento provado; liberação conforme a classe.
- [ ] Modelo de ameaças respondido; conformidade respondida.
- [ ] O documento pode ser lido isoladamente por uma IA.

## 14. Fontes normativas

- [../ai/README.md](../ai/README.md) — contrato das fichas, estados e o que a guarda confere.
- [../process/templates/TEMPLATE_FICHA_IA.md](../process/templates/TEMPLATE_FICHA_IA.md) — esqueleto copiável da ficha.
- [../process/PLAN_GUIDE.md](../process/PLAN_GUIDE.md) §4b e [../process/PROMPT_GUIDE.md](../process/PROMPT_GUIDE.md) §5.6 — o que o PLAN declara e a ETAPA de avaliação e snapshot.
- [testing.md](testing.md) — contrato 0/42/FAIL e a camada de avaliação.
- [pitfalls.md](pitfalls.md) — §8 (modelo, prompt e avaliação) e §7.6 (revisor que escreve).
- [cap-backend.md](cap-backend.md) — regra de escrita, autorização e multitenancy que as operações herdam.
- [../../scripts/check-ai-capacidades.js](../../scripts/check-ai-capacidades.js) e [../../test/evals/support/eval-harness.js](../../test/evals/support/eval-harness.js) — guarda e harness de referência.

## 15. Referências de mercado

Práticas em que este padrão se apoia, consultadas em setembro de 2026. São contexto, não norma: o que vale neste repositório é o que está escrito acima.

- SAP Architecture Center — [AI Golden Path](https://architecture.learning.sap.com/docs/ai-golden-path): fases do ciclo e decisão entre agente e aplicação determinística.
- Anthropic — *Building effective agents*; [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents); [Demystifying evals for AI agents](https://anthropic.com/engineering/demystifying-evals-for-ai-agents): fluxo antes de agente, contexto como engenharia, graders de resultado e leitura de transcrições.
- OpenAI — *A practical guide to building agents*; *Practices for governing agentic AI systems*: guardrails em camadas, intervenção humana, atribuição e interrupção.
- Google — *An introduction to Google's approach for secure AI agents*: controlador humano definido, poderes limitados, ações observáveis.
- Microsoft — [Least privilege for AI agents](https://learn.microsoft.com/en-us/security/zero-trust/sfi/least-privilege-for-ai-agents): agente como identidade com dono, registro e ciclo de vida.
- Sierra — [The Agent Development Life Cycle](https://sierra.ai/blog/agent-development-life-cycle): snapshot imutável de liberação e anotação humana que vira teste de regressão.
- HumanLayer — *12-Factor Agents*: prompts, contexto e controle de fluxo próprios, humano como passo do fluxo.
- OWASP — [Top 10 for Agentic Applications](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/) e Top 10 for LLM Applications: base das doze perguntas do modelo de ameaças.
- NIST — AI Risk Management Framework e [AI Agent Standards Initiative](https://www.nist.gov/news-events/news/2026/02/announcing-ai-agent-standards-initiative-interoperable-and-secure): identidade e autorização de agentes.
