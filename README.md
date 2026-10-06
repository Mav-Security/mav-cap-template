# mav-cap-template

Template golden-path da MAV para novos projetos SAP CAP/BTP: o repositório nasce com metodologia PLAN/PROMPT/DT, documentação, standards, testes e CI prontos.

## O que é este repositório

Um repositório-template, não um produto. Ele entrega cinco coisas desde o primeiro commit:

- **Esqueleto CAP real e mínimo** — `db/schema.cds`, `srv/service.cds` + `srv/service.js` com validação server-side, contrato de erro em `srv/lib/errors.js`, `mta.yaml` para BTP e PostgreSQL como banco ([ADR-0003](docs/architecture/adr/ADR-0003-postgresql-como-banco.md)); apps UI5 vivem em repo shell separado ([ADR-0002](docs/architecture/adr/ADR-0002-apps-ui5-em-shell-separado.md)).
- **Metodologia completa** — guias de PLAN/PROMPT/DT com templates copiáveis em `docs/process/`, registries de dívida técnica em `docs/debt/` e ADRs em `docs/architecture/adr/` ([ADR-0001](docs/architecture/adr/ADR-0001-metodologia-plan-prompt-dt.md)).
- **Standards** — [backend CAP](docs/standards/cap-backend.md), [frontend UI5](docs/standards/ui5-frontend.md), [testes](docs/standards/testing.md), [capacidades de IA](docs/standards/ai-capabilities.md) e o catálogo de [armadilhas conhecidas](docs/standards/pitfalls.md).
- **Golden path de IA** — para tudo que chama modelo de linguagem (geração embarcada, copiloto, agente, servidor MCP): arquitetura de referência, ficha por capacidade em [docs/ai/](docs/ai/README.md) com classe de risco e autonomia, harness de avaliação em `test/evals/`, prompts versionados sob trava e guarda executável. O template não traz nenhuma capacidade: traz o caminho para a primeira nascer governada.
- **Reforço executável** — [docs/INDEX.md](docs/INDEX.md) gerado por script, lint de links, suíte de testes com contrato 0/42/FAIL e CI desde o dia zero.

Agentes de IA começam por [AGENTS.md](AGENTS.md); pessoas novas no projeto, por [docs/ONBOARDING.md](docs/ONBOARDING.md).

## Como instanciar um projeto novo

1. Crie o repositório do projeto a partir deste template (cópia dos arquivos, sem herdar o histórico do template).
2. Na raiz, rode o script de instanciação:

   ```sh
   npm run init -- <nome-do-projeto>
   ```

   Ex.: `npm run init -- mav-vendas`. O [scripts/init-project.js](scripts/init-project.js) substitui os placeholders `mav-novo-projeto` (nome) e `mav.novoprojeto` (namespace CDS) em todos os arquivos de texto e imprime o relatório do que mudou. Para namespace explícito: `npm run init -- mav-vendas mav.crm`.
3. Rode `npm install`, depois `npm test` e `npm run lint:docs` — os três devem passar antes do primeiro commit do projeto novo.

## O que revisar após instanciar

- [docs/architecture/OVERVIEW.md](docs/architecture/OVERVIEW.md) — preencher as seções do esqueleto com o contexto real e apagar as instruções em citação.
- [docs/architecture/adr/README.md](docs/architecture/adr/README.md) — confirmar se ADR-0002 (apps UI5 em shell separado) e ADR-0003 (PostgreSQL) valem para o projeto; se não valerem, escrever ADR novo que os substitua e **arquivar o antigo em `adr/archived/`** (os 4 atos da §4 — o lint reprova ADR substituída no diretório ativo). O corpo de ADR aceito não se edita: adendos só na seção Observações.
- [mta.yaml](mta.yaml) — ajustar os pontos marcados com comentários (nomes de módulos, serviços, dimensionamento).
- Este `README.md` — reescrevê-lo para descrever o projeto (o texto atual descreve o template).
- `docs/work/` e os registros de dívida não herdam o trabalho do próprio template: em `docs/work/` ficam só o `README.md` e `done/DIVIDA_TECNICA_RESOLVIDA.md`, e os quatro registros (`docs/debt/` e a RESOLVIDA) ficam com o cabeçalho e as regras, sem seções `§N`, linhas de DT ou linhas de índice, e com as contagens dos títulos em 0. Depois, `npm run gen:index` e `npm run lint:docs` → exit 0. Daí em diante permanecem vazios até o primeiro PLAN — não inventar histórico.
- `docs/process/ORIGEM.md` — criar com as colunas da receita de adoção abaixo e uma linha coletiva para o esqueleto inteiro, com origem `tpl:` e a versão do `TEMPLATE_VERSION`; cada arquivo que o projeto adaptar depois ganha linha própria.

## Como a metodologia evolui

A versão da metodologia embarcada vive em [TEMPLATE_VERSION](TEMPLATE_VERSION) e cada mudança é registrada em [docs/process/CHANGELOG.md](docs/process/CHANGELOG.md); cada versão ganha tag git, criada pelo operador.

**Adotar.** O projeto copia o que usa, como guias, templates de documento, skills e lints, e registra cada cópia em `docs/process/ORIGEM.md`, uma linha por arquivo: caminho local, origem (`tpl:caminho`) e versão. O [acordo de entrega](docs/process/ACORDO_DE_ENTREGA.md) é copiado sem adaptação; o resto pode ser adaptado livremente. Os registros de dívida entram vazios: as entradas do próprio template não vão, e a retirada fica anotada no `ORIGEM.md`.

**Atualizar.** Quando quiser, compare a origem entre a versão registrada e a nova (`git -C <template> diff v<registrada> v<nova> -- <caminho>`) e a cópia local com a origem na versão registrada (`git -C <template> show v<registrada>:<caminho>`, comparado com o arquivo local). Absorva o que fizer sentido e registre a versão nova no `ORIGEM.md`. Antes da 1.9.0 não há tag: use o CHANGELOG.

**Devolver.** Melhoria local útil a outros projetos volta ao template por proposta revisável, com entrada no CHANGELOG e versão nova; o template nunca empurra mudança para um projeto.

## Origem

Este template foi destilado dos repositórios do produto MAV Sentinel (backend CAP e shells UI5), generalizando as regras estruturais e corrigindo deliberadamente os defeitos de metodologia conhecidos — o detalhe está no [CHANGELOG](docs/process/CHANGELOG.md) e no [ADR-0001](docs/architecture/adr/ADR-0001-metodologia-plan-prompt-dt.md).
