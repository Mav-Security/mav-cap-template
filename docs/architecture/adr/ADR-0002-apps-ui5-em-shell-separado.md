# ADR-0002 — Apps UI5 em shell separado

Apps UI5/Fiori vivem em repositórios shell próprios, com approuter e deploy independentes; o repositório CAP contém apenas modelo e serviços.

## Contexto

Um produto CAP/BTP raramente tem um único app de interface: a experiência da MAV em produção é de shells que hospedam vários apps Fiori (tipicamente 6–10) sob um launchpad comum, com approuter próprio. As duas frentes têm toolchains e ciclos diferentes: o backend builda com `cds build` e roda de `gen/srv`; os apps buildam com UI5 Tooling e são servidos do `dist/` de cada app via HTML5 Application Repository — editar `webapp/` sem rebuild não tem efeito.

Além disso, produtos com persona administrativa/provider exigem uma segunda frente de UI com modelo de autenticação e roteamento distinto: um shell interno cujo approuter reescreve as rotas de API para o serviço interno do backend (ex.: `"target": "/internal/$1"`), com apps que não fazem detecção de papel e habilitam todas as features. Misturar essas frentes no repositório do backend acopla ciclos de deploy (uma correção de CSS forçaria redeploy do backend), infla o MTA e mistura modelos de rota/autorização que precisam permanecer distintos. Cada shell ainda carrega convenções próprias de deploy por ambiente (extensões `.mtaext` com parâmetros como tenant host pattern) que não dizem respeito ao backend.

## Decisão

Adotamos a separação por repositórios:

1. **Este repositório (CAP)** contém apenas `db/`, `srv/`, testes, scripts e documentação. O diretório `app/` contém somente um [README](../../../app/README.md) apontando para este ADR — nenhum app UI5 é criado aqui.
2. **Apps UI5 vivem em repositório shell**: `<PROJETO>-shell` para os apps de consumidor; se existir persona administrativa/provider, um segundo repositório `<PROJETO>-internal-shell`, cujo approuter reescreve as rotas de API para o serviço interno do backend.
3. **Cada shell tem `mta.yaml` e pipeline próprios** (módulos HTML5 + approuter + HTML5 Application Repository) e faz deploy independente do backend, com extensão `.mtaext` por ambiente quando necessário. Apps são servidos sempre do build (`dist/`) — norma de pipeline em [ui5-frontend.md](../../standards/ui5-frontend.md).
4. **O contrato entre os repositórios é exclusivamente a API dos serviços** (OData/REST) e o [contrato de erro](../../api/00_Contrato_de_Erro.md). Nenhum código é compartilhado por import entre shell e backend.

## Alternativas rejeitadas

### Monorepo único (apps UI5 dentro de `app/` do repo CAP)

- **Descrição:** Manter backend e todos os apps no mesmo repositório e no mesmo MTA, como no scaffolding padrão do CAP.
- **Motivo da rejeição:** Acopla os ciclos de deploy (qualquer ajuste de UI redeploya o backend e vice-versa), produz MTA e builds pesados, mistura toolchains (cds build vs UI5 Tooling) e força os modelos de rota/autorização de frentes distintas a conviver no mesmo approuter.

### Um repositório por app UI5

- **Descrição:** Cada app Fiori em seu próprio repositório com deploy individual.
- **Motivo da rejeição:** A infraestrutura comum (approuter, launchpad, i18n compartilhado, pipeline) seria duplicada N vezes; a navegação entre apps e o padrão visual do produto se fragmentam. O shell multiapp é o meio-termo comprovado.

### Servir a UI estaticamente pelo próprio backend CAP

- **Descrição:** Backend express do CAP servindo os arquivos dos apps.
- **Motivo da rejeição:** Perde o HTML5 Application Repository e o roteamento gerenciado do approuter (cache, login, reescrita de rotas por frente), e devolve o acoplamento de runtime que a separação elimina.

## Consequências

### Positivas

- Cadência de deploy independente: correções de UI não tocam o backend e vice-versa.
- O contrato de API vira artefato explícito e estável — mudanças passam por PLAN e, se estruturais, por ADR.
- Cada shell mantém seu modelo de autenticação/roteamento (consumidor vs interno) sem interferência.
- Repositórios menores, builds mais rápidos, permissões e revisão por frente.

### Negativas e custos aceitos

- Mudança de API exige coordenação entre repositórios: versionar, comunicar e sequenciar deploys.
- Desenvolvimento local precisa de proxy/rotas configurados para o shell apontar ao backend.
- Convenções de UI (manifest, i18n, build) precisam de norma comum para não divergirem entre shells — papel do [ui5-frontend.md](../../standards/ui5-frontend.md).

## Status

Aceita — 2026-08-04.
