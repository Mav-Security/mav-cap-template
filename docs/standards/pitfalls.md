# Armadilhas conhecidas (pitfalls)

Catálogo versionado das armadilhas genéricas de CAP, PostgreSQL, Cloud Foundry/BTP, UI5 e processo — cada item no formato Sintoma → Causa → Regra prática.

## 1. Como usar este catálogo

Este arquivo é a memória técnica versionada do projeto. Todo conhecimento descoberto durante a execução — contrato de biblioteca, comportamento de framework, mania de driver, defeito de processo — é registrado **aqui**, no mesmo PR que o contornou, e nunca apenas na memória local de quem depurou (humano ou agente de IA). Consulte-o **antes** de depurar um sintoma que pareça familiar e **antes** de escrever código que toque SQL cru, deploy, build de front-end ou bibliotecas externas.

Formato fixo de cada item:

- **Sintoma** — o que se observa (log, tela, saída de comando).
- **Causa** — o mecanismo real por trás do comportamento.
- **Regra prática** — o que fazer (e o que nunca fazer), de forma verificável.

Para acrescentar um item novo, siga a §8. Os itens estão agrupados por tema: CAP runtime (§2), banco e SQL (§3), deploy CF/BTP (§4), UI5 (§5), testes (§6) e processo (§7).

## 2. CAP runtime

### 2.1 `$top` acima do limite é cortado em silêncio (com `@odata.nextLink`)

- **Sintoma:** uma leitura OData devolve exatamente o valor do limite do servidor (tipicamente 1000 linhas) e os registros excedentes "somem" sem nenhum erro.
- **Causa:** o CAP aplica `cds.env.query.limit.max` a qualquer `$top` maior que ele: devolve só a primeira página mais um `@odata.nextLink`, sem sinalizar truncamento. O `nextLink` vem **relativo à entity set** (sem o prefixo do serviço).
- **Regra prática:** nunca assuma que `$top=N` devolve N linhas. Qualquer leitura potencialmente maior que o limite segue o `@odata.nextLink` em laço com teto de páginas; ao montar a URL da próxima página, prefixe o caminho do serviço quando o link não começar com `/` nem `http`. Verifique o limite vigente com `node -e "console.log(require('@sap/cds').env.query.limit)"` na raiz do projeto. Efeito típico na interface: item 5.5.

### 2.2 Override parcial da configuração de pool serializa o serviço inteiro

- **Sintoma:** `TimeoutError: ResourceRequest timed out` sob carga; requisições enfileiradas; uma transação pinada trava o serviço todo.
- **Causa:** um override **parcial** de `cds.requires.db.[production].pool` **substitui** o objeto inteiro — as chaves omitidas não são herdadas e o pool volta ao default `max: 1`. Além disso, o `acquireTimeoutMillis` default (1000 ms) é curto demais para handshake TLS ou conexão via túnel.
- **Regra prática:** ao customizar o pool, declare o objeto completo (por exemplo `{ min: 0, max: 5, acquireTimeoutMillis: 10000 }`). Confira a configuração **efetiva** em runtime (`cds.env.requires.db`), não a intenção escrita no `package.json`.

### 2.3 Biblioteca externa que "nunca lança": sucesso sem evidência positiva é falso sucesso

- **Sintoma:** operação de saída (e-mail, webhook, chamada a API externa) marcada como enviada/concluída no banco, mas nada chegou ao destino — e nenhum erro nos logs.
- **Causa:** várias bibliotecas cliente capturam o erro de protocolo internamente e **resolvem** a Promise normalmente (exemplo real: `@sap-cloud-sdk/mail-client` v3 resolve com `[{ response, rejected }]` mesmo em erro SMTP 535/550). Um `try/catch` nunca dispara, e o código carimba sucesso por **ausência de exceção**.
- **Regra prática:** sucesso exige evidência **positiva** do contrato de retorno — identificador real devolvido pelo provedor (por exemplo `messageId`), lista `accepted` não-vazia, status 2xx do corpo. Confira o contrato de retorno da biblioteca **na fonte** (`node_modules`) antes de confiar nele — é uma das Diretivas fixas do [PROMPT_GUIDE](../process/PROMPT_GUIDE.md). Persista o identificador do provedor junto ao registro: ele é o discriminador entre entrega real e falso sucesso.

### 2.4 Contratos de framework mudam entre versões — ancore em chaves, não em texto

- **Sintoma:** após upgrade de dependência, testes quebram assertando mensagens de erro (texto mudou de idioma) ou assinaturas de API (`req.reject` deixou de aceitar argumentos posicionais).
- **Causa:** entre versões, o CAP mudou `req.reject(code, msg, target)` para `req.reject({ code, status, message, target })` e o bundle i18n default mudou de idioma. Asserts ancorados em prosa quebram sem defeito real.
- **Regra prática:** asserts ancoram na **chave** i18n e em códigos estáveis do [contrato de erro](../api/00_Contrato_de_Erro.md), nunca no texto da mensagem. Toda premissa de framework se verifica contra o código real da versão instalada, não contra a lembrança da versão anterior.

### 2.5 Comentário herdado promete escopo automático que não existe

- **Sintoma:** uma leitura sem filtro devolve dados de outros clientes/escopos; o comentário ao lado do código jura que "o backend injeta o filtro automaticamente".
- **Causa:** código clonado de outro serviço trouxe o comentário junto — mas o serviço de destino registra os handlers **sem** o escopo automático. O comentário descreve o serviço de origem, não o que executa.
- **Regra prática:** comentário sobre escopo/segurança é suspeito até prova no **ponto de registro do handler**. Toda leitura de entidade escopada exige filtro provado no código que executa. Em revisão, faça grep pelo registro real em vez de aceitar o comentário.

### 2.6 Configuração via variável de ambiente pode ser normalizada e ignorada

- **Sintoma:** uma opção configurada por variável de ambiente (por exemplo SSL do banco) não tem efeito nenhum, sem erro.
- **Causa:** o CAP normaliza chaves compostas de env vars para minúsculas ao materializá-las (`REJECTUNAUTHORIZED` → `rejectunauthorized`), e o driver espera a chave em camelCase — a opção nunca chega a quem a consome.
- **Regra prática:** opções sensíveis a caixa entram por perfil no `package.json` ou por configuração programática (preload), não por env var composta. Sempre valide a configuração **efetiva** com `cds.env` em runtime.

## 3. Banco de dados e SQL

### 3.1 SQL cru devolve colunas em minúsculas

- **Sintoma:** `r.ID` é `undefined` ao consumir linhas vindas de SQL cru; um `UPDATE ... WHERE ID = ANY(...)` afeta 0 linhas; registros ficam presos em estado intermediário aos milhares, sem nenhum erro.
- **Causa:** o PostgreSQL dobra identificadores não-quotados para **minúsculas** — `SELECT *` e `RETURNING *` devolvem a coluna como `id`, nunca `ID`. O mapeamento camelCase do CDS vale **somente** para CDS QL, não para o que passa por `db.run` cru.
- **Regra prática:** consuma linhas de SQL cru pela chave minúscula, ou normalize na fronteira (padrão defensivo `row.id ?? row.ID` de forma aditiva). Stubs de teste devem **emular o lowercasing** do driver — senão o teste passa e a produção quebra (item 6.3).

### 3.2 Contrato de retorno de `db.run` para DML: `{changes}`, e as rows são descartadas

- **Sintoma:** `INSERT ... RETURNING id` via `db.run` nunca devolve o id; `r.rowCount` de UPDATE/DELETE cru é sempre `undefined`; guardas baseadas em "linhas afetadas" nunca disparam.
- **Causa:** o `@cap-js/db-service` só roteia para "consulta com resultado" o SQL que começa com `SELECT|WITH|CALL`; todo o resto cai no caminho de execução, que no adapter Postgres retorna `{ changes: rowCount }` e **descarta as rows — mesmo com RETURNING**. (Detalhe traiçoeiro: `WITH ... UPDATE ... RETURNING` devolve rows, porque começa com WITH.)
- **Regra prática:** para contagem de afetados use o compat `typeof r === 'number' ? r : (r?.changes ?? r?.rowCount ?? 0)`. Para "INSERT-or-fetch", use `ON CONFLICT DO NOTHING` (sem RETURNING) seguido de `SELECT` do id real. Nunca dependa de RETURNING em DML cru via `db.run`.

### 3.3 Array como primeiro bind vira execução em lote (batch)

- **Sintoma:** erro `bind message supplies N parameters, but prepared statement requires 1` — ou a query executa N vezes sem você pedir.
- **Causa:** `db.run(sql, [array])` com um array na primeira posição é interpretado como **batch** (executemany): cada elemento vira o conjunto de parâmetros de uma execução separada.
- **Regra prática:** com `= ANY($n)`, garanta um **escalar** como primeiro parâmetro (`[escalar, array]`); ou use subquery `IN (SELECT ...)`; ou expanda `IN ($1,$2,...)` com o array achatado.

### 3.4 Lacuna na numeração de placeholders

- **Sintoma:** `could not determine data type of parameter $3`, mesmo com a quantidade certa de binds.
- **Causa:** a numeração dos placeholders tem lacuna (`$1, $2, $4`). Uma checagem do tipo `max === nBinds` não detecta o problema.
- **Regra prática:** valide que o conjunto de `$n` usados na query é exatamente a sequência `1..max`, sem buracos.

### 3.5 Fallback de contagem mascara UPDATE de 0 linhas

- **Sintoma:** um processamento em lote reporta "N de N processados" indefinidamente, mas os dados nunca mudam de estado.
- **Causa:** um helper de contagem com fallback (`extractRowCount(result, ids.length)`) reporta **sucesso total** quando não sabe interpretar o retorno do driver — um UPDATE que afetou 0 linhas (por causa dos itens 3.1/3.2, tipicamente) vira "sucesso de N".
- **Regra prática:** contagem de afetados vem do driver ou é **erro explícito**. Fallback com o tamanho do lote é proibido: mascara defeitos por meses. Logue e trate divergência entre esperado e afetado (`stale-finish`) como falha.

### 3.6 Advisory lock de sessão vaza entre conexões do pool

- **Sintoma:** exclusão mútua intermitentemente furada; unlock retornando `false`; dois processos dentro da mesma seção crítica.
- **Causa:** advisory lock de **sessão** adquirido através de um pool de conexões vaza — a conexão que fez o lock volta ao pool, e o unlock pode sair por **outra** conexão.
- **Regra prática:** use lock **transacional** (`pg_try_advisory_xact_lock`) numa transação dedicada que dura exatamente a seção crítica. Nunca lock de sessão através de pool.

### 3.7 DDL sob carga e DELETE em massa sem índice de apoio

- **Sintoma:** `CREATE INDEX`/`ALTER` pendura e, atrás dele, todos os escritores enfileiram; expurgos/DELETEs em massa levam dezenas de segundos.
- **Causa:** DDL espera lock exclusivo e forma fila na frente de transações longas; DELETE com predicado sem índice de apoio faz seq scan da tabela inteira a cada chamada.
- **Regra prática:** DDL em tabela quente roda com `SET lock_timeout` curto + retry. Meça expurgos com `EXPLAIN ANALYZE` e crie índice de apoio para as colunas do predicado antes de ligar rotinas periódicas de limpeza.

## 4. Deploy e operação em Cloud Foundry/BTP

### 4.1 Backend roda de `gen/srv` buildado — `cf restage` não pega edição em `srv/`

- **Sintoma:** correção feita em `srv/` não aparece no ambiente; o app continua exibindo o comportamento (ou a mensagem de erro) da versão antiga, mesmo após `cf restage`.
- **Causa:** os módulos do `mta.yaml` deployam de `gen/srv` — artefato do `cds build --production`, gitignored — e não de `srv/`. Um `cf restage` reusa o droplet com o `gen/` velho.
- **Regra prática:** edição em `srv/` só tem efeito após rebuild + deploy: `rm -rf gen mta_archives`, `mbt build`, `cf deploy mta_archives/*.mtar` (em Windows, prefira os scripts npm equivalentes). Em suspeita de defasagem, compare o fonte em `srv/` com a cópia dentro de `gen/srv/` **antes** de depurar "o bug que já foi corrigido". Paralelo no front-end: item 5.1.

### 4.2 Redeploy rotaciona credenciais de serviço e derruba túneis

- **Sintoma:** scripts e túneis que funcionavam quebram logo após um deploy — autenticação recusada no banco, sessão SSH morta.
- **Causa:** o deploy **rebinda** os serviços do módulo: credenciais de binding (usuário/senha do banco, chaves) rotacionam, e o restart do app derruba túneis e sessões abertas.
- **Regra prática:** nunca persista credenciais de binding entre deploys. Após cada deploy: re-extraia as credenciais (`cf env <app>`) e reabra os túneis. Scripts de diagnóstico leem as credenciais na hora — e apagam qualquer arquivo temporário de credenciais ao terminar (é senha em texto plano).

### 4.3 Módulo novo sem binding falha em loop

- **Sintoma:** um módulo novo (ou recém-separado de outro) falha repetidamente em runtime — "Failed to load destination", serviço não encontrado — enquanto os módulos irmãos funcionam com o mesmo código.
- **Causa:** o módulo consome um serviço (destination, connectivity, banco) que não foi declarado nos `requires` **dele** no `mta.yaml`. Bindings não são herdados entre módulos.
- **Regra prática:** ao criar ou clonar um módulo, revise os `requires` um a um contra o que o código realmente consome. Após o deploy, valide com `cf env <app>` que todos os serviços esperados aparecem em `VCAP_SERVICES`. Correção imediata sem redeploy: `cf bind-service` + restage — e corrija o `mta.yaml` na sequência.

### 4.4 Plano de serviço BTP indisponível na sua região

- **Sintoma:** o entitlement existe, mas o binding é rejeitado pelo broker; ou, com o plano alternativo, os endpoints que a biblioteca usa retornam 404.
- **Causa:** alguns planos de serviço BTP só estão habilitados em regiões centrais (por exemplo EU10/US10); o plano alternativo bindable pode expor uma **API diferente** da que o plugin/biblioteca espera.
- **Regra prática:** valide a disponibilidade do plano **na região alvo** antes de arquitetar em cima dele. Se adotar plano alternativo, confira se o contrato de API é o mesmo que a biblioteca consome — pode exigir implementação custom ou pedido de enablement à SAP (canal comercial).

### 4.5 Diga o ambiente pelo `cf target`, não pelo título do documento

- **Sintoma:** "correção validada em produção" que nunca tocou produção; janela de manutenção calculada para o ambiente errado.
- **Causa:** documento ou manual chamando de "produção" um procedimento cujo target real é org/space de desenvolvimento.
- **Regra prática:** antes de afirmar o ambiente em qualquer diagnóstico ou documento, rode `cf target` e nomeie org/space reais. O ambiente é o que o target diz, não o que o título do manual diz.

### 4.6 A saída de `cf env` não é JSON puro

- **Sintoma:** parser de credenciais quebra ao ler a saída de `cf env`.
- **Causa:** o `cf env` imprime `VCAP_SERVICES: {` sem aspas na raiz — o todo não é JSON válido.
- **Regra prática:** extraia o bloco por casamento de chaves (brace-match) ou use `cf curl`/plugin `copyenv`; não jogue a saída inteira num `JSON.parse`.

## 5. UI5/Fiori

### 5.1 Apps são servidos de `dist/` — editar `webapp/` exige rebuild

- **Sintoma:** correção feita em `webapp/` não aparece no navegador; o usuário continua vendo o bug antigo.
- **Causa:** os apps rodam a partir do `dist/` buildado — o `Component-preload.js` empacota views e fragments. Editar `webapp/` não tem efeito até regenerar o `dist/`; e o preload antigo ainda pode ficar em cache do navegador.
- **Regra prática:** após editar qualquer `webapp/`, rebuilde o `dist/` **real** do app (`ui5 build --clean-dest --dest dist`, ou o `npm run build` do app) antes de considerar a mudança concluída. Nunca valide buildando para uma pasta descartável. Após o rebuild, hard-refresh no navegador. Pipeline completo em [ui5-frontend.md](ui5-frontend.md).

### 5.2 `setFilterFunction` substitui o filtro default do ComboBox por completo

- **Sintoma:** um recurso nativo do ComboBox (busca pelo texto secundário, por exemplo) para de funcionar apenas nas telas que instalam filtro custom.
- **Causa:** `setFilterFunction` **substitui** o filtro default do UI5 inteiro — o default é o único que considera `getAdditionalText()` e o terceiro argumento (`bFilterSecondaryValues`); o custom precisa reimplementar tudo que quiser manter.
- **Regra prática:** um filtro custom de ComboBox/MultiComboBox honra a assinatura completa `(sValue, oItem, bFilterSecondaryValues)`. Se o filtro for padronizado num BaseController para todos os campos da view, documente esse comportamento herdado e teste os recursos nativos que dependiam do default.

### 5.3 Controle embrulhado em contêiner perde a associação com o Label

- **Sintoma:** clicar no rótulo do formulário não foca o campo; leitores de tela não anunciam o rótulo nem a obrigatoriedade (`aria-labelledby`/`aria-required` ausentes).
- **Causa:** em um SimpleForm, embrulhar o controle num contêiner (por exemplo VBox) quebra a associação implícita Label→controle.
- **Regra prática:** quando o campo não for filho direto do form, declare `labelFor` explícito no Label.

### 5.4 A rota efetiva é a do approuter standalone

- **Sintoma:** convicção de que "o app chama a rota errada" (ou de que a rota nem existe), mas em runtime tudo funciona — ou o inverso.
- **Causa:** quando o approuter é standalone, o `xs-app.json` **dele** é o que vale em runtime, incluindo rewrites e aliases de rota; os `xs-app.json` de cada app são ignorados nesse modo.
- **Regra prática:** antes de reportar defeito de rota, confira a tabela de rotas do approuter efetivo. A URL montada pelo app se julga contra ela. Defeito real é chamar um recurso que **não existe** no serviço de destino — não usar um alias que o approuter reescreve.

### 5.5 Lista "perdendo registros" na tela: cheque o corte de `$top` antes do filtro

- **Sintoma:** uma tabela/lista deixa de mostrar registros que existem no banco; a suspeita cai no `$filter`.
- **Causa:** o controller pede `$top` alto e lê apenas `data.value` — o servidor corta no limite (item 2.1) e a tela trunca em silêncio.
- **Regra prática:** ao auditar tela que "perde registros", verifique o corte de `$top` **antes** de suspeitar do filtro. A correção é um helper de paginação que segue `@odata.nextLink` em laço com teto de páginas — e ela só chega ao usuário após o rebuild do `dist/` (item 5.1).

## 6. Testes e validação

### 6.1 Suíte unit roda com `node` puro — runner configurável injeta mocks globais

- **Sintoma:** FAILs "impossíveis" na suíte unitária — uma dependência resolve valor errado, uma camada inteira é pulada — que não se reproduzem executando o arquivo diretamente.
- **Causa:** rodar a suíte unit com um runner que lê arquivo de configuração (mocha e afins) injeta os require-hooks globais do projeto — mocks pensados para a suíte de integração — que sequestram dependências reais. O spec default do runner pode nem incluir a pasta unit.
- **Regra prática:** suítes de `test/lib/` rodam **sempre** com `node test/lib/<arquivo>.js` (documente isso no cabeçalho de cada suíte). Antes de atribuir uma regressão a um FAIL obtido via runner, reexecute com `node`. Contrato de saída e pirâmide: [testing.md](testing.md).

### 6.2 Falha com cara de `[object Object]`: drift de contrato no stub, não defeito de produção

- **Sintoma:** `unexpected sql: [object Object]`, `got [object Object]`, ou asserts de texto quebrando após um refactor/upgrade — com o código de produção correto.
- **Causa:** o stub ou o assert congelou um contrato antigo: SQL como string virou CQN; retorno escalar virou objeto; texto de mensagem mudou de idioma (item 2.4). O defeito está no teste.
- **Regra prática:** diante desses sintomas, atualize o **stub** — não o código de produção. Antes, confirme que o arquivo de produção está intocado (`git diff --stat HEAD -- <arquivo>`). Cuidado com o conserto falso-verde: em CQN, `SELECT.one` devolve **objeto** e `SELECT.from` devolve **array** — embrulhar o `.one` em array faz o teste passar sem testar nada.

### 6.3 Stub mais tolerante que o driver = suíte verde com produção quebrada

- **Sintoma:** a suíte passa; a produção quebra exatamente no caminho testado.
- **Causa:** o stub devolve o shape que o próprio teste criou (chaves em camelCase, rows em DML) — mais permissivo que o driver real, que lowercasa colunas (item 3.1) e descarta rows de DML (item 3.2).
- **Regra prática:** stub de banco **emula as manias do driver real**: lowercase de colunas, contrato `{changes}` para DML, batch quando o primeiro bind é array. Para o que depende do driver de verdade (locks, `FOR UPDATE SKIP LOCKED`, overflow de coluna), só banco real prova — item 6.8.

### 6.4 Boot pendura sem o profile de teste; o pool segura o event loop

- **Sintoma:** o processo de teste fica pendurado minutos no boot; ou todos os testes passam e o processo nunca encerra.
- **Causa:** sem `NODE_ENV=test` (ou profile equivalente), o CAP carrega o profile default e tenta conectar serviços reais inexistentes no boot. Depois dos testes, o pool de conexões mantém o event loop vivo.
- **Regra prática:** toda execução de integração exporta o profile de teste e usa `--exit` (ou fecha o pool no teardown). Ao usar `--no-config` no runner, recoloque **explicitamente** tudo que o arquivo de configuração fazia (profile, hooks, exit) — perder isso é silencioso.

### 6.5 Probes ad-hoc: require absoluto, servidor só sob runner, stdout engolido

- **Sintoma:** um probe ad-hoc morre sem output; toda request falha com "server was not started"; `console.log` não aparece.
- **Causa:** três armadilhas silenciosas: `require('@sap/cds')` fora da árvore do projeto resolve para outra instalação; `cds.test()` só sobe o servidor sob os hooks do runner; o stdout do teste pode ser engolido.
- **Regra prática:** o probe requer o cds pelo caminho **absoluto** do `node_modules` do projeto; roda sob o runner; grava resultados em arquivo JSON em vez de confiar no stdout. Para payloads com chaves especiais (`constructor`, `__proto__`): clients HTTP de teste as removem na serialização — testar essas chaves exige request HTTP cru.

### 6.6 URL de chave composta exige o key predicate completo

- **Sintoma:** uma auditoria/probe reporta 400 `Key "x" is missing` em massa — com aparência de falha de validação de payload.
- **Causa:** entidade de chave composta exige o predicate completo na URL (`Entidade(a=...,b=...)`); com chave parcial, o parse da URL falha **antes** de qualquer validação — gerando falsos positivos em lote.
- **Regra prática:** monte URLs de chave a partir dos metadados da entidade (`entity.elements`, filtrando `key && !isAssociation`) — nunca assumindo chave única.

### 6.7 Fixture em banco compartilhado: identificador único, cleanup por padrão, prova de pristino

- **Sintoma:** a segunda execução da suíte colide com `duplicate key`; ou dados/contadores reais do ambiente compartilhado ficam inflados por resíduo de teste.
- **Causa:** fixtures com identificadores fixos e cleanup ausente ou frágil (script externo que nem sempre roda).
- **Regra prática:** cada execução usa identificadores **únicos** (sufixo uuid) e nomes com prefixo reconhecível; o cleanup roda no teardown por **padrão de nome** (self-healing, não depende de script externo); ao final, prove o pristino com uma contagem pelo padrão (deve ser 0). Só rode contra banco compartilhado com fixtures escopadas assim.

### 6.8 Validação runtime local: Postgres efêmero com deploy programático (não CLI)

- **Sintoma:** é preciso validar comportamento que depende do driver/banco real sem tocar o ambiente compartilhado; ou o `cds deploy` CLI "funciona" mas cria 0 tabelas.
- **Causa:** stubs são tautológicos para contratos do driver (itens 3.1–3.3). E o CLI `cds deploy --to postgres` pode ignorar credenciais injetadas por env e cair silenciosamente em SQLite.
- **Regra prática:** suba um Postgres efêmero local e faça o deploy do schema **programaticamente**: configure `cds.env.requires.db` em processo, antes do load, e use `await cds.deploy(await cds.load('*')).to(db)`. No preload local, **sem** a chave `ssl` (o PG local não tem TLS). Desabilite side-effects de boot (flags de worker) e injete o db de teste pelo ponto de injeção da suíte.

## 7. Processo e disciplina de engenharia

### 7.1 Gap fechado exige guarda E call site — `arquivo:linha` dos dois lados

- **Sintoma:** fix declarado "pronto" com o mecanismo inerte: a guarda existe, mas nada a invoca no caminho real; um parâmetro novo opcional que nenhum call site passa; uma métrica emitida que ninguém lê.
- **Causa:** work package fatiado por arquivo deixou o consumidor fora do escopo. O executor (humano ou agente) respeitou a lista de arquivos, entregou metade do mecanismo e declarou fechado. Um gap "fechado" pela metade é pior que aberto: sai do registro de dívida e ninguém volta nele.
- **Regra prática:** um gap só é fechado com `arquivo:linha` da guarda **e** do call site. Ao aceitar um relatório de conclusão, faça grep pelo nome da função/parâmetro **fora** do arquivo que o define. Ao fatiar escopos, se guarda e consumidor caírem em pacotes distintos, crie um item explícito de ligação. Relatório de subagente não é evidência.

### 7.2 Onda paralela de fixes exige revisão adversarial — suíte verde não prova ausência de regressão

- **Sintoma:** vários lotes de correções aplicados em paralelo, suíte inteira verde — e, dias depois, defeitos graves introduzidos por aqueles mesmos fixes: hang assíncrono, starvation, processo que não termina no SIGTERM.
- **Causa:** suítes convencionais não exercitam espera assíncrona sem escape, caminho de sinal, nem ordenação sob falha repetida. Passam por cima de todos esses defeitos.
- **Regra prática:** após qualquer onda paralela de fixes, rode uma revisão adversarial **antes** de declarar entregue — e por lote, logo após cada um, em vez de só no fim. Lentes que pagam: (1) guarda inerte — achar o call site real de cada guarda nova (item 7.1); (2) timers/await — unref, cancelamento no shutdown, escape por erro/deadline; (3) handler de sinal — limpeza com orçamento (`Promise.race([limpeza, timeout])`) e exit garantido fora do `.finally()`; (4) estado "em voo" registrado **antes** da operação que o cria (senão o shutdown o vê vazio); (5) teste tautológico. Use o subagent [revisor-adversarial](../../.claude/agents/revisor-adversarial.md). A porta de runtime do DoD continua valendo: sem validação em runtime, a dívida correspondente fica aberta ([DT_GUIDE](../process/DT_GUIDE.md)).

### 7.3 Scripts de automação em Node puro — bash quebra no Windows

- **Sintoma:** build/lint/testes que passam no Linux quebram no Windows: `rm -rf` inexistente, `spawn`/`spawnSync` com ENOENT ao chamar binários `.cmd`, testes de sinal (SIGTERM) falhando.
- **Causa:** scripts npm assumindo bash/POSIX; no Windows, `spawnSync` exige o sufixo `.cmd` ou `shell: true`; a semântica de sinais POSIX não existe nativamente.
- **Regra prática:** scripts de automação deste repo são Node puro (`fs`/`path`/`child_process` com cuidado de plataforma) — decisão deliberada do template. Testes que dependem de semântica POSIX declaram a limitação e saem com SKIP (código 42) fora de Linux, em vez de FAIL ([testing.md](testing.md)). Evite `node_modules` dentro de pastas sincronizadas em nuvem (OneDrive e afins): churn de sincronização e lentidão.

### 7.4 Configuração global do agente de IA engolida por regravação automática

- **Sintoma:** uma edição manual no settings **global** do agente de IA (fora do repo) desaparece minutos depois.
- **Causa:** o harness do agente mantém as settings em memória e regrava o arquivo global inteiro a cada nova permissão concedida — engolindo edições externas que ainda não tinham sido recarregadas.
- **Regra prática:** permissões e configurações de agente do projeto vivem no `.claude/settings.json` **do repo** (versionado e não regravado pelos grants globais). Edite o global apenas quando não houver concessões de permissão pendentes no mesmo turno.

### 7.5 Conhecimento novo vem para este arquivo — não para memória local

- **Sintoma:** a mesma armadilha custa horas de novo, meses depois, porque a lição ficou na cabeça de quem depurou ou na memória local de um agente.
- **Causa:** conhecimento operacional não versionado não sobrevive à troca de pessoas, de máquinas nem de sessões de agente.
- **Regra prática:** toda armadilha descoberta em execução (contrato de lib, comportamento de framework, mania de driver, defeito de processo) entra **neste arquivo**, no mesmo PR que a contornou — formato da §8. Se a armadilha revelou dívida a corrigir, registre-a também pelo fluxo do [DT_GUIDE](../process/DT_GUIDE.md).

## 8. Como registrar uma armadilha nova

1. Escolha a seção temática (§2–§7) e acrescente um subitem numerado com título de uma linha que resuma a armadilha.
2. Preencha o formato fixo — **Sintoma**, **Causa**, **Regra prática** — nessa ordem. Generalize: nada de nomes de entidades, apps ou serviços específicos do seu domínio; a armadilha precisa fazer sentido para o próximo projeto.
3. Se a regra prática merece virar norma permanente, proponha também a mudança no guia correspondente ([cap-backend.md](cap-backend.md), [ui5-frontend.md](ui5-frontend.md) ou [testing.md](testing.md)) e apenas referencie daqui.
4. Rode `npm run lint:docs` (valida links e regenera a checagem do índice) antes de concluir.

Checklist de qualidade do item novo:

- [ ] O item tem Sintoma, Causa e Regra prática, nesta ordem.
- [ ] O sintoma é observável (log, tela, saída de comando) — dá para reconhecer o problema só pelo texto.
- [ ] A regra prática é acionável e verificável (comando, padrão de código ou grep).
- [ ] O conteúdo está generalizado: nenhum nome de entidade/app/serviço específico de um domínio.
- [ ] O título resume a armadilha em uma linha e o item está na seção temática certa.
- [ ] Links relativos resolvem (`npm run lint:docs` verde).
- [ ] O documento pode ser lido isoladamente por uma IA.

## 9. Fontes normativas

- [cap-backend.md](cap-backend.md) — normas do backend CAP (handlers, validação, SQL cru delega os detalhes finos para cá).
- [ui5-frontend.md](ui5-frontend.md) — normas UI5/Fiori e o pipeline de build `webapp/` → `dist/`.
- [testing.md](testing.md) — pirâmide de testes, contrato de saída 0/42/FAIL e como criar suítes novas.
- [../api/00_Contrato_de_Erro.md](../api/00_Contrato_de_Erro.md) — envelope de erro padronizado (códigos estáveis e chaves i18n usados nos asserts).
- [../process/PROMPT_GUIDE.md](../process/PROMPT_GUIDE.md) — Diretivas fixas de implementação (leitura antes de escrita; contrato de lib externa conferido na fonte) e validação Estática+Runtime por etapa.
- [../process/PLAN_GUIDE.md](../process/PLAN_GUIDE.md) — cadeia de observação e tabela de corrida para concorrência.
- [../process/DT_GUIDE.md](../process/DT_GUIDE.md) — ciclo de dívida técnica, incluindo a dívida de validação runtime pendente.
- [../../.claude/agents/revisor-adversarial.md](../../.claude/agents/revisor-adversarial.md) — subagent de revisão adversarial (item 7.2).
