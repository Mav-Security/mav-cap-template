# Índice da documentação

Mapa de toda a pasta `docs/`, agrupado por subpasta, com título e resumo extraídos automaticamente de cada documento.

> **GERADO por scripts/gen-index.js — não editar à mão.** Para atualizar, rode `npm run gen:index`. O CI acusa defasagem via `npm run lint:docs`.

## docs/

- [Onboarding — os 5 minutos antes de editar qualquer coisa](ONBOARDING.md) — Roteiro mínimo para humanos e agentes antes da primeira edição: ordem de leitura, como rodar testes e lints e o ciclo PLAN→PROMPT→DT resumido.

## docs/ai/

- [Inventário de capacidades de IA](ai/INVENTARIO.md) — Lista gerada das capacidades de IA do projeto, extraída do cabeçalho de cada ficha em `docs/ai/`.
- [Capacidades de IA — fichas e inventário](ai/README.md) — Contrato editorial da pasta `docs/ai/`: a ficha que toda capacidade de IA mantém, os estados pelos quais ela passa e o que a guarda executável confere em cada um.

## docs/api/

- [Contrato de Erro](api/00_Contrato_de_Erro.md) — Envelope de erro padronizado e transversal a todos os serviços do backend: estrutura do payload, códigos estáveis, resolução de idioma e exemplos.
- [Guia editorial — docs/api](api/guide.md) — Contrato editorial para criar, revisar e manter a documentação dos serviços expostos pelo backend CAP do projeto.

## docs/architecture/

- [Visão Geral da Arquitetura — mav-novo-projeto](architecture/OVERVIEW.md) — Visão arquitetural do projeto: contexto de negócio, módulos, fluxos, tenancy e integrações BTP; decisões formais ficam registradas nos ADRs.

## docs/architecture/adr/

- [ADR-0001 — Metodologia PLAN/PROMPT/DT](architecture/adr/ADR-0001-metodologia-plan-prompt-dt.md) — Todo trabalho de mudança segue o ciclo PLAN (decisão) → PROMPT (execução) → registro de dívida técnica, com DoD de três portas e git fora do processo.
- [ADR-0002 — Apps UI5 em shell separado](architecture/adr/ADR-0002-apps-ui5-em-shell-separado.md) — Apps UI5/Fiori vivem em repositórios shell próprios, com approuter e deploy independentes; o repositório CAP contém apenas modelo e serviços.
- [ADR-0003 — PostgreSQL como banco de dados](architecture/adr/ADR-0003-postgresql-como-banco.md) — O banco de produção é PostgreSQL no BTP, acessado pelo plugin oficial @cap-js/postgres; testes rodam com SQLite em memória.
- [ADR-0004 — Metodologia como template adaptável, com um acordo de entrega comum](architecture/adr/ADR-0004-metodologia-como-template-e-acordo-de-entrega.md) — A metodologia chega a cada repositório como cópia adaptável com origem registrada; só um acordo de entrega curto, com sede única, é comum a todos; e o plano que coordena mais de uma frente vive num repositório de planejamento separado da execução.
- [ADR-0005 — Banco de dados e multitenancy como opções do template, decididos por ADR do produto](architecture/adr/ADR-0005-banco-e-multitenancy-como-opcoes-do-template.md) — O template não fixa um banco de dados único: banco e modelo de multitenancy são opções escolhidas na instanciação, e a decisão de cada produto vive em ADR do próprio produto.
- [ADRs — Registro de Decisões de Arquitetura](architecture/adr/README.md) — Regras do registro de decisões: numeração sequencial, formato fixo, corpo inalterável após aceite (adendos só na seção Observações) e substituição por ADR novo com arquivamento em `archived/`.
- [TEMPLATE_ADR — Esqueleto copiável de ADR](architecture/adr/TEMPLATE_ADR.md) — Esqueleto copiável de ADR: copie tudo abaixo da linha horizontal para `ADR-NNNN-<slug>.md` neste diretório e preencha os marcadores.

## docs/architecture/adr/archived/

- [ADR-0006 — Apps UI5 no repositório do produto, em diretório próprio, com contrato exclusivamente pela API](architecture/adr/archived/ADR-0006-apps-ui5-no-repositorio-do-produto.md) — Backend e apps UI5 de um mesmo produto vivem no mesmo repositório, em diretórios separados e implantáveis de forma independente; o único acoplamento permitido continua sendo a API dos serviços.

## docs/debt/

- [Dívidas Pendentes — view de trabalho por criticidade](debt/DIVIDAS_PENDENTES.md) — Índice priorizado das DTs em que dá para trabalhar, mais crítica no topo; o detalhe completo de cada uma vive na CONSOLIDADA.
- [Dívidas Represadas — trabalho deliberadamente adiado por gatilho externo](debt/DIVIDAS_REPRESADAS.md) — Recorte das DTs cuja execução hoje seria prematura ou impossível, cada uma com a condição de disparo conferível que a destrava.
- [Dívida Técnica — Registro Consolidado](debt/DIVIDA_TECNICA_CONSOLIDADA.md) — Registro canônico e fonte de verdade de todas as DTs ativas do projeto: descrição completa, arquivos, decisões e histórico de cada uma.
- [Dívida técnica — porta de entrada](debt/README.md) — Mapa dos registries de dívida técnica: o que está aberto, como fechar com prova e onde vive o histórico.

## docs/operations/runbooks/

- [Runbooks operacionais](operations/runbooks/README.md) — Contrato editorial dos runbooks: cada procedimento documenta sintoma, diagnóstico, ação e verificação com comandos concretos e output esperado.

## docs/process/

- [Acordo de entrega entre frentes](process/ACORDO_DE_ENTREGA.md) — O pouco que é comum a todos os repositórios: o necessário para integrar e aceitar uma entrega entre frentes. Todo o resto da metodologia é adaptável em cada repositório.
- [CHANGELOG da metodologia](process/CHANGELOG.md) — Registro versionado da evolução da metodologia PLAN/PROMPT/DT deste template; cada entrada espelha o valor do arquivo `TEMPLATE_VERSION` na raiz.
- [DT_GUIDE — Ciclo de vida da dívida técnica](process/DT_GUIDE.md) — Guia normativo de como registrar, priorizar, represar e fechar dívida técnica (DT): estados, transições, formatos de entrada e a regra remover-não-tachar.
- [Guia de criação de PLAN](process/PLAN_GUIDE.md) — Como escrever um documento PLAN — o registro de decisão arquitetural que precede toda execução — cobrindo backend CAP e, condicionalmente, apps UI5 e capacidades de IA.
- [Guia de Criação de PROMPT](process/PROMPT_GUIDE.md) — Guia unificado backend+frontend para redigir PROMPTs — o roteiro de execução derivado de um PLAN aprovado, validado em camadas estática e runtime.

## docs/process/templates/

- [TEMPLATE — Ficha de capacidade de IA](process/templates/TEMPLATE_FICHA_IA.md) — Esqueleto copiável da ficha de uma capacidade de IA: copie para `docs/ai/FICHA_<ID>.md`, substitua os `<PLACEHOLDERS>` e avance o campo Estado conforme a capacidade atravessa os portões.
- [TEMPLATE_GUIDE — Esqueleto de guia-receita](process/templates/TEMPLATE_GUIDE.md) — Esqueleto copiável para guias-receita: documentos que ensinam a estender o sistema num ponto de extensão previsto (novo provedor, novo tipo, novo módulo).
- [TEMPLATE — PLAN](process/templates/TEMPLATE_PLAN.md) — Esqueleto copiável de PLAN: copie para `docs/work/PLAN_<DOMINIO>_<SLUG>.md`, substitua os `<PLACEHOLDERS>` e apague o que não se aplica.
- [TEMPLATE — PLAN de coordenação](process/templates/TEMPLATE_PLAN_COORDENACAO.md) — Esqueleto copiável do PLAN que coordena mais de uma frente: copie para `docs/work/PLAN_PF_<SLUG>.md` no repositório de planejamento. As regras estão no acordo de entrega (`docs/process/ACORDO_DE_ENTREGA.md`, §4); o PLAN de cada frente segue o template de PLAN do repositório dela.
- [TEMPLATE — PROMPT (Formato B)](process/templates/TEMPLATE_PROMPT.md) — Esqueleto copiável de PROMPT Formato B: 7 Diretivas fixas, ETAPA 0 bloqueadora, validação Estática+Runtime e etapa final de sincronização de registries.

## docs/runtime/

- [Guia editorial — docs/runtime](runtime/guide.md) — Contrato editorial para documentar componentes de execução em background: workers standalone, schedulers in-process e afins.

## docs/standards/

- [Padrões de capacidades de IA](standards/ai-capabilities.md) — Golden path para construir capacidades de IA — geração embarcada, copiloto, agente e servidor MCP: arquitetura de referência, ficha, classe de risco, avaliação, liberação e operação, mais a parte que vale para agentes de desenvolvimento.
- [Padrões de Backend CAP](standards/cap-backend.md) — Normas de organização de `srv/`, handlers, validação server-side, i18n, modelo CDS, autorização e acesso a banco para o backend CAP (Node.js) deste repositório.
- [Armadilhas conhecidas (pitfalls)](standards/pitfalls.md) — Catálogo versionado das armadilhas genéricas de CAP, PostgreSQL, Cloud Foundry/BTP, UI5, processo e IA — cada item no formato Sintoma → Causa → Regra prática.
- [Padrões de teste](standards/testing.md) — Pirâmide de testes do projeto, contrato de saída 0/42/FAIL das suítes e receita para criar e rodar suítes novas com `npm test`.
- [Padrões UI5/Fiori (Frontend)](standards/ui5-frontend.md) — Normas obrigatórias para apps SAPUI5/Fiori: estrutura, manifest, i18n desde o dia 1, integração com shell/FLP e pipeline de build servido de `dist/`.

## docs/work/

- [Trabalho em execução — pares PLAN/PROMPT](work/README.md) — Onde vivem os pares PLAN/PROMPT em andamento, como nomeá-los e quando (e como) eles são arquivados em `done/`.

## docs/work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/

- [Anexo 1 — Levantamento dos repositórios e benchmark de mercado (2026-09-30)](work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/01-levantamento-e-benchmark.md) — Saída integral dos cinco leitores de repositório e dos seis pesquisadores de benchmark que sustentam o PLAN_PF_CAMADA_DE_TRABALHO, com comandos, números e fontes; agentes só de leitura, git status idêntico antes e depois.
- [Anexo 2 — Painel de desenhos concorrentes e síntese (2026-09-30)](work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/02-painel-de-desenhos-e-sintese.md) — Quatro desenhos (fiel à hipótese do operador, benchmark puro, menor mudança, plataforma limpa), três vereditos de juízes e a síntese que originou o desenho do PLAN_PF_CAMADA_DE_TRABALHO.
- [Anexo 3 — Revisão adversarial de leitura do PLAN (2026-09-30)](work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/03-revisao-adversarial-do-plan.md) — Quatro rodadas de revisão adversarial de leitura do PLAN, todas com impressão digital da árvore idêntica antes e depois. Rodada 1: oitenta e três achados de quatro revisores (conformidade ao PLAN_GUIDE, fatos, operador, engenharia) com o veredito de um verificador independente; 75 procederam e foram aplicados na revisão 2 do PLAN. Rodada 2: 31 achados sobre a aplicação e a coerência da rodada 1; 30 procederam e foram aplicados na revisão 3. Rodada 3: 33 achados sobre a aplicação da rodada 2, cada um julgado por dois céticos; 24 procederam e foram aplicados na revisão 4. Rodada 4 (ao final deste anexo), com escopo restrito às correções da rodada 3: 20 achados, 6 procederam, que são três defeitos distintos, aplicados na revisão 5.
- [Anexo 5 — Requisitos do operador e diagnóstico (2026-10-01)](work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/05-requisitos-do-operador-e-diagnostico.md) — As ressalvas do operador à revisão anterior do PLAN, o diagnóstico que as avaliou e a decisão do operador que orienta a revisão atual; o texto do operador está na íntegra no §2.
- [Anexo 6 — Revisão anterior do PLAN (2026-09-30), substituída](work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/06-revisao-anterior-do-plan.md) — Texto integral da revisão 5 do PLAN_PF_CAMADA_DE_TRABALHO, substituída em 2026-10-01 pelo desenho do anexo 5; preservado como evidência do desenho que o anexo 3 revisou. Não vigora. Os links foram convertidos em texto para não apontar caminhos que mudaram.
- [Anexos do PLAN_PF_CAMADA_DE_TRABALHO](work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/README.md) — Evidência de como o PLAN_PF_CAMADA_DE_TRABALHO foi produzido. O objetivo do PLAN é dar casa e contrato ao trabalho que atravessa repositórios, manter a execução no repositório de cada frente e definir o pouco que é comum entre elas. Nenhum anexo é normativo.

## docs/work/done/

- [work/done/](work/done/) — 4 arquivo(s) concluído(s): pares PLAN/PROMPT arquivados e DTs resolvidas (histórico, não indexado individualmente).

_42 documento(s) indexado(s) + 4 arquivado(s) em docs/work/done/._
