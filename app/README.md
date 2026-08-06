# app/ — apps UI5 vivem em repositório shell separado

Este diretório permanece vazio por decisão de arquitetura: os apps UI5/Fiori do projeto vivem em um repositório shell próprio, separado do backend CAP.

## Por que este diretório está vazio

A decisão está registrada em
[ADR-0002 — Apps UI5 em shell separado](../docs/architecture/adr/ADR-0002-apps-ui5-em-shell-separado.md):
o backend CAP (este repositório) e os apps UI5 (repositório `<PROJETO>-shell`)
têm ciclos de build, deploy e versionamento independentes. Misturá-los no mesmo
repositório acopla os dois ciclos e foi deliberadamente rejeitado.

O diretório `app/` é mantido no template apenas porque a estrutura canônica de
projetos CAP o prevê — ele NÃO deve receber apps UI5.

## Onde criar um app novo

1. Crie (ou use) o repositório shell do projeto, seguindo os padrões de
   [docs/standards/ui5-frontend.md](../docs/standards/ui5-frontend.md).
2. Lembre-se do pipeline de build do shell: os apps são **servidos de `dist/`** —
   editar `webapp/` sem rebuildar não tem efeito no ambiente (armadilha
   documentada em [docs/standards/pitfalls.md](../docs/standards/pitfalls.md)).
3. O consumo do backend se dá pelos serviços OData expostos em `srv/`
   (contrato de erro em [docs/api/00_Contrato_de_Erro.md](../docs/api/00_Contrato_de_Erro.md)).
