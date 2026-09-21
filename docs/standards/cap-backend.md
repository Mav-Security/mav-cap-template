# Padrões de Backend CAP

Normas de organização de `srv/`, handlers, validação server-side, i18n, modelo CDS, autorização e acesso a banco para o backend CAP (Node.js) deste repositório.

> **Público:** desenvolvedores e agentes de IA que criam ou alteram serviços CAP.
> **Complementos:** o envelope de erro está em [../api/00_Contrato_de_Erro.md](../api/00_Contrato_de_Erro.md); as armadilhas de runtime/SQL/deploy estão em [../standards/pitfalls.md](../standards/pitfalls.md); o padrão de testes está em [testing.md](testing.md).

## 1. Princípios fundamentais

1. **Um domínio = um serviço primário (owner único).** Cada entidade tem exatamente um serviço responsável por CREATE/UPDATE/DELETE. Outros serviços só podem expor projeções `@readonly`, com justificativa em comentário no `.cds`.
2. **Convenção sobre configuração.** Nomes, layout de pastas e padrões de autorização seguem as regras deste documento — qualquer desvio exige justificativa em comentário no próprio arquivo.
3. **Não duplicar definições.** Tipos, projeções e helpers compartilhados vivem em `srv/lib/` e são importados com `using`/`require`. Lista de valores válidos (allowlist de enum) é declarada em **um único módulo** e importada por todos os consumidores — nunca redeclarada.
4. **Comportamento primeiro, anotação depois.** Não declare action/entidade no `.cds` sem handler correspondente implementado.
5. **Nunca confie em entrada externa.** Requests, payloads de fila, parâmetros de URL e webhooks são validados e sanitizados na fronteira do sistema — as anotações CDS sozinhas não bastam (ver §5).
6. **Core fechado para modificação, aberto para extensão.** Variações de comportamento entram por composição: registro (mapa `TIPO → módulo`), estratégia ou handler adicional — nunca editando o núcleo a cada caso novo. Se adicionar uma variação exige mexer no core, redesenhe.
7. **Fail loud, never silent.** Parâmetro obrigatório ausente ou configuração inválida lança erro claro e imediato, indicando o que falta e onde corrigir — nunca cai em default silencioso.
8. **Escrita é CRUD guardado; action só com semântica própria.** A regra que decide se uma escrita é aceitável vive no `before` da entidade (§5), onde vale igual para tela, assistente, integração e teste. Action existe só quando o ato tem semântica que o CRUD não expressa: transição de estado com pré-condição, unidade de trabalho sobre mais de um recurso, efeito colateral que o chamador precisa conhecer, ou intenção a registrar. "Mudar um campo que o usuário edita" não justifica action — campo sensível pede guard no `before`. Action que altera dados delega ao próprio serviço para atravessar os mesmos guards; nunca escreve direto no banco (a regra teria duas sedes e divergiria na primeira correção).

## 2. Organização de `srv/`

### 2.1 Esqueleto inicial vs projeto crescido

O template nasce com um único serviço (`srv/service.cds` + `srv/service.js`), suficiente para o primeiro domínio. **A partir do segundo domínio**, adote o layout por domínio abaixo — migrar cedo é barato; migrar tarde exige tocar todos os call sites.

### 2.2 Layout por domínio

```text
srv/
├── <dominio>/
│   ├── <dominio>-service.cds      # contrato OData: entities, actions, anotações
│   └── <dominio>-service.js       # bootstrap fino (delega para srv/lib/apply-*)
├── _<infra>/                      # pastas SEM CDS (workers, schedulers) — prefixo _
└── lib/
    ├── apply-<dominio>-service-handlers.js   # toda a lógica de domínio
    ├── errors.js                             # builder do envelope de erro
    └── types-<escopo>.cds                    # tipos CDS compartilhados
```

Regras:

- O `<dominio>-service.js` **não contém lógica de domínio** — apenas dispara o handler:

  ```js
  // Exemplo — srv/pedido/pedido-service.js
  const { applyPedidoServiceHandlers } = require('../lib/apply-pedido-service-handlers');
  module.exports = function () { applyPedidoServiceHandlers(this, { tenantScoped: true }); };
  ```

  A lógica fica em `srv/lib/apply-<dominio>-service-handlers.js` para que uma eventual face administrativa reutilize o **mesmo** handler com opções diferentes (ex.: `{ tenantScoped: false }`) — nunca duplicando lógica entre faces.
- Pastas de infraestrutura que **não publicam CDS** (workers de background, schedulers, integrações Express) usam prefixo `_` para não se confundirem com pastas de serviço.
- Helpers locais em `srv/<dominio>/` são proibidos: se é usado por mais de um serviço (ou pode vir a ser), vive em `srv/lib/`.
- Workers não publicam CDS; consomem os serviços via `cds.connect.to(...)` ou o banco via `cds.db`. Se um worker precisa de actions próprias (adquirir/renovar/concluir jobs), elas vivem em um **serviço separado** com papel de sistema — nunca no serviço de consumo dos usuários.

### 2.3 Quando criar um serviço novo (vs estender o existente)

Crie serviço novo **somente se** ao menos uma condição vale:

1. Domínio de negócio distinto.
2. Modelo de autorização diferente (ex.: papel de sistema vs papéis de usuário).
3. Path de cliente diferente e justificado (consumidor externo com contrato próprio).
4. Ciclo de release/owner diferente.

Caso contrário, adicione a entidade ao serviço existente do domínio.

## 3. Convenções de nomenclatura

| Item | Padrão | Exemplo |
|---|---|---|
| Nome do service CDS | `<Projeto><Dominio>Service` (prefixo do projeto evita colisão com serviços do framework e torna logs grep-friendly) | `MinhaLojaPedidoService` (exemplo fictício) |
| Path HTTP `@(path)` | domínio em **singular**, lowercase, kebab-case se composto, sem barra final | `/pedido`, `/nota-fiscal` |
| Entidades | **plural**, PascalCase | `/pedido/Pedidos` |
| Actions/functions unbound | PascalCase, verbo imperativo | `RunCleanup`, `ScheduleExport` |
| Actions/functions bound | camelCase | `cancel`, `retry`, `getProgress` |
| Handler de domínio | `apply-<dominio>-service-handlers.js` (sufixo `-handlers` obrigatório) | `apply-pedido-service-handlers.js` |
| Tipos de retorno de action | **sempre nomeados**, com prefixo de domínio se houver risco de colisão | `PedidoCleanupResult` |

Regras adicionais:

- **Bound é o padrão** para operação sobre instância (`Pedidos.cancel()`); unbound só para operações que não atuam em uma instância ou são cross-entity.
- **Nunca** usar sufixo de ambiente em nome de endpoint (`*Dev`, `*Test`). Comportamento condicional vai atrás de feature flag/variável de ambiente, não no contrato.
- Tipos anônimos inline em `returns { ... }` são proibidos — quebram SDKs gerados.
- Actions destrutivas documentam idempotência em comentário no `.cds` (ex.: `/** Idempotente: repetir em estado terminal é noop. */`).

## 4. Modelo de dados: `db/schema.cds` como fonte única

Toda mudança de modelo passa por [`db/schema.cds`](../../db/schema.cds) — nunca por DDL manual no banco nem por coluna ad-hoc criada fora do modelo.

```cds
// Exemplo — padrão de entidade
namespace mav.novoprojeto;
using { cuid, managed } from '@sap/cds/common';

entity Pedidos : cuid, managed {
  titulo : String(120) @mandatory;
  status : String enum { ABERTO; EM_ANDAMENTO; CONCLUIDO; } default 'ABERTO';
}
```

Regras:

1. **Aspects `cuid` + `managed` em toda entidade de negócio.** `cuid` dá chave UUID gerada (`ID`); `managed` dá `createdAt/createdBy/modifiedAt/modifiedBy` automáticos. Chave natural adicional (código, slug) é campo comum com checagem de duplicidade no handler (§5.5).
2. **Enum declarado no modelo NÃO valida entrada em runtime.** A declaração `enum { ... }` do CDS é documentação de contrato; o CAP **aceita** valores fora do enum em CREATE/UPDATE. A validação é obrigação do handler (§5.2).
3. Os serviços expõem **projeções** sobre as entidades do schema (`as projection on db.X`) — nunca redeclaram entidades.
4. Mudança destrutiva (drop de coluna, troca de chave) exige migração documentada e planejada — nunca "ajuste direto" no banco de um ambiente.
5. O modelo precisa compilar sempre: `npx cds compile srv` roda no CI e deve passar em qualquer commit.
6. **Campo sem consumidor nasce COMENTADO** (invariante 8 do `AGENTS.md`). Modelar à frente é permitido e desejável — materializar coluna à frente, não: a coluna criada para uma funcionalidade que nunca chegou vira órfã que ninguém ousa dropar (drop é mudança destrutiva, regra 4). O campo projetado fica **no lugar exato onde viverá**, comentado, com a frente dona e a serventia em 1 linha:

```cds
entity Pedidos : cuid, managed {
  numero : String(20) @mandatory;
  // PENDENTE-CONSUMIDOR(F3): chave de agrupamento do faturamento, lida pelo gerador de notas.
  // chaveFaturamento : String(200);
}
```

   Regras do mecanismo:
   - **Descomentar é ato da entrega que traz o call site** — nunca "já deixa ativo que depois usa". Guarda e consumidor entram juntos.
   - O bloco comentado **não conta como entregue**: nenhum teste, doc de API ou coleção de requests o exercita, e nenhum checklist o cita **como funcionalidade**. O checklist **pode (e deve) verificar a própria marcação** — contar `PENDENTE-CONSUMIDOR` num arquivo confere que o mecanismo foi aplicado, não que o código funciona.
   - Vale igualmente para função, action, handler, parâmetro e env var (`srv/`, libs, `mta.yaml`).
   - **Consumidor de coluna é LEITOR, nunca escritor.** Gravar numa coluna (`INSERT`/`UPDATE`) não a consome: coluna com escritor e sem nenhum leitor em `srv/` ou numa projeção servida está sem consumidor, e o lugar dela é comentada. É a coluna órfã mais comum — nasce com o `INSERT` pronto e o extrato que a leria fica para "a próxima frente".
   - **O marcador morre com a frente que o nomeia.** `<frente>` é uma frente que existe: PLAN em `docs/work/` ou linha do roteiro do projeto. Quando o par dessa frente vai para `docs/work/done/`, cada marcador dela já foi **consumido** (descomentado junto com o call site) ou **removido**; nunca é herdado pela entrega seguinte. Frente que não abre em duas entregas seguidas vira decisão explícita na próxima: apagar ou registrar dívida com gatilho — comentário eterno também é lixo, só que mais barato. A última ETAPA de todo PROMPT roda o inventário e decide ([TEMPLATE_PROMPT N+1.0](../process/templates/TEMPLATE_PROMPT.md)).
   - Inventário a qualquer momento: `grep -rn "PENDENTE-CONSUMIDOR" db/ srv/ mta.yaml`. Guarda executável, quando o projeto a tiver, entra na cadeia do lint e acusa export sem leitor, coluna com escritor sem leitor e marcador de frente arquivada ou inexistente; até lá, o inventário por `grep` é o portão.
   - **A regra é fechada: não gera deliberação em PLAN/PROMPT.** O agente escreve o código completo **no momento em que o desenho aparece** (com o contexto quente) e o ato de entrega é comentá-lo; nunca descartar o código escrito nem abrir discussão de "entra ou não entra" — a resposta é sempre: entra, comentado, até o call site chegar.

## 5. Garantias obrigatórias do handler (validação de runtime)

As anotações CDS (§7) protegem apenas o contrato **declarativo** (quem pode chamar, qual verbo). Tudo abaixo é responsabilidade do handler em `srv/lib/apply-*-handlers.js` e **não pode ser omitido**, mesmo quando parece óbvio — por default o CAP aceita payloads permissivos e não valida integridade entre entidades.

### 5.1 Rejeitar campos desconhecidos no payload

O CAP **descarta silenciosamente** propriedades que não estão no modelo — o cliente acha que enviou, o servidor ignora, e o bug de UI fica invisível. Todo handler de CREATE/UPDATE (e toda action com payload) rejeita com `400` payloads com campos não declarados, **listando os campos inválidos** na mensagem:

```js
// Exemplo de guard
const allowed = new Set(Object.keys(cds.model.definitions['<EntityFQN>'].elements));
const extraneous = Object.keys(req.data).filter((k) => !allowed.has(k));
if (extraneous.length) {
  return req.reject(400, msg('payload_invalid_fields', { entity: 'Pedidos', fields: extraneous.join(', ') }));
}
```

### 5.2 Validar enums e valores de domínio no servidor

Todo campo com conjunto fechado de valores é validado contra uma **allowlist que vive no backend, em um único módulo** — nunca duplicada em JSON estático do frontend (a cópia envelhece calada e a UI passa a ofertar valores que o servidor rejeita). Padrão:

1. Declarar a allowlist uma vez (ex.: `const VALID_STATUS = new Set([...])` em `srv/lib/`).
2. Validar CREATE/UPDATE/actions contra ela, rejeitando com `400` e a chave `field_invalid_value` (informa campo, valor recebido e valores aceitos).
3. Se a UI precisa da lista, expor uma **function OData read-only** alimentada pela **mesma constante**; o app consome no carregamento, com fallback local apenas para modo degradado.

### 5.3 Validar existência, escopo e coerência de referências (FKs)

Em CREATE/UPDATE e em toda action que recebe IDs:

1. **Existência:** a referência aponta para registro que existe?
2. **Escopo:** o registro pertence ao contexto autorizado do request (tenant/organização — ver §8)?
3. **Coerência cross-entity:** quando múltiplas FKs aparecem no mesmo payload, elas são consistentes entre si (a filha referenciada pertence ao pai informado)?

Mensagens nomeiam **qual referência** falhou e **por quê** (ex.: `parent_ID '...' não existe ou não pertence ao contexto atual`).

### 5.4 DELETE e UPDATE: prevenir órfãos

Antes de DELETE (e de UPDATE que altere chave ou FK), verificar se há registros filhos referenciando a chave atual. Se houver: rejeitar com `409`, nomeando a entidade filha bloqueadora e a contagem. A fonte de verdade das relações é o modelo em `db/schema.cds`.

### 5.5 CREATE: detectar duplicidade de chave natural

Para chave de negócio (código, slug — não UUID gerado), o CREATE verifica existência prévia e rejeita com `409` identificando a chave que colidiu.

### 5.6 UPDATE: imutabilidade de chave e campos de sistema

1. A chave da URL é a **única** fonte de identificação; se o payload trouxer a chave e ela divergir da URL → `400`.
2. Rejeitar alteração de: campos de chave, FKs de vínculo declaradas imutáveis pelo domínio, e campos de sistema (`createdAt`, `createdBy`, `modifiedAt`, `modifiedBy`, campos `@readonly`/`@Core.Computed`).

### 5.7 Concorrência: guard otimista com estado no WHERE

Toda transição de estado disputada por mais de um ator (usuário + worker, dois usuários) usa UPDATE condicional: o **estado esperado vai no WHERE**. Se nenhuma linha foi afetada, nada foi gravado — rejeitar com `409` (`entity_state_changed`), relendo o estado real **dentro da mesma transação** para informá-lo ao cliente. O cliente recarrega e decide; nunca repete a chamada às cegas. Detalhes do contrato de retorno de DML: [../standards/pitfalls.md](../standards/pitfalls.md).

### 5.8 Actions e functions seguem o mesmo checklist

Tudo em §5.1–§5.7 vale também para actions/functions: rejeitar parâmetros desconhecidos, validar papéis (action que modifica estado nunca é executável por papel somente-leitura), validar escopo dos IDs recebidos, e documentar idempotência e efeitos em filhas.

### 5.9 Mensagens de erro

Toda rejeição usa o envelope padronizado de [../api/00_Contrato_de_Erro.md](../api/00_Contrato_de_Erro.md): chave i18n estável em `error.code`, texto resolvido por idioma em `error.message`, status HTTP correto (`400` contrato inválido, `404` não encontrado, `409` conflito, `403` autorização). A mensagem identifica o campo/parâmetro **pelo nome técnico** e descreve por que falhou. Mensagens genéricas ("Invalid payload") são proibidas.

## 6. Contrato de erro e i18n

Resumo operacional (o contrato completo é [../api/00_Contrato_de_Erro.md](../api/00_Contrato_de_Erro.md)):

1. O builder do envelope vive em [`srv/lib/errors.js`](../../srv/lib/errors.js) — todo `req.reject`/`req.error` de handler passa por ele; nunca montar o payload à mão em cada call site.
2. `error.code` carrega a **chave i18n** (snake_case) — é o campo estável para lógica de cliente. `error.message` é texto humano e pode mudar; cliente nunca faz match em `message`.
3. Mensagens vivem em `_i18n/messages*.properties` (um arquivo por idioma + fallback base), com o **mesmo conjunto de chaves** em todos — a paridade é coberta por teste.
4. Interpolação usa placeholders `{nome}`; placeholder sem valor correspondente **permanece literal** de propósito (denuncia o defeito em vez de virar "undefined" no meio da frase).
5. O idioma vem de `Accept-Language`, com allowlist explícita de locales suportados e fallback deliberado para o idioma padrão do projeto — nunca delegado ao default do framework sem guard.
6. Funções auxiliares de validação retornam `{ code, params }` (chave + parâmetros), nunca texto pronto — texto pronto no retorno impede a resolução de idioma no reject.

## 7. Autorização

### 7.1 Hierarquia obrigatória

```text
Service-level @requires        (filtra antes de qualquer entidade)
        ↓
Entity-level  @restrict        (grants por verbo: READ vs CUD)
        ↓
Action-level  @requires        (SEMPRE explícito, mesmo se igual ao service)
```

### 7.2 Regras

1. **Papel de leitura nunca faz CUD.** Separe READ (papéis de leitura + administração) de CREATE/UPDATE/DELETE (só administração) via `@restrict` por entidade — `@requires` no service com todos os papéis **não** basta, pois permitiria escrita ao papel de leitura.
2. Action que modifica estado segue a regra de CUD; action de leitura/diagnóstico segue a regra de READ.
3. **Toda action/function declara `@requires` explícito**, mesmo quando herda do service — auditabilidade sem inferência.
4. Papéis de sistema (`system-user`) e papéis de usuário **nunca** convivem no mesmo `@(path)` — serviço separado para plano de controle de workers/integrações.
5. Excluir um papel de leitura de uma entidade (dado sensível) exige comentário no `.cds` justificando.

## 8. Multitenancy (quando aplicável)

Se o projeto é multi-cliente com isolamento lógico (banco compartilhado + coluna discriminadora):

1. **Guard global não é suficiente.** Um `before('*')` que injeta filtro de tenant cobre apenas queries OData padrão. Ele **não** cobre: actions/functions, `SELECT` manual dentro de handler, e operações cross-entity onde o handler resolve uma referência e a usa em outra query.
2. **Regra:** todo handler que faz query manual ou recebe IDs no payload filtra explicitamente pelo escopo do contexto e valida que os IDs recebidos pertencem a ele — nunca aceita IDs "como vieram".
3. Serviços de uso do cliente **nunca** entram na lista de bypass do guard. Apenas faces administrativas/de sistema (com papéis próprios) pulam o guard, com justificativa em comentário.
4. Uma face administrativa **sem** guard de tenant não tem escopo automático: todo filtro é responsabilidade do consumidor — documente isso no serviço para ninguém assumir o contrário.
5. Não sobrescrever o campo de tenant nativo do framework (`req.tenant`/`cds.context.tenant`); contexto de negócio adicional vai em propriedade própria do request.

## 9. SQL cru e acesso a banco

1. **Prefira CQN/CDS QL** (`SELECT.from`, `UPDATE.entity`, `INSERT.into`) — respeita o modelo, o pool e os tipos.
2. SQL cru (`db.run("...")`) é exceção justificada (agregação complexa, hint de performance) e tem contratos finos **não óbvios** — nomes de coluna em minúsculas no resultado, contrato de retorno diferente para DML, `RETURNING` descartado, corte automático de `$top` com `@odata.nextLink`. Antes de escrever ou revisar SQL cru, leia a seção correspondente de [../standards/pitfalls.md](../standards/pitfalls.md).
3. Regra mínima inegociável: **valide o shape do retorno de todo `db.run` no primeiro uso real** (não confie na intuição do driver) e cubra o call site com teste.

## 10. Build, execução e deploy

1. O backend **roda do artefato buildado** (`gen/srv`), não da pasta `srv/` — editar `srv/` sem rebuild não muda o processo em execução. Pipeline: build (`mbt build` ou `cds build`) → deploy. Detalhes e armadilhas (restage reusando `gen/` velho, rotação de credenciais em redeploy): [../standards/pitfalls.md](../standards/pitfalls.md).
2. `npx cds compile srv` limpo é pré-condição de qualquer PR (roda no CI).
3. Toda mudança de backend segue o processo do repositório: [../process/PLAN_GUIDE.md](../process/PLAN_GUIDE.md) → [../process/PROMPT_GUIDE.md](../process/PROMPT_GUIDE.md), com testes conforme [testing.md](testing.md).

## 11. Anti-padrões (não faça)

- Mesma entidade com CUD em múltiplos serviços (owner duplicado).
- Lógica de domínio dentro de `<dominio>-service.js` (impede reuso do handler por outra face).
- Allowlist de enum duplicada no frontend ou redeclarada em dois módulos do backend.
- Confiar no enum do CDS como validação de entrada (não valida em runtime).
- Aceitar campos desconhecidos no payload silenciosamente (default do CAP — exige guard).
- Confiar apenas no guard global de tenant para isolamento (não cobre actions nem SELECT manual).
- Tipo anônimo em `returns` ou tipo com mesmo nome e shape diferente em serviços distintos.
- Action/function sem `@requires` explícito.
- Papel de leitura com permissão de CUD ou de action que modifica estado.
- Actions de worker (papel de sistema) no mesmo path das actions de usuário.
- Sufixo `*Dev`/`*Test` em nome de endpoint.
- Mensagem de erro genérica, sem nomear campo/referência e sem status HTTP correto.
- Texto de erro hardcoded no handler em vez de chave i18n + builder.
- DDL manual no banco ou coluna criada fora de `db/schema.cds`.
- Campo, função ou action **ativos sem consumidor** na mesma entrega ("já deixa pronto para a próxima frente"), e marcador `PENDENTE-CONSUMIDOR` que sobrevive à frente que o nomeia — o lugar deles é comentado, e a frente que fecha consome ou remove (§4, regra 6).
- Default silencioso quando configuração obrigatória está ausente.

## 12. Checklist de conformidade (PR de backend)

- [ ] Serviço segue naming `<Projeto><Dominio>Service`; path singular kebab-case; entidades no plural.
- [ ] Nenhuma entidade tem owner de CUD duplicado; mirrors read-only justificados em comentário.
- [ ] Lógica de domínio em `srv/lib/apply-<dominio>-service-handlers.js`; `*-service.js` só dispara o handler.
- [ ] Tipos de retorno de actions nomeados; tipos compartilhados em `srv/lib/`.
- [ ] `@restrict` separa READ de CUD por entidade; toda action/function tem `@requires` explícito.
- [ ] Handler rejeita campos desconhecidos com `400` listando-os (§5.1).
- [ ] Enums/valores de domínio validados contra allowlist única do backend (§5.2).
- [ ] FKs validadas em existência, escopo e coerência cross-entity (§5.3).
- [ ] DELETE/UPDATE checam filhos e rejeitam com `409` nomeando o bloqueador (§5.4).
- [ ] CREATE com chave natural checa duplicidade (`409`) (§5.5).
- [ ] UPDATE rejeita alteração de chave, FKs imutáveis e campos de sistema (§5.6).
- [ ] Transições de estado concorrentes usam UPDATE condicional com estado no WHERE (§5.7).
- [ ] Toda rejeição usa o builder de `srv/lib/errors.js` com chave i18n estável (§6).
- [ ] Queries manuais e actions filtram tenant/escopo explicitamente (§8, quando aplicável).
- [ ] SQL cru (se houver) revisado contra [../standards/pitfalls.md](../standards/pitfalls.md) e com shape de retorno testado (§9).
- [ ] `npx cds compile srv` e `npm test` passam.
- [ ] O documento pode ser lido isoladamente por uma IA.

## 13. Fontes normativas

- [../api/00_Contrato_de_Erro.md](../api/00_Contrato_de_Erro.md) — envelope de erro, chaves i18n e resolução de idioma.
- [../standards/pitfalls.md](../standards/pitfalls.md) — armadilhas de CAP runtime, SQL cru e deploy.
- [testing.md](testing.md) — pirâmide de testes e contrato de suítes (0/42/FAIL).
- [../api/guide.md](../api/guide.md) — como documentar a API de um domínio.
- [../architecture/adr/ADR-0002-apps-ui5-em-shell-separado.md](../architecture/adr/ADR-0002-apps-ui5-em-shell-separado.md) — apps UI5 vivem em repositório shell separado.
- [../architecture/adr/ADR-0003-postgresql-como-banco.md](../architecture/adr/ADR-0003-postgresql-como-banco.md) — banco de dados do projeto.
- [../process/PLAN_GUIDE.md](../process/PLAN_GUIDE.md) e [../process/PROMPT_GUIDE.md](../process/PROMPT_GUIDE.md) — processo de mudança.
