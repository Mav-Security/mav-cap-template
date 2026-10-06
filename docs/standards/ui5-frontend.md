# Padrões UI5/Fiori (Frontend)

Normas obrigatórias para apps SAPUI5/Fiori: estrutura, manifest, i18n desde o dia 1, integração com shell/FLP e pipeline de build servido de `dist/`.

> **Arquitetura de referência**: as apps UI5 vivem em um repositório shell separado do backend CAP — ver [ADR-0002 — Apps UI5 em shell separado](../architecture/adr/ADR-0002-apps-ui5-em-shell-separado.md). Este documento assume essa decisão como dada.

---

## 1. Princípios

1. **Monorepo shell**: o repositório de frontend é um monorepo que hospeda um AppRouter central (entry-point único), um launchpad (`apps/flp`) como página inicial e as apps de negócio em `apps/`.
2. **Apps independentes**: cada app é uma aplicação SAPUI5 completa, com seu próprio `Component`, `manifest.json` e `xs-app.json`. As apps são servidas pelo HTML5 Application Repository e acessadas via AppRouter.
3. **Navegação full-page**: a navegação entre apps é feita por redirecionamento completo (`window.location.href`), nunca por lazy-loading ou container federado. Cada app sobe seu próprio bootstrap UI5; o estado compartilhado se limita a `sessionStorage`/`localStorage` (ver §6).
4. **i18n desde o dia 1**: nenhum texto visível ao usuário entra hardcoded em view, fragment ou controller — nem "temporariamente" (ver §4).
5. **Servido de `dist/`**: em qualquer ambiente deployado, o que roda é o artefato buildado. Editar `webapp/` sem rebuild não tem efeito (ver §8).

---

## 2. Estrutura canônica de um app

```text
apps/<nome_app>/
|- webapp/
|  |- controller/
|  |  |- App.controller.ts
|  |  |- BaseController.ts
|  |- view/
|  |  |- App.view.xml
|  |  |- fragments/
|  |  |  |- ShellHeader.fragment.xml
|  |  |  |- UserMenu.fragment.xml
|  |- model/
|  |  |- models.ts
|  |- util/
|  |  |- formatter.ts
|  |- i18n/
|  |  |- i18n.properties
|  |  |- i18n_pt.properties
|  |  |- i18n_en.properties
|  |- image/
|  |  |- logo.png
|  |- css/
|  |  |- style.css
|  |- index.html
|  |- manifest.json
|  |- Component.ts
|- xs-app.json
|- ui5.yaml
|- ui5-deploy.yaml
|- package.json
|- tsconfig.json
```

### Convenções de nomenclatura

- **Namespace do app** = `sap.app.id` no manifest = nome da pasta em `apps/`. Um único nome, três lugares — sempre idênticos.
- **Nome da pasta** em `snake_case` com prefixo por área funcional (ex.: `admin_<função>`, `ops_<função>`, `audit_<função>`), de forma que a área fique evidente no launchpad e nas URLs.
- **URL pública**: `/<nome_app>/app` — nunca expor `index.html` na URL (ver §5.2).
- **Linguagem**: TypeScript para apps novas. JavaScript apenas em apps legadas ainda não migradas.
- **Tema**: `sap_horizon`.

---

## 3. manifest.json — campos obrigatórios

Todo manifest declara, no mínimo:

```json
{
  "sap.app": {
    "id": "<namespace>",
    "i18n": {
      "bundleUrl": "i18n/i18n.properties",
      "supportedLocales": ["pt", "en", ""],
      "fallbackLocale": "pt"
    }
  },
  "sap.ui5": {
    "dependencies": {
      "libs": {
        "sap.m": {},
        "sap.ui.core": {},
        "sap.f": {}
      }
    },
    "models": {
      "i18n": {
        "type": "sap.ui.model.resource.ResourceModel",
        "settings": {
          "bundleName": "<namespace>.i18n.i18n",
          "supportedLocales": ["pt", "en", ""],
          "fallbackLocale": "pt"
        }
      }
    },
    "rootView": {
      "viewName": "<namespace>.view.App",
      "type": "XML",
      "async": true,
      "id": "app"
    },
    "routing": {
      "config": {
        "routerClass": "sap.m.routing.Router",
        "controlAggregation": "pages",
        "controlId": "appMain",
        "viewPath": "<namespace>.view",
        "async": true
      }
    }
  }
}
```

Regras:

- `supportedLocales` DEVE listar todos os locales com arquivo próprio. Se contiver apenas `[""]`, os arquivos `i18n_pt`/`i18n_en` **nunca serão carregados** pelo UI5 — este é um erro silencioso clássico.
- `fallbackLocale` do projeto é `pt` (pt-BR).
- O `controlId` do router aponta para o container de páginas dentro do shell da app (`appMain`), nunca para o `Page` externo do shell.
- `async: true` em rootView e routing, sempre.

---

## 4. i18n — obrigatório desde o dia 1

### Regra principal

Todo texto visível ao usuário DEVE usar chave i18n (`{i18n>chave}`). Nunca adicionar texto hardcoded em views XML, fragments ou mensagens de controller.

### Cobertura obrigatória

Ao adicionar ou corrigir uma tradução, SEMPRE atualizar os 3 arquivos:

- `i18n.properties` — fallback base (pt-BR);
- `i18n_pt.properties` — Português do Brasil;
- `i18n_en.properties` — Inglês.

Nunca apagar chaves existentes; apenas adicionar as faltantes. Manter seções comentadas (`# === Seção ===`) coerentes entre os 3 arquivos; chaves novas vão ao final da seção correspondente.

### Chaves mínimas de shell

Toda app precisa, no mínimo, das chaves consumidas pelo cabeçalho compartilhado:

```properties
appTitle=<Título da App>
changeLanguage=Alterar Idioma
logout=Efetuar Logoff
```

### Qualidade das traduções

- Usar terminologia SAP: termos consagrados permanecem em inglês quando essa é a prática Fiori (ex.: "Destination" fica "Destination" em pt).
- Evitar tradução literal forçada; preferir a expressão natural no contexto SAP Fiori.
- Termos técnicos imutáveis (IDs, tipos de sistema, nomes de protocolo) NÃO traduzir.
- O padrão do projeto é pt-BR (não pt-PT).

---

## 5. Integração shell/FLP

### 5.1 Papel do launchpad (`apps/flp`)

O `flp` é a página inicial do ecossistema: apresenta os tiles de navegação para as apps, carrega o contexto do usuário e centraliza a experiência de shell (cabeçalho, menu de perfil, idioma). Toda app nova DEVE registrar seu tile no launchpad (ver checklist em §9).

### 5.2 xs-app.json — rota amigável e user-api

Criar na raiz do app (não dentro de `webapp/`). Obrigatório incluir a rota `user-api` e a rota amigável que oculta o `index.html`:

```json
{
  "welcomeFile": "/app",
  "authenticationMethod": "route",
  "routes": [
    { "source": "^/resources/(.*)$", "target": "/resources/$1", "destination": "ui5", "authenticationType": "none" },
    { "source": "^/test-resources/(.*)$", "target": "/test-resources/$1", "destination": "ui5", "authenticationType": "none" },
    { "source": "^/user-api/(.*)$", "target": "/$1", "service": "sap-approuter-userapi" },
    { "source": "^/app((?:\\?.*)?)$", "target": "/index.html$1", "service": "html5-apps-repo-rt", "authenticationType": "xsuaa" },
    { "source": "^(.*)$", "target": "$1", "service": "html5-apps-repo-rt", "authenticationType": "xsuaa" }
  ]
}
```

Rotas de API do backend (ex.: `/catalog/`, `/api/`) entram antes da rota `user-api`. Segurança:

- `authenticationMethod: "route"` em todos os `xs-app.json`;
- recursos UI5 estáticos: `authenticationType: "none"`;
- APIs e conteúdo HTML5: `authenticationType: "xsuaa"`;
- a instância XSUAA é compartilhada por todo o shell.

### 5.3 Shell visual — App.view.xml + fragments

O cabeçalho é idêntico em todas as apps e vem de fragments reutilizáveis:

```xml
<mvc:View
    controllerName="<namespace>.controller.App"
    displayBlock="true"
    xmlns:mvc="sap.ui.core.mvc"
    xmlns:core="sap.ui.core"
    xmlns="sap.m">
    <Page id="shellPage" showHeader="true">
        <customHeader>
            <core:Fragment
                fragmentName="<namespace>.view.fragments.ShellHeader"
                type="XML" />
        </customHeader>
        <content>
            <App id="appMain" />
        </content>
    </Page>
</mvc:View>
```

- **ShellHeader.fragment.xml** — `sap.f.ShellBar` com logo (`image/logo.png` — obrigatório copiar; sem ele o botão Home não aparece), título `{i18n>appTitle}`, botão voltar e avatar do usuário.
- **UserMenu.fragment.xml** — `sap.m.Popover` com nome, email, seletor de idioma e logout, alimentado pelo model `user`.

Os fragments não têm namespace hardcoded no corpo XML — funcionam em qualquer app copiados verbatim da app de referência do repositório.

### 5.4 Modelo de usuário

Endpoint: `/user-api/currentUser`, servido pelo AppRouter via `sap-approuter-userapi`. Campos padrão: `firstname`, `lastname`, `email`, `name`, `displayName`. O `ShellHeader` exibe o avatar com tooltip `displayName`; o `UserMenu` exibe nome e email formatados.

### 5.5 Tile no launchpad

Toda app nova adiciona um `GenericTile` na view do launchpad, na seção correta, com `header` vindo de chave i18n (`tile<Nome>` nos arquivos pt e en do flp) e URL pública da app como alvo, e registra o alvo no handler de navegação do controller do launchpad.

---

## 6. Navegação e estado compartilhado

### 6.1 Entre apps

Sempre `window.location.href` com URL absoluta, propagando o idioma:

```text
/flp/home  →  /<nome_app>/app?sap-ui-language=pt
```

### 6.2 Chaves de estado

| Escopo | Chave | Conteúdo |
|--------|-------|----------|
| `sessionStorage` (por aba) | pilha de navegação | array JSON de URLs visitadas |
| `localStorage` (entre abas) | idioma do usuário | código do locale escolhido |

Padronizar as chaves com prefixo do produto e nunca inventar chaves novas por app — o BaseController é o único leitor/escritor.

### 6.3 Back stack manual

1. Cada tela registra sua URL na pilha ao carregar (`trackNavigation()`);
2. `onBack()` remove a URL atual e redireciona para a anterior;
3. fallback: `onHome()` quando a pilha está vazia.

### 6.4 Rotas padrão do shell

- Home: `/flp/home`
- Logout: `/do/logout`
- User API: `/user-api/currentUser`

---

## 7. Padrões de controller, fragment e formatter

### 7.1 BaseController — único e intocável

Cada app tem um `BaseController.ts` copiado da app de referência do repositório. Ele centraliza toda a lógica de shell e NÃO deve ser alterado — apenas estendido com métodos de negócio:

| Método | Função |
|--------|--------|
| `_getAppNamespace()` | Resolve o namespace via manifest — nenhum hardcode de namespace em código |
| `setupUserModel()` | Carrega `/user-api/currentUser` no model `user` |
| `trackNavigation()` | Registra a URL na pilha de navegação e sincroniza idioma |
| `onBack()` / `onHome()` | Navegação de shell |
| `onUserPress()` | Abre o popover de perfil (fragment carregado sob demanda) |
| `onChangeLangSelect()` | Persiste idioma e recarrega a página |
| `onLogout()` | Chama `/do/logout` |
| `getRouter()` | Helper tipado para as apps de negócio |

### 7.2 App.controller — mínimo

```typescript
import BaseController from "./BaseController";

/**
 * @namespace <namespace>.controller
 */
export default class App extends BaseController {
    public onInit(): void {
        this.setupUserModel();
        this.trackNavigation();
    }
}
```

Toda classe leva a anotação `@namespace` correta — o transpiler UI5 depende dela.

### 7.3 Fragments

- Reutilizáveis e sem namespace hardcoded no corpo XML.
- Carregados sob demanda (`Fragment.load`) com o namespace resolvido via `_getAppNamespace()`.
- Fragments de shell (`ShellHeader`, `UserMenu`) são copiados verbatim; fragments de negócio vivem em `view/fragments/` da própria app.

### 7.4 Formatters

- Um único `util/formatter.ts` por app, com `@namespace <namespace>.util`.
- Funções puras (entrada → string/estado), sem acesso a models ou controls.
- Nenhum texto de usuário dentro do formatter sem passar por i18n.

### 7.5 Listas de valores (model/*.json)

- **Não duplicar listas que o backend valida** (enums de domínio): consumi-las de function/endpoint OData do serviço no `onInit`, mantendo o JSON local apenas como fallback para modo degradado.
- JSONs locais só para listas puramente visuais, sem validação equivalente no servidor.

### 7.6 Routing de app de negócio

Padrão master-detail com rotas nomeadas (`master` → lista, `detail` → `Entidade/{id}`), `controlId` apontando para `appMain` dentro do `Page` do shell.

---

## 8. Pipeline de build — apps são servidas de `dist/`

**Regra-mãe**: em ambiente deployado, o runtime serve exclusivamente o artefato buildado. **Editar `webapp/` exige rebuild do `dist/` da app para ter efeito.** Um "fix" aplicado só no fonte, sem rebuild + redeploy do módulo, é um fix inerte. Quem builda e deploya é o agente, em ciclo, como a porta de runtime manda (`docs/process/PROMPT_GUIDE.md` §5.4); git é do operador.

### 8.1 Pipeline por app

1. `npm install`
2. `npm run build:cf` — transpila TypeScript e gera `dist/` (via `ui5 build --config ui5-deploy.yaml`)
3. `ui5-task-zipper` gera `<nome_app>.zip`
4. O content deployer publica o zip no HTML5 Application Repository
5. Deploy do MTAR para Cloud Foundry

### 8.2 mta.yaml — registro do módulo

Cada app entra duas vezes no `mta.yaml`:

```yaml
# Em modules:
- name: <produto>-<nome-com-hifens>
  type: html5
  path: apps/<nome_app>
  build-parameters:
    builder: custom
    commands:
      - npm install
      - npm run build:cf
    build-result: dist
    supported-platforms: []

# Em <produto>-html5-content > build-parameters > requires:
- name: <produto>-<nome-com-hifens>
  artifacts:
    - <nome_app>.zip
  target-path: resources/
```

### 8.3 Deploy com extensão de ambiente

Nunca fazer deploy sem o descriptor de extensão do ambiente:

```text
cf deploy mta_archives/<produto>-shell_<versão>.mtar -e deploy/<ambiente>.mtaext
```

O `.mtaext` carrega configuração específica do ambiente (ex.: padrões de host de tenant) sem a qual o login quebra. O template do arquivo fica versionado (`deploy/<ambiente>.mtaext.template`); o arquivo real, com valores do ambiente, fica fora do controle de versão.

---

## 9. Checklist de nova app

1. Criar a estrutura de §2 (copiar `BaseController.ts`, fragments de shell e `logo.png` da app de referência).
2. `manifest.json` com todos os campos de §3 (conferir `supportedLocales`).
3. `xs-app.json` na raiz com rota amigável, `user-api` e rotas de API (§5.2).
4. i18n: 3 arquivos com as chaves mínimas de shell (§4).
5. Registrar o módulo e o artifact no `mta.yaml` (§8.2).
6. Tile no launchpad + chaves `tile<Nome>` nos i18n do flp + alvo no controller do launchpad (§5.5).
7. Build local (`npm run build:cf`) verde antes de subir.

---

## 10. Variantes de shell

Quando o produto precisa de mais de uma experiência sobre as mesmas apps (ex.: shell **consumer**, autenticado por usuário final com detecção de papel e feature flags, e shell **interno/administrativo**, para operação do provedor), a variante é um **repositório shell próprio**, com seu AppRouter e seu launchpad, que **clona as apps da variante de origem aplicando transformações sistemáticas** — nunca um fork ad-hoc.

Padrão da transformação consumer → interna (generalizar conforme o produto):

| Aspecto | Consumer | Variante interna |
|---------|----------|------------------|
| Nome/namespace | `<nome_app>` | `<prefixo>_<nome_app>` (renomear em TODOS os configs, manifest, index.html, controllers) |
| Rotas de API (`xs-app.json`) | rotas diretas ao serviço | reescritas para o serviço interno (`"target": "/internal/$1"` + destination do backend); nunca rota direta |
| Detecção de papel | dinâmica (token/roles) | removida — perfil fixo (`isReadOnly: false`) |
| Feature flags | carregadas do backend | todas hardcoded `true` |
| Navegação | contexto implícito do usuário | contexto explícito na rota (ex.: SplitApp com master de seleção do contexto de trabalho e parâmetros `{contextoPaiId}/{contextoFilhoId}` em todas as rotas) |
| Home | `/flp/home` | `/<prefixo>_flp/home` |

Regras da variante:

- Existe **uma app de referência** da variante; toda clonagem segue o checklist arquivo-por-arquivo documentado no repositório da variante, cobrindo configs, manifest, Component, controllers, views, fragments, i18n, `mta.yaml`, AppRouter e tile no launchpad da variante.
- Fragments e assets sem namespace são copiados verbatim; qualquer arquivo com namespace é renomeado de forma exaustiva (uma ocorrência esquecida = fragment que não carrega em runtime).
- O AppRouter da variante pode reescrever prefixos de rota das apps clonadas para o serviço da variante — portanto "a app clonada chama a rota da origem" não é defeito por si só; o defeito real é endpoint inexistente no serviço de destino.
- As regras de i18n (§4) e de build (§8) valem integralmente para a variante.

---

## 11. Anti-padrões (não faça)

| Anti-padrão | Consequência | Alternativa |
|---|---|---|
| Texto visível hardcoded "temporariamente" em view/controller | Nunca migra; quebra a cobertura i18n e a paridade dos bundles | Chave i18n nos 3 arquivos desde o primeiro commit (§4) |
| `supportedLocales: [""]` (ou lista incompleta) no manifest | `i18n_pt`/`i18n_en` nunca carregam — erro silencioso clássico | Listar todos os locales com arquivo próprio (§3) |
| Editar `webapp/` e validar em ambiente deployado sem rebuild | Fix inerte: o runtime serve exclusivamente `dist/` | Rebuild (`npm run build:cf`) + redeploy do módulo (§8) |
| Namespace hardcoded em fragment ou em código de controller | Clone/cópia quebra em runtime (fragment não carrega) | Fragments verbatim + `_getAppNamespace()` via manifest (§5.3, §7.1) |
| Alterar o `BaseController` copiado da app de referência | Drift entre apps; lógica de shell diverge em silêncio | Estender com métodos de negócio, nunca modificar (§7.1) |
| Duplicar em JSON local lista que o backend valida | Drift de enum: UI aceita valor que o serviço rejeita | Consumir do serviço no `onInit`, JSON só como fallback (§7.5) |
| `and`/`or`/`not` em expression binding | Quebra silenciosa em runtime — operadores inválidos | `&&`/`||`/`!` (ver [pitfalls.md](pitfalls.md)) |
| Esconder botão na UI como "controle de acesso" | Frontend não é barreira de segurança | Guard no backend; a UI só reflete a permissão ([cap-backend.md](cap-backend.md)) |
| Deploy sem o `.mtaext` do ambiente | Login quebra — falta configuração específica do ambiente | Sempre `cf deploy ... -e deploy/<ambiente>.mtaext` (§8.3) |
| App nova sem tile/registro no launchpad e no `mta.yaml` | App existe mas é inalcançável ou fica fora do build | Checklist de nova app completo (§9) |

---

## 12. Checklist de conformidade (PR de frontend)

- [ ] Estrutura segue §2; namespace = `sap.app.id` = nome da pasta (os três idênticos).
- [ ] `manifest.json` com os campos de §3; `supportedLocales` completos; `fallbackLocale: "pt"`; `async: true`.
- [ ] Nenhum texto visível hardcoded; 3 arquivos i18n atualizados em paridade, com as chaves mínimas de shell (§4).
- [ ] `xs-app.json` na raiz com rota amigável, `user-api` e `authenticationMethod: "route"` (§5.2).
- [ ] Fragments de shell copiados verbatim; `BaseController` intocado, apenas estendido (§5.3, §7.1).
- [ ] Tile registrado no launchpad com chaves `tile<Nome>` nos i18n do flp (§5.5).
- [ ] Módulo html5 e artifact registrados no `mta.yaml` (§8.2).
- [ ] `npm run build:cf` verde; se a mudança toca app já deployada, a entrega inclui rebuild de `dist/` (§8).
- [ ] O documento pode ser lido isoladamente por uma IA.

---

## 13. Fontes normativas

- [ADR-0002 — Apps UI5 em shell separado](../architecture/adr/ADR-0002-apps-ui5-em-shell-separado.md) — a decisão de arquitetura que este documento assume.
- [cap-backend.md](cap-backend.md) — guard no backend, contrato de serviços consumidos pelas apps.
- [pitfalls.md](pitfalls.md) — armadilhas conhecidas de UI5/BTP/CF (expression binding, build, deploy).
- [testing.md](testing.md) — contrato de suítes e validação em runtime exigida pelo processo.
