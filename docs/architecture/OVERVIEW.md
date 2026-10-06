# Visão Geral da Arquitetura — mav-novo-projeto

Visão arquitetural do projeto: contexto de negócio, módulos, fluxos, tenancy e integrações BTP; decisões formais ficam registradas nos ADRs.

> **Como usar este esqueleto:** cada seção traz uma instrução de preenchimento em citação, como esta. Preencha a seção com o conteúdo real do projeto e **apague a citação** — enquanto restar citação de instrução, o documento está incompleto. Duas regras permanentes: (1) decisão de arquitetura com alternativas e consequências não fica aqui — vira ADR em [adr/](adr/README.md) e é apenas referenciada; (2) quando uma seção ultrapassar ~2 páginas, desmembre-a em documento próprio dentro de `docs/architecture/` e deixe aqui um resumo com link. Produtos maduros da MAV tipicamente desmembraram: modelo de multitenancy, modelo de autorização, arquitetura de integrações, fluxos de dados, registro de parâmetros de ambiente e uma visão geral por módulo.

## 1. Contexto de negócio

> Explique em 2–4 parágrafos: que problema de negócio o produto resolve, para quem (personas/perfis de usuário) e qual o resultado observável quando ele funciona. Sem jargão de implementação — esta seção deve ser legível por alguém de negócio. Feche com uma lista de 3–7 capacidades principais do produto.

*(a preencher)*

## 2. Módulos e componentes

> Liste os blocos de construção do produto na tabela abaixo. Um módulo = uma responsabilidade nomeável em 1 frase. Lembre-se: os apps UI5 vivem em repositório shell separado ([ADR-0002](adr/ADR-0002-apps-ui5-em-shell-separado.md)) — liste-os aqui mesmo assim, apontando o repositório. Módulos com arquitetura própria (jobs de fundo, motores de processamento, integrações) ganham doc detalhado em `docs/architecture/` e link na última coluna.

| Módulo | Responsabilidade (1 frase) | Repositório / diretório | Doc detalhado |
|---|---|---|---|
| Modelo de dados | *(a preencher)* | este repo — `db/` | [cap-backend.md](../standards/cap-backend.md) |
| Serviços CAP | *(a preencher)* | este repo — `srv/` | [cap-backend.md](../standards/cap-backend.md) |
| Apps UI5 (shell) | *(a preencher)* | `mav-novo-projeto-shell` | [ui5-frontend.md](../standards/ui5-frontend.md) |
| Capacidades de IA *(apague a linha se o produto não chama modelo de linguagem)* | *(a preencher)* | este repo — `srv/lib/ai/`, `srv/ai/prompts/` | [ai-capabilities.md](../standards/ai-capabilities.md) · [inventário](../ai/INVENTARIO.md) |

## 3. Fluxos principais

> Documente os 2–5 fluxos ponta-a-ponta que definem o produto (ex.: requisição do app → serviço → banco → resposta; ingestão de dados → processamento → notificação). Para cada fluxo: nome, gatilho, passos numerados com o componente responsável por cada passo e o efeito observável/persistido ao final. Se o fluxo envolve jobs periódicos ou concorrência, referencie o PLAN que contém a tabela de corrida (periodicidade + predicado de cada lado) — ver [PLAN_GUIDE.md](../process/PLAN_GUIDE.md).

### 3.1 *(nome do primeiro fluxo — a preencher)*

*(a preencher)*

## 4. Modelo de tenancy e autorização

> Declare explicitamente: o produto é single-tenant ou multi-tenant? Se multi-tenant: como um tenant é identificado em runtime, como o isolamento é garantido em CADA camada (serviço OData, SQL e jobs de fundo, cache) e — crucial — quais serviços ou endpoints NÃO recebem escopo automático e dependem de filtro explícito do chamador. Liste papéis e scopes (XSUAA), quem os atribui e o mapeamento papel → operações permitidas. Isolamento declarado sem teste que o comprove é lacuna: aponte o teste correspondente ([testing.md](../standards/testing.md)).

*(a preencher)*

## 5. Integrações BTP e externas

> Liste os serviços BTP consumidos (XSUAA, Destination, Connectivity, PostgreSQL, Audit Log, HTML5 Application Repository…) e as integrações externas (e-mail, object store, APIs de terceiros). Para cada linha: para que o produto o usa, o nome da instância/binding no `mta.yaml` e observações operacionais (limites, rotação de credenciais em redeploy). Parâmetros de ambiente e variáveis de configuração merecem tabela própria — desmembre em doc dedicado quando crescer.

| Serviço / integração | Para quê | Instância / binding | Observações |
|---|---|---|---|
| XSUAA | Autenticação e papéis | *(a preencher)* | |
| PostgreSQL | Banco de produção ([ADR-0003](adr/ADR-0003-postgresql-como-banco.md)) | *(a preencher)* | |

## 6. Diagrama de visão geral

> Mantenha ao menos UM diagrama da topologia: repositórios, módulos deployados, serviços BTP e as setas de comunicação entre eles. Prefira Mermaid embutido (versionável e revisável em diff); se usar ferramenta gráfica, salve a imagem E o fonte editável em `docs/architecture/`. O diagrama abaixo mostra a topologia-padrão do template — adapte-o ao projeto real e atualize-o a cada mudança estrutural.

```mermaid
flowchart LR
    subgraph SHELL["Repo shell UI5 — mav-novo-projeto-shell"]
        FLP["Launchpad + apps Fiori (servidos de dist/)"]
        AR["Approuter"]
    end
    subgraph CAP["Este repo — mav-novo-projeto"]
        SRV["Serviços CAP (rodam de gen/srv)"]
    end
    subgraph BTP["Serviços BTP"]
        XSUAA["XSUAA"]
        PG[("PostgreSQL")]
    end
    FLP --> AR
    AR -->|"OData/REST"| SRV
    AR -.->|"login"| XSUAA
    SRV -.->|"valida JWT"| XSUAA
    SRV --> PG
```

## 7. Decisões de arquitetura (ADRs)

> Não duplique decisões nesta página: mantenha apenas a lista de links abaixo, adicionando uma linha por ADR novo. Regras de numeração, imutabilidade e substituição estão em [adr/README.md](adr/README.md).

- [ADR-0001 — Metodologia PLAN/PROMPT/DT](adr/ADR-0001-metodologia-plan-prompt-dt.md)
- [ADR-0002 — Apps UI5 em shell separado](adr/ADR-0002-apps-ui5-em-shell-separado.md)
- [ADR-0003 — PostgreSQL como banco de dados](adr/ADR-0003-postgresql-como-banco.md)

## Fontes normativas

- [adr/README.md](adr/README.md) — registro de decisões de arquitetura
- [cap-backend.md](../standards/cap-backend.md) — normas do backend CAP
- [ui5-frontend.md](../standards/ui5-frontend.md) — normas dos apps UI5
- [testing.md](../standards/testing.md) — pirâmide e contrato de testes
- [ai-capabilities.md](../standards/ai-capabilities.md) — arquitetura de referência e governança das capacidades de IA
- [pitfalls.md](../standards/pitfalls.md) — armadilhas conhecidas de CAP/BTP/CF
