# Anexo 6 — Revisão anterior do PLAN (2026-09-30), substituída

Texto integral da revisão 5 do PLAN_PF_CAMADA_DE_TRABALHO, substituída em 2026-10-01 pelo desenho do anexo 5; preservado como evidência do desenho que o anexo 3 revisou. Não vigora. Os links foram convertidos em texto para não apontar caminhos que mudaram.

---


**TL;DR:** Três papéis de repositório, **produto**, **plataforma** (`mav-platform`, este repositório promovido) e **portfólio** (`mav-portfolio`, novo): o trabalho mora onde o diff mora e só o que atravessa repositórios sobe ao portfólio. O CTX volta a ser um repositório só por fusão em lugar, gated pelo operador e com plano B escrito; o kernel de IA nasce como pacote interno do CTX; a frente Azure só abre depois de um PR/FAQ e de três `PADR`. Resultado observável: nenhum PROMPT edita dois repositórios, a metodologia tem uma sede verificável por hash e o índice do portfólio é gerado a partir do manifesto.
**Status:** Planejamento
**Natureza:** PLAN **master de portfólio** (§3.7): seus filhos são PLANs, não PROMPTs; fecha ao fim do mínimo do §8.3 (#1 a #10), com nota de fecho listando em *Sucessor* cada filho ainda aberto, gated ou recusado.
**Dependências:** ADR-0001 (`../architecture/adr/ADR-0001-metodologia-plan-prompt-dt.md`) (vigente; recebe Observação quando a ADR-0004 for aceita), ADR-0004 (`../architecture/adr/ADR-0004-metodologia-como-pacote-e-plugin.md`), ADR-0005 (`../architecture/adr/ADR-0005-banco-e-multitenancy-como-opcoes-do-template.md`) e ADR-0006 (`../architecture/adr/ADR-0006-apps-ui5-no-repositorio-do-produto.md`) (as três em `Proposta`, criadas com este PLAN; ao serem aceitas, a 0005 substitui a ADR-0003 (`../architecture/adr/ADR-0003-postgresql-como-banco.md`) e a 0006 substitui a ADR-0002 (`../architecture/adr/ADR-0002-apps-ui5-em-shell-separado.md`), com arquivamento no mesmo ato), o golden path de IA 1.8.0 (ai-capabilities.md (`../standards/ai-capabilities.md`)) e o levantamento de 2026-09-30 (anexo A). `ctx:docs/work/PLAN_CTX_MASTER.md` é dependência de leitura (política de harvest §1.5); qualquer nota nele é do PLAN #12, gated.
**Escopo:** Docs | Processo (PLAN_GUIDE, PROMPT_GUIDE, DT_GUIDE, templates, skills) | Topologia de repositórios | Golden path (pacote, plugin, templates, migrações) | Capacidade de IA (kernel como pacote interno; nenhuma capacidade nova) | Infra Azure (estrutura, gated)
**Arquivos afetados:**
- `mav-portfolio/` (NOVO, PLAN #2) — `repos.json`, `AGENTS.md`, `CLAUDE.md`, `docs/adr/PADR-0000..0005`, `docs/prfaq/`, `docs/work/`, `docs/debt/DIVIDAS_CROSS.md`, `docs/registry/REGISTRY.md`, `docs/analises/`, `docs/platform/btp/INVENTARIO_RECURSOS_COMPARTILHADOS.md`, `INDEX.md` (gerado), `package.json`, `mav-docs.config.json`, `.claude/settings.json`, `.github/workflows/ci.yml`.
- Este repositório (`mav-cap-template`, promovido a `mav-platform` no mesmo git; PLANs #3 a #6, mais um PROMPT-filho de cada um dos guarda-chuvas #19, #20 e #21) — `packages/metodologia/` (sede: `docs/process/*.md` com guias, templates e `INVARIANTES.md`; `bin/mav-docs.js`; `lints/`; `harness/`; `migrations/`), `templates/cap-btp/`, `templates/game-web/`, `templates/infra/` e `templates/azure-service/` (filho plt do #19), `plugins/` (+ `plugins/.claude-plugin/marketplace.json`), `.github/workflows/*.yml` reutilizáveis, `CONTRATO.md`, `SCORECARD.md` (gerado), `docs/runbooks/`, `docs/standards/pitfalls-btp.md`, `docs/standards/agente-harness.md`; `docs/process/` deste repositório passa a cópia gerida pela própria publicação; removidos `TEMPLATE_VERSION`, `scripts/init-project.js`, `.claude/skills/` e `.claude/agents/` como cópia; `docs/architecture/adr/ADR-0001` ganha Observação; ADR-0002 e ADR-0003 vão para `archived/` quando 0006 e 0005 forem aceitas.
- Sede dos guias (PLAN #5): seção de trabalho cross-repo no PLAN_GUIDE, PROMPT_GUIDE §10 com cwd fixo na raiz do repositório e `Repo:` por ETAPA nos PROMPTs-filho (a linha que admite caminho absoluto sai), DT_GUIDE com prefixo de produto e `Credor`, cabeçalhos `Repositórios alvo` e `PLAN-pai` nos templates, `adr/README` com nível `PADR` e adoção pinada, `AGENTS.md` com invariantes por identificador.
- Repositórios consumidores, cada um por PLAN filho: `mav-crux-tactics` (#7), `site` (#8), `mav-context-engine-shell` (#9; `PLAN_CTXSHELL_CONTRATO_API` só no plano B), `mav-context-engine` (#11 a #17 e os filhos de #20 e #21, todos Proposta ao operador), `mav-azure-platform` (NOVO, filhos de #19 e #20, gated), `mav-ai-kernel` (NOVO, filho do #20, gated); os três repositórios do Sentinel e o shell arquivado recebem só o README de capa (filhos do #21).

**Repositórios alvo** (campo que o PLAN #5 formaliza no template; aqui como exemplo vivo; "filho de #N" é PROMPT-filho de um guarda-chuva que vive em `pf`):

| Repo (id) | PLAN filho | Estado | SHA validado |
|---|---|---|---|
| `pf` mav-portfolio | #1, #2, #10, #18; guarda-chuvas #19, #20, #21 (vivem em pf; só o #21 tem PROMPT-filho em pf) | Planejamento | — |
| `plt` mav-platform | #3, #4, #5, #6; filhos de #19, #20 e #21 | Planejamento | — |
| `crux` mav-crux-tactics | #7 | Planejamento | — |
| `site` site | #8 | Planejamento | — |
| `ctx-shell` mav-context-engine-shell | #9; `PLAN_CTXSHELL_CONTRATO_API` (só no plano B); filho de #21 (README de capa, só depois da fusão) | Planejamento | — |
| `ctx` mav-context-engine | #11 a #17; filhos de #20 e #21 (todos Proposta, gated) | Planejamento | — |
| `sen`, `sen-shell`, `sen-int` sentinel ×3 | filho de #21 (README de capa) | Congelado | — |
| `azp` mav-azure-platform | filhos de #19 e #20 (gated) | Planejado no manifesto | — |
| `krn` mav-ai-kernel | filho de #20 (gated; nasce no corte) | Planejado no manifesto | — |

---

## 0. Premissas — decisões já tomadas (não reabrir na execução)

| # | Premissa | Consequência no desenho |
|---|---|---|
| P1 | Existe uma camada de trabalho e de decisão que atravessa projetos, e ela ganha repositório próprio (pedido do operador, 2026-09-30) | Nasce `mav-portfolio`; o que atravessa repositórios (PLAN guarda-chuva, `PADR`, dívida cruzada, manifesto) só vive lá |
| P2 | Benchmark de mercado e padrões de arquitetura têm preferência sobre solução local (operador) | Toda decisão do §3 cita o padrão e a opção rejeitada; onde o desenho contraria a hipótese inicial do operador, a decisão correspondente (§3.1, §3.5, §3.6) diz por quê, com número |
| P3 | Adequar ou refazer numa arquitetura limpa em vez de carregar dívida (operador) | Plataforma e portfólio nascem limpos na forma; o código de produto migra **com história**; dívida entra só com consumidor identificado (`inv:sem-consumidor`); histórico arquivado (`done/`, `archived/`, `anexos/`) nunca é reescrito |
| P4 | Time de três pessoas mais o agente; a plataforma é a mais fina que ainda serve | Nada entra no pacote sem dois consumidores reais; toda decisão adiada carrega gatilho escrito; no máximo dois plugins por repositório |
| P5 | A metodologia PLAN → PROMPT → DT com DoD de três portas não muda; git é do operador e nunca é ETAPA; revisor adversarial é agente de leitura; uma regra tem UMA sede; ADR é princípio puro | Este PLAN muda **onde** os artefatos vivem e **como** viajam, não o que são; atos git são contexto (§8.4), nunca ETAPA, dependência nem item de validação |
| P6 | Nada se aplica ao `mav-context-engine` sem revisão do operador | Todo PLAN filho que toca o CTX nasce como Proposta; o plano B (§3.3) executa sem o portão |
| P7 | Módulos de IA e outros serviços podem virar aplicações independentes; construção de agentes e hardening são reutilizáveis entre projetos | Kernel de IA em ports and adapters como pacote interno do CTX (§3.5), MCP server como primeira superfície independente, corte para repositório próprio só no primeiro consumidor externo |

### 0.1 Correção de premissa herdada

**Hipótese de trabalho do levantamento: "separar o `/work` inteiro para um repositório dedicado resolve o PLAN que modifica o outro repositório"** — **não se verifica**. A causa medida é backend e frontend do mesmo produto em dois repositórios, não a localização do `/work`: `grep -lE "mav-context-engine-shell|apps/ctx-" ctx:docs/work/*.md ctx:docs/work/done/*.md | wc -l` → 73 de 134 arquivos; 33 dos 60 PLANs e 39 dos 72 PROMPTs do backend citam o shell; 33 das 83 linhas de DT pendente do backend são de shell; 0 `import` entre os dois repositórios (só API OData). **Citar não é editar:** só 17 dos 72 PROMPTs têm ETAPAs que editam `srv/` e `apps/ctx-*` no mesmo par; 55 dos 72 (76%) editam um repositório só; no shell, 7 dos 14 PLANs casam o texto "sem backend / sem schema" e 5 dos 14 citam dependência do motor, com 2 em ambos os conjuntos. Mover o `/work` governaria o sintoma e faria o caso majoritário pagar o preço do caso raro; fundir o produto remove a causa (§3.3).

### 0.2 Perguntas ao operador

**Bloco (a) — alteram este PLAN e fecham antes de `Planejado`** (viram P8 a P15 quando respondidas):

| # | Pergunta | Resposta padrão assumida |
|---|---|---|
| Q2 | `mav-cap-template` evolui para `mav-platform` no mesmo git, renomeado no GitHub com redirecionamento? | Sim; o rename é ato do operador e pode esperar a 2.0.0 publicada |
| Q3 | A pasta-mãe sai do OneDrive para um caminho sem acento, em cada uma das três máquinas? | Sim, **depois do #10** (as notas de memória do agente são indexadas pelo caminho da pasta) **e antes do #12** |
| Q4 | O baseline dos repositórios fica estabilizado antes de qualquer migração, e `mav-crux-tactics` e `vigilia-arte` passam a ter git (com ou sem LFS para os 155 MB de imagens da arte)? | Sim; quando e como versionar é do operador; os PLANs filhos assumem baseline estabilizado |
| Q9 | Default de banco e multitenancy do template `cap-btp`: `hana+mtxs` (produto vivo) ou `postgres` (ADR-0003)? | `hana+mtxs` como default e `postgres` como opção (mecanismo "default mais opção": ADR-0005, Proposta; o valor do default é premissa deste PLAN e vive no perfil `cap-btp`, §3.4) |
| Q10 | O namespace `ctx` de trabalho e dívida continua único, no backend, sem `docs/debt` no shell? | Sim; é o que já é de fato |
| Q13 | O shell (`mav-context-engine-shell`) está dentro ou fora da restrição "nada no `mav-context-engine` sem revisão"? | Fora, porque é outro repositório e o #9 não edita o backend; se dentro, o #9 vira Proposta |
| Q15 | Guias, templates de documento, `INVARIANTES.md`, lints genéricos e skills do plugin passam a evoluir só em `mav-platform`, e o CTX perde a edição local desses arquivos (latência de uma release por correção descoberta no produto)? | Sim; scripts próprios do CTX (os que não são cópia de lint do pacote) e extensões por perfil continuam onde estão |
| Q16 | Automação pode abrir PR de propagação e criar tags de release? | **Não**: o job publica relatório e proposta de bump como artefato e abre issue por consumidor; abrir PR, rodar `changeset version` e criar tag são do operador ou do Trusted Committer; o CI publica o pacote quando a tag existe |

**Bloco (b) — gated ou consumidas por um filho nomeado; a resposta ativa um caminho já escrito:**

| # | Pergunta | Resposta padrão assumida | Consome |
|---|---|---|---|
| Q1 | Aceita a fusão do CTX em lugar (`shell/` dentro de `mav-context-engine`, backend na raiz, dois roots npm na fase A)? | Sim, depois dos pilotos e com baseline estabilizado; se não, vale o plano B (§3.3) e a `PADR-0005` guarda o gatilho | #12; condiciona §3.3 opção A, §4.8, TC-PF-13 e TC-PF-14 |
| Q5 | Registry do pacote: GitHub Packages com escopo `@mav-security`, ou consumo por URL git com tag? | GitHub Packages, com fallback por URL git até o spike do `mbt build` passar | #4 |
| Q6 | Frente Azure: produto (porte do Sentinel, do CTX ou novo), tenancy (pool ou silo), stack, assinatura e tenant Entra, prazo, mais as 5 questões abertas de `sen:docs/PORTE_AZURE.md:454-460`? | Sem default para produto e stack: a resposta é o PR/FAQ; até lá nenhum recurso; IaC Bicep por padrão; tenant Entra existente | #18 |
| Q7 | Quem é o DRI de `mav-portfolio` e o primeiro DRI de `mav-platform`; quem é o Trusted Committer de cada repositório? | Operador em `mav-portfolio`; rotação trimestral em `mav-platform`; cada repositório com o dono de fato hoje | #2 |
| Q8 | Arquiva os três repositórios do Sentinel somente leitura depois do harvest e do snapshot do site? | Sim, sem renomear | #21 |
| Q11 | Aceita o prazo de adoção registrado no manifesto (crux e site em um ciclo após a 2.0.0; CTX na fusão) e um slot de 20 a 30 minutos na reunião semanal? | Sim; sem prazo o desenho vira dois golden paths coexistindo | #2, #6 |
| Q12 | Aprova a ordem dos portões do CTX (adoção 2.0 → fusão → triagem de dívidas → contrato de API → golden path de IA → `ai-core` → MCP), cada um como Proposta separada, com IA-F2b e IA-F2c fechadas antes dos PLANs de IA? | Sim, nessa ordem | Onda 3 |
| Q14 | Aceita fechar ou congelar os PROMPTs vivos do backend (3) e do shell (4) para abrir a janela do #12, e por quanto tempo? | Sim, uma janela de um ciclo; PLANs em `Planejamento` seguem, PLANs `Executado` sem nota de fecho são arquivados antes | #12 (§8.5) |

### 0.3 Vocabulário deste PLAN

- **PADR** — decisão de arquitetura de **portfólio**, com sequência própria, no repositório `mav-portfolio`; ADR sem prefixo é de produto ou do template.
- **PF, PLT, AZP, KRN** — domínios de PLAN e de PROMPT: portfólio, plataforma, Azure platform, kernel de IA (AZP e KRN só aparecem em PROMPT-filho, porque os PLANs que os tocam são guarda-chuvas em pf). **CTX**, **CTXSHELL**, **CRUX**, **SITE** — produtos.
- **`inv:<slug>`** ou **`inv:<produto>:<slug>`** — identificador estável de uma invariante da metodologia (sede: `INVARIANTES.md` do pacote) ou de um produto, usado no lugar do número.
- **`Repo:`** — campo obrigatório de toda ETAPA de PROMPT-filho (PROMPT com `PLAN-pai`): o repositório em cuja raiz a ETAPA roda. PROMPT de um repositório só roda na raiz dele e pode omitir.
- **`<id>:`** — prefixo do manifesto (`ctx:`, `ctx-shell:`, `pf:`) que resolve um caminho para a raiz do repositório correspondente; só é prefixo quando seguido de um caminho, e nunca colide com `inv:`.
- **IA-F2b, IA-F2c** — as frentes RELATORIO e COPILOTO do `PLAN_CTX_IA_NARRATIVA` do CTX (identificador estável; documento vivo de outro repositório, sem link); condição de portão de Q12.
- **IA-1 a IA-17** — as classes de discrepância de capacidade de IA que hoje vivem em ai-capabilities.md (`../standards/ai-capabilities.md`) §9.4 porque o REVIEW_GUIDE não está no template; o #3 as leva ao REVIEW_GUIDE do pacote.
- **MCP** — Model Context Protocol: protocolo pelo qual um agente consome ferramentas expostas por um servidor.
- **EF** — Especificação Funcional (a `EF-CTX-05` do copiloto vive hoje em `temp/`).
- **APIM** — Azure API Management. **OIDC** — OpenID Connect, a federação de identidade que os workflows usam no lugar de segredo. **mtxs** — `@sap/cds-mtxs`, o sidecar de multitenancy do CAP. **LFS** — Git Large File Storage.
- **DRI** — a pessoa que responde por um repositório transversal. **Trusted Committer** — quem aceita mudança de terceiros num repositório (InnerSource).
- **KEP, RFC** — repositórios de propostas separados do código (Kubernetes, Rust); a regra de corte "sobe ao central só o que tem impacto em múltiplos componentes" vem daí.
- **TVP** — Thinnest Viable Platform (Team Topologies): a plataforma mais fina que ainda serve.
- **LSC** — Large-Scale Change (Google): quem origina a mudança é dono da propagação.
- **PR/FAQ** — press release e FAQ de uma a duas páginas, lidos em silêncio antes de decidir uma frente (Amazon).
- **CAF, ALZ, AVM** — Cloud Adoption Framework, Azure Landing Zones e Azure Verified Modules (Microsoft).
- **oasdiff** — comparador de OpenAPI que detecta mudança incompatível; **AIP-180** — regras de evolução compatível de API (Google).
- **Changesets** — fluxo de release por pacote: um arquivo de mudança por PR, agregado em versão.
- **expand / migrate / contract** — ordem de mudança entre produtor e consumidor: aceitar o novo e o velho, migrar cada consumidor, remover o velho.
- **hoisting** — subir `node_modules` de subpastas para a raiz de um workspace npm.
- **T1 a T12** — as doze perguntas do modelo de ameaças da ficha de capacidade de IA (OWASP Top 10 Agentic e LLM), já no template.

---

## 1. Contexto

### 1.1 Estado atual

Medido em 2026-09-30 por leitura dos 12 diretórios da pasta `Projetos GIT - MAV` (7 repositórios git, 5 pastas sem git), sem alterar nenhum arquivo; comandos e saídas no anexo 1 (`anexos/PLAN_PF_CAMADA_DE_TRABALHO/01-levantamento-e-benchmark.md`).

**A metodologia é acoplada ao repositório do código por construção.**
- Os cinco lints de `npm run lint:docs` fixam a raiz em `scripts/..` por padrão; dois aceitam `--root` (lint-regra-uma-sede.js:71 (`../../scripts/lint-regra-uma-sede.js`), check-ai-capacidades.js:65 (`../../scripts/check-ai-capacidades.js`)), três não (lint-doc-links.js:46 (`../../scripts/lint-doc-links.js`), gen-index.js:41 (`../../scripts/gen-index.js`), lint-adr-principle.js:48 (`../../scripts/lint-adr-principle.js`)).
- O lint de links reprova link que resolva para fora do repositório e caminho absoluto (lint-doc-links.js:133-158 (`../../scripts/lint-doc-links.js`)) e ignora o que está em crase (`:78`); o PROMPT_GUIDE.md:71 (`../process/PROMPT_GUIDE.md`) admite caminho absoluto "quando o PROMPT cruza repositórios", contradição que só não estoura porque crase não é link.
- A guarda de IA exige ficha, código e suítes em subcaminhos fixos da mesma raiz (check-ai-capacidades.js:69-73 (`../../scripts/check-ai-capacidades.js`)); as skills leem `docs/work` e `docs/process/templates` pelo cwd e carregam 30 links relativos de três níveis para `docs/` (new-plan/SKILL.md:8 (`../../.claude/skills/new-plan/SKILL.md`)); o ADR-0001 (`../architecture/adr/ADR-0001-metodologia-plan-prompt-dt.md`) rejeita processo fora do repositório do código porque "fica invisível para agentes e não pode ser reforçado por lint/CI".

**O trabalho cross-repo já existe, sem sede nem guarda.**
- CTX: 240 linhas (375 ocorrências) com o prefixo do irmão `mav-context-engine-shell/` em 39 arquivos de `docs/work`, 237 delas em `done/` e 3 vivas (`PROMPT_CTX_MEDICAO_TRANSVERSAL.md:91,127,459`); 799 linhas (1.152 ocorrências) com `apps/ctx-` em 58 arquivos; tudo em crase (0 links markdown, porque o lint os reprova); três convenções de cwd convivem (raiz do backend: `PROMPT_CTX_MEDICAO_TRANSVERSAL.md:91,127`; pasta-mãe: `done/PROMPT_CTX_ADMIN_CONSUMO.md:254`; raiz do shell com caminho nu: `done/PROMPT_CTX_COPILOT_REFINO.md:117`); a guarda `ctx:scripts/check-prompt-validacoes.js:237` re-executa os `grep -c` (presentes em 68 dos 72 PROMPTs) com cwd fixo na raiz do backend.
- Shell: 0 dos 8 artefatos do template; 2 pares `PLAN_BACKEND_*` cuja "execução é do OPERADOR no repositório mav-context-engine"; consome a metodologia e as ADRs do backend por 16 linhas com `../mav-context-engine` em 9 arquivos (7 em documentos vivos, 7 em `done/`, 2 em `anexos/`; 5 dessas 16 são autorreferência `../mav-context-engine-shell`, logo 11 apontam de fato ao backend), que somam 16 links markdown (8 em documentos vivos, 8 em `done/`), com 4 profundidades diferentes; cita 13 ADRs do backend por número (10 delas em código de produção e de bancada); 7 PLANs e 4 PROMPTs vivos, 7 e 8 em `done/`; 81 commits.
- O acoplamento por código entre os dois é zero; o contrato é só a API OData, sem artefato versionado no shell (cerca de 30 nomes de entidades e actions escritos à mão, pelo regex do levantamento).
- Código citando documentos: 39 arquivos do CTX (`srv/`, `db/`, `mtx/`, `scripts/`, `mta.yaml`) citam `PLAN_`, `PROMPT_` ou `docs/work` (112 ocorrências pelo padrão `PLAN_[A-Z0-9_]+|PROMPT_[A-Z0-9_]+|docs/work/`, medidas em 2026-09-30; o #1 publica o filtro final); 79 arquivos `.js`/`.cds` citam `PLAN_` ou `ADR-00NN`; 75 do shell fora de `dist/`.

**A metodologia vive em cópias divergentes.**
- `TEMPLATE_VERSION`: template 1.8.0, CTX 1.7.0, `mav-game-template` 1.3.0, `mav-crux-tactics` 1.1.0 (contendo artefatos das 1.2.0 e 1.3.0 sem registro); guias em quatro cópias com quatro hashes; skills em cinco sedes (template 10, CTX `.claude` 8 e `.agents` 8, game 8, crux 7) com até quatro versões por skill; nenhum script, CI ou skill lê `TEMPLATE_VERSION`; pendências de retropropagação 1.6.0, 1.6.1 e 1.6.3 no CHANGELOG.md (`../process/CHANGELOG.md`); a 1.4.0 chegou ao CTX sem registro.
- ADR-0002, 0013 e 0014 têm assuntos diferentes no CTX e no Crux. O ID `DT-VALIDATION-RUNTIME-PENDING-01` nomeia ao menos onze dívidas (nove PROMPTs do shell o reutilizam, 26 ocorrências; a RESOLVIDA do CTX o registra duas vezes); o registry do CTX tem 83 linhas de DT (77 IDs com sufixo numérico mais 6 com slug) e cabeçalho dizendo 82.
- O CTX tem 41 scripts próprios, 27 deles com raiz do repositório fixada por `__dirname` (16 diretamente, 11 via `scripts/lib/guarda.js:62`).

**Trabalho e aprendizado sem casa.**
- `temp/healthcheck-mce-vs-sentinel` (9 docs, insumo declarado para PLAN/PROMPT do CTX); o par PLAN/PROMPT do site em `site:temporario/` (ignorado pelo git, `site:.gitignore:26`); 22 sondas de revisão do Crux em `mav-lab-conceitos/revisao-v9`, 16 com caminho absoluto do OneDrive e 6 com caminho relativo ao irmão; o build do site lendo o catálogo do Sentinel pelo irmão (`site:scripts/sync-sentinel-rule-catalog.mjs:10`); 735 linhas com `..` seguido de nome de repositório irmão em 168 arquivos (20 em código).
- 112 notas de memória do agente mais o índice na pasta-mãe, contra 0 nos subprojetos: o aprendizado cross-projeto navega pela memória, fora de qualquer lint, contra `inv:aprendizado-no-repo`.

**IA e Azure.**
- Módulo de IA do CTX: 7.694 linhas (`srv/ai-service.*`, `srv/ai/prompts`, `srv/lib/ai`); 8 módulos quase puros somam 1.516; a metade soldada ao domínio (5.089 linhas com o handler) lê 8 entidades do motor (Events, Findings, Jobs, RuleMatrices, RuleVersions, Rules, Sources, Systems); o módulo depende de 10 módulos do backend (destinations, rule-attributes, errors, job-queue, metering, tenant-settings-registry, tenant-plan, platform-reader, criticality, i18n-content; o anexo 1 escreve 11 enumerando estes 10) e de `@sap/cds`; o transporte é `@sap-cloud-sdk/http-client` com payload comparado a fixture congelada (`orchestration.js:40`, teste TC-IAN-8); o CTX não tem `prompts.lock.json`, `docs/ai` nem `test/evals`.
- Frente Azure: nenhuma linha de IaC, código ou workflow em repositório algum; a única análise é `sen:docs/PORTE_AZURE.md` (471 linhas, 2026-07-24, 5 questões abertas em `:454-460`, nunca citada pelo CTX).
- Sentinel (378 commits, parado desde 2026-08-04) foi portado ao CTX por cópia adaptada com origem em comentário (41 citações, 0 `require`), sob `PLAN_CTX_MASTER §1.5`; são 5 `mta.yaml` de deployables (CTX, shell do CTX e os três Sentinel), mais o esqueleto do template.

### 1.2 Problema

1. **Fronteira de repositório no lugar errado:** backend e frontend do CTX mudam juntos o tempo todo, e a metodologia não tem sede para o PLAN-pai que o PROMPT_GUIDE.md:54 (`../process/PROMPT_GUIDE.md`) já admite.
2. **Distribuição por cópia sem canal de atualização:** quatro cópias de guias e cinco sedes de skills, comparação manual por número que já falhou nos dois sentidos, e o template acumulando três camadas (metodologia, stack CAP, skills) que não chegam aos irmãos.
3. **Referência cross-repo sem guarda:** 256 linhas em crase ou link solto invisíveis ao lint, quatro profundidades de link, ADR e DT com IDs que colidem entre produtos.
4. **Sem lugar para o transversal:** decisões de portfólio dentro de um produto (cerca de 11 das 34 ADRs ativas do CTX, classificação por título e resumo, 7 fronteiriças, a confirmar no #1), recursos BTP compartilhados sem contrato escrito, aprendizado na memória do agente, frente Azure sem objeto.
5. **Reuso de IA por cópia:** o módulo que se quer reutilizar não segue a norma que o template publica e depende do runtime CAP até no transporte.

### 1.3 Objetivo (verificável)

- `pf:repos.json` lista todos os diretórios presentes na pasta-mãe (12 hoje, mais o próprio `mav-portfolio`) com papel, estado, dono e versão alvo da plataforma; `pf: npx mav-docs portfolio-index --check` → exit 0 e o mesmo comando confere que todo diretório consta do manifesto e todo item não `planejado` existe em disco.
- `pf:docs/adr/PADR-0000` a `PADR-0005` com `## Status` `Aceita`; `pf: npx mav-docs lint` → exit 0 (este PLAN master é isento do `xrepo-refs` por cabeçalho, §4.2, e tem os links relativos para `plt` e para os anexos convertidos pelo #2 em permalink com SHA ou identificador estável).
- Após a publicação da 2.0.0 (a tag é ato do operador, §8.4): `npm view @mav-security/metodologia version` → `2.0.0`; numa sessão em `mav-crux-tactics`, `claude plugin list` mostra `mav-metodologia@mav`, versão `2.0.0`, escopo `project`, habilitado; `crux: ls .claude/skills` → inexistente.
- Em cada consumidor ativo: `npx mav-docs check-vendored` → exit 0; `plt:SCORECARD.md` com a mesma versão em crux, site e shell.
- `grep -rnE '\.\./(mav-|site|sentinel)' <repo>/docs/work/*.md <repo>/docs/debt/*.md <repo>/docs/process/*.md` → 0 em todo repositório ativo, excluídos `done/`, `anexos/` e este PLAN master, que descreve a regra (a mesma isenção vale no lint, §4.2).
- Um PROMPT com `../<repositório-irmão>/` ou nome de irmão em qualquer linha viva reprova em `npx mav-docs lint` (`[xrepo-refs]`).
- Após a fusão (gated): `ctx: git log <merge>^2 -- apps/ctx-admin/webapp/controller/Admin.controller.js` alcança os commits do shell (a forma com `--follow` só entra se o spike do #1 a provar); `ctx: npm run lint:docs`, `npm run lint` e `cd shell && npm run lint` → exit 0.

---

## 2. Modelo de dados

**Sem schema change.** Este PLAN não toca `db/schema.cds` de nenhum produto; as 4 entidades `Ai*` do CTX ficam onde estão (§3.5).

**Grep validador dos recursos citados:**

| Recurso | Estado | Localização verificável |
|---|---|---|
| Lint de links com raiz única e crase ignorada | **Existente** | scripts/lint-doc-links.js:46,78,153-156 (`../../scripts/lint-doc-links.js`) |
| Isenção de "invariante N" só quando o outro arquivo é `AGENTS.md`; corpus não recursivo | **Existente** | scripts/lint-regra-uma-sede.js:97-108,190 (`../../scripts/lint-regra-uma-sede.js`) |
| Guarda de IA com diretórios fixos | **Existente** | scripts/check-ai-capacidades.js:69-73 (`../../scripts/check-ai-capacidades.js`) |
| Extração de título e resumo pelo `gen-index` | **Existente** | scripts/gen-index.js:96-114 (`../../scripts/gen-index.js`) |
| Harness de avaliação agnóstico | **Existente** | test/evals/support/eval-harness.js (`../../test/evals/support/eval-harness.js`) (`avaliar`, `executar`) |
| Re-execução de `grep -c` com cwd fixo | **Existente (CTX)** | `ctx:scripts/check-prompt-validacoes.js:237` |
| Política de harvest do Sentinel | **Existente (CTX)** | `ctx:docs/work/PLAN_CTX_MASTER.md` §1.5 |
| Guarda dos nomes servidos pelo shell | **Existente (shell)** | `ctx-shell:tools/check-registros-servidos.js` |
| ADR-0004, ADR-0005, ADR-0006 | **NOVAS (criadas com este PLAN, `Proposta`)** | docs/architecture/adr/ (`../architecture/adr/README.md`) |
| `mav-portfolio/repos.json` | **NOVO (PLAN #2)** | `pf:repos.json` |
| `PADR-0000` a `PADR-0005` | **NOVO (PLAN #2)** | `pf:docs/adr/` |
| `@mav-security/metodologia` (CLI `mav-docs`) | **NOVO (PLAN #4)** | `plt:packages/metodologia/` |
| Lints `xrepo-refs`, `cross-links`, `check-vendored`, `gitlink` | **NOVO (PLAN #4)** | `plt:packages/metodologia/lints/` |
| `plugins/.claude-plugin/marketplace.json` | **NOVO (PLAN #4)** | `plt:plugins/` |
| `docs/process/INVARIANTES.md` | **NOVO (PLAN #3)** | `plt:packages/metodologia/docs/process/INVARIANTES.md` (sede); cópia gerida em cada consumidor |
| `packages/ai-core` do CTX | **NOVO (PLAN #16, gated)** | `ctx:packages/ai-core/` |
| `mav-azure-platform` | **NOVO (PLAN #19, gated)** | repositório próprio |
| `mav-ai-kernel` | **NOVO (PLAN #20, gated)** | nasce por divisão de histórico de `ctx:packages/` no gatilho da `PADR-0004` |
| Operações `embed` e `moderate` da porta de modelo | **PENDENTE-CONSUMIDOR (comentadas — consumidor em #17 ou #20)** | `ctx:packages/ai-core/src/port.js`; não aparecem em §5 nem em §7 |

---

## 3. Arquitetura — decisões

### 3.1 Decisão central: onde mora o trabalho

Quatro desenhos foram levados a um painel de três juízes e sintetizados (anexo 2 (`anexos/PLAN_PF_CAMADA_DE_TRABALHO/02-painel-de-desenhos-e-sintese.md`)); o escolhido é a síntese, aqui chamada A. Veredito de cada juiz, em uma linha: o **juiz do operador** escolheu o desenho de plataforma limpa por responder aos quatro problemas com mecanismo e gatilho, respeitando as restrições fixas; o **juiz de engenharia** escolheu o de menor mudança por ser o único executável sem migração grande e apontou falha fatal na relocação do backend; o **juiz de benchmark** escolheu o de plataforma limpa e impôs a fusão de menor churn, invariantes por identificador e gatilho escrito em cada decisão adiada. A síntese enxerta essas três exigências.

| Critério | **A — trabalho onde o diff mora + portfólio só para o transversal (escolhida)** | B — todo o `/work` num repositório dedicado (hipótese inicial) | C — dois repositórios do CTX com convenções e sincronizador próprio, um repositório novo |
|---|---|---|---|
| Elimina o PROMPT que edita dois repositórios | Sim, na origem (fusão do CTX) e por lint (`xrepo-refs`) | Não: governa o sintoma; a fronteira errada continua | Não: adia com gatilho que a taxa medida já dispara |
| Custo para o caso majoritário (55 dos 72 PROMPTs editam um repositório só) | Nenhum: sessão na raiz do repositório, como hoje | Toda sessão nasce em outro repositório com `--add-dir`; lints reescritos em modo multi-raiz | Nenhum |
| Fidelidade ao benchmark | KEP só para o que atravessa componentes; Nygard e Thoughtworks "in sync with the code"; TVP | Inverte a regra em que os seis benchmarks convergem: o repositório de coordenação que muda os outros sem ser dono de nada (síntese do levantamento sobre o SWE-book cap. 22) | Acerta o roteamento, mas troca pacote e template por sincronizador próprio |
| Guardas | Todas continuam com raiz única; entram quatro lints novos (`xrepo-refs`, `cross-links`, `check-vendored`, `gitlink`) | Os cinco lints do template (§1.1) e os sete do CTX reescritos em modo multi-raiz, e o INDEX byte a byte muda | Todas |
| Prova de migração | Manifesto sha256 fora dos repositórios; nada se reescreve em `done/` | 125 arquivos de `done/` com links reescritos; prova degrada para "diff explicado" | Nada muda de lugar |
| Referência para uma startup em 2027 | Reconhecível: monorepo por produto, portfólio fino, plataforma como pacote | Não reconhecível | Não reconhecível (ferramenta própria) |

**B rejeitada:** centraliza todo o trabalho num repositório que não é dono de código e depende de lints multi-raiz nunca prototipados; a variante de mover só o trabalho vivo (`done/` imóvel) muda apenas a linha de prova de migração e mantém as demais razões. **C rejeitada:** resolve barato hoje e cobra o dobro depois; reinventa cruft/copier contra P2. **A escolhida**, com a regra em uma linha: *se o PROMPT edita arquivo em um repositório, o par vive nele; se edita em dois ou mais, o PLAN é guarda-chuva em `mav-portfolio` e cada repositório afetado recebe um PROMPT-filho próprio*. Invariante que a protege: `inv:um-prompt-um-repositorio`. O que o operador ganha: a dor real ganha lint, sede e protocolo. O que perde: a visão de "todos os PLANs num só lugar", substituída pelo índice gerado de `mav-portfolio` a partir dos cabeçalhos `Status:` de todos os repositórios do manifesto.

### 3.2 Topologia: três papéis, dois repositórios transversais

| Critério | **A — `mav-portfolio` (novo, irmão) + `mav-platform` (este repositório promovido) (escolhida)** | B — um único repositório transversal | C — pasta-mãe vira repositório git | D — monorepo MAV de tudo |
|---|---|---|---|---|
| Separa decisão (Governance Log) de referência (Reference Library) | Sim (TOGAF; lição Zalando 2020) | Não | Sim, com os riscos ao lado | Não |
| Risco git | Nenhum novo | Nenhum | Repositório aninhado vira gitlink `160000` no primeiro `git add .` sem `.gitignore` (comportamento do git, reproduzido em pasta temporária em 2026-09-30 com a saída literal no anexo 4 (`anexos/PLAN_PF_CAMADA_DE_TRABALHO/04-reproducao-gitlink.txt`)); `temp/` com 925 MiB; OneDrive | Requisitos de sigilo e ciclo distintos |
| Cadência e dono | Distintos: portfólio muda por decisão, plataforma por release | Um dono para dois ritmos | — | — |
| Custo | Um repositório novo; o template continua no mesmo git | Um novo | Zero, rejeitado pelo risco | Migração gigante |

**B rejeitada:** referência que ninguém mantém é o que aposentou o `engineering-principles` da Zalando. **C rejeitada** pelo gitlink, pelo tamanho e pelo OneDrive; a pasta-mãe continua workspace com `CLAUDE.md` curto apontando o manifesto. **D rejeitada** em uma frase: monorepo único exige requisitos iguais de sigilo e legal, e "not every organization is Google". Submódulos rejeitados (Pro Git; memória da casa).

| Repositório | Papel | Origem |
|---|---|---|
| `mav-portfolio` | Log de governança: `repos.json`, `PADR-*`, PLANs guarda-chuva e o master, `DIVIDAS_CROSS.md` (só IDs), `REGISTRY.md`, análises datadas, inventário BTP, `INDEX.md` gerado | Novo (#2) |
| `mav-platform` | Plataforma fina: pacote `@mav-security/metodologia`, `templates/cap-btp` e `templates/game-web` (mais `templates/infra` e `templates/azure-service` com o #19), marketplace de plugins, workflows reutilizáveis, `CONTRATO.md`, runbooks de plataforma, `SCORECARD.md` | `mav-cap-template` no mesmo git (Q2) |
| `mav-context-engine` | Produto CTX inteiro (backend na raiz, `shell/` por subtree, Q1), `packages/ai-core` | Existente; tudo gated |
| `mav-context-engine-shell` | Até a fusão: instância do golden path (plano B); depois: arquivado somente leitura (estado no manifesto) | Existente |
| `mav-crux-tactics`, `site` | Produtos consumidores (pilotos) | Existentes |
| `sentinel` ×3 | Referência congelada, arquivada (Q8), lida por permalink com SHA | Existentes |
| `mav-azure-platform` | Landing zone mínima do Azure (§3.6) | Novo, gated (#19) |
| `mav-ai-kernel` | Kernel de IA extraído (§3.5) | Novo, gated (#20) |
| `mav-game-template`, `mav-lab-conceitos`, `temp` | Dissolvidos após conferência de hash: `templates/game-web`; `crux:lab/`; item a item no #21 | Pastas sem git |

### 3.3 CTX: um repositório por produto, por fusão em lugar

| Critério | **A — `shell/` dentro de `mav-context-engine` por subtree (escolhida)** | B — repositório novo com backend em `apps/ctx-srv` | C — manter dois repositórios com protocolo LSC |
|---|---|---|---|
| Âncoras `arquivo:linha` intra-backend (83 linhas de DT, 68 PROMPTs com `grep -c`, 27 scripts com raiz fixa, `mta.yaml`, CI) | Intactas | Todas apodrecem em silêncio (falha fatal apontada pelo juiz de engenharia) | Intactas |
| Histórico do shell (81 commits) | Preservado; forma de consulta fixada pelo spike do #1 | Preservado | — |
| Resolve a causa (17 PROMPTs editando os dois lados) | Sim | Sim | Não; governa |
| Build | Fase A: dois roots npm no mesmo git (as 31 guardas de `check:front` e `tools/check-apps.js:80-112` intocadas); fase B (workspaces únicas) gated por spike e gatilho na `PADR-0005` | Muda tudo de uma vez | Nada muda |
| Princípio da ADR-0002 (contrato só pela API, zero `import`) | Preservado por `lint:fronteira`; a topologia é substituída por ADR local nova (`CTX/ADR-0041`) e, no template, pela ADR-0006 (`../architecture/adr/ADR-0006-apps-ui5-no-repositorio-do-produto.md`) | Idem | Preservado |

**B rejeitada** pela relocação do backend. **C** é o **plano B**, ativo desde o #9 e válido enquanto Q1 não for aceita: regra LSC (o PLAN vive no repositório que origina a mudança de contrato; com edição nos dois lados, PLAN guarda-chuva com PROMPT-filho em cada um), namespace `ctx` único de trabalho e dívida no backend (coluna `Repo` e campo `Credor`), `docs/api/BACKEND_VALIDADO.md` no shell com o SHA do backend validado, `oasdiff` nos dois, ETAPA 0 conferindo os dois SHAs pelo manifesto. A cerca do contrato OData é a do #14 (`oasdiff` e `check-registros-servidos` contra `main.v1.json`); `lint:fronteira` fecha a tentação de `require` entre `shell/` e `srv/` que a fusão cria (o shell já carrega cópia de `srv/lib/matrices.js` em `apps/shared/rule-policy.js`). A operação de subtree é ato git do operador; o PROMPT cobre o que vem depois (§4.8).

### 3.4 Distribuição do golden path: pacote, plugin e migrações

| Critério | **A — pacote npm + plugin + migrações codificadas (escolhida)** | B — cópia manual comparando `TEMPLATE_VERSION` (hoje) | C — `copier`/`cruft` (Python) | D — sincronizador próprio por hash |
|---|---|---|---|---|
| Canal de atualização | `npm i @mav-security/metodologia@2.x` + `npx mav-docs migrate` (duas fases) + bump de plugin | Nenhum executável | `copier update` | Script próprio |
| Stack | Node puro (time Node/Windows) | — | Terceira ferramenta; conflitos falsos | Node |
| Fidelidade ao benchmark | Rig packages, `eslint-config-*`, `nx migrate`/`ng update`, plugins do Claude Code | Anti-padrão medido | Padrão de mercado para esqueleto | Reinventa cruft |
| Guarda de drift | `check-vendored` (hash por arquivo) + `SCORECARD.md` | Nenhuma | `cruft check` | `kit:check` |

**B, C e D rejeitadas** pelos motivos da tabela e da ADR-0004 (`../architecture/adr/ADR-0004-metodologia-como-pacote-e-plugin.md`). **A escolhida**, em três camadas:

- **Esqueleto (dia 0):** um único mecanismo, `npx mav-docs create <perfil>`. Perfis e seus repositórios: `cap-btp` (CTX e o template), `game-web` (crux), `lite` (site: lint, work e debt, sem ADR obrigatório), `infra` (`mav-azure-platform`; o perfil nasce no filho plt do #19, em `templates/infra/`). Opções do `cap-btp`: namespace CDS, código do produto, `db=hana|postgres`, `mtx`, shell UI5 (ADR-0005 e ADR-0006); default `db=hana` com `mtx`, a combinação do produto de referência (regra 4 da ADR-0005), valor que vive no perfil `cap-btp` de `templates/cap-btp` e é entregue pelo #4.
- **Standards de stack** (`cap-backend.md`, `ui5-frontend.md`, `testing.md`, `pitfalls.md`): não fazem parte do pacote (ADR-0004); são semeados por `templates/<perfil>/docs/standards/` na instanciação e evoluem no repositório do produto; os guias do núcleo os citam por identificador estável. Melhoria genérica descoberta num produto é proposta ao template do perfil (#3 e #4 são os donos; depois, PLAN próprio de plataforma). Os aprendizados de plataforma vivem em `plt:docs/standards/pitfalls-btp.md` e `agente-harness.md`.
- **Metodologia executável:** `@mav-security/metodologia`, sede única em `packages/metodologia/docs/process/*.md` (guias, templates de documento, `INVARIANTES.md`); `docs/process/` de todo consumidor, inclusive de `mav-platform`, é cópia gerida por `npx mav-docs sync` e conferida por `check-vendored`. Os guias do núcleo são **autocontidos**: referência a documento fora de `docs/process` só por identificador estável (`standards/cap-backend §4`, `docs/ai/README`) ou por link para arquivo que o próprio pacote publica; os 48 links de stack que hoje vivem no corpo de PLAN_GUIDE (26), PROMPT_GUIDE (10) e DT_GUIDE (12) saem para `docs/process/extensoes/<GUIA>.<perfil>.md`, publicados pela mesma sede e resolvidos por perfil no `sync`; os templates de documento com seções de stack (§9 UI5 e §10 IA do TEMPLATE_PLAN) seguem a mesma regra (template base mais `extensoes/TEMPLATE_PLAN.<perfil>.md`, montados pelo `sync`). O cabeçalho "cópia gerida por `@mav-security/metodologia@X`; edite na sede" faz parte do arquivo publicado, como comentário HTML acima do título, para que a cópia seja idêntica byte a byte; `sync` termina rodando `gen-index`.
- **Skills, agente e hooks:** plugins de um marketplace privado hospedado neste repositório (`mav-metodologia`, `mav-cap`, `mav-game`, `mav-azure`), `version` em `plugin.json`, habilitados por repositório em `.claude/settings.json` de escopo `project` (no máximo dois por repositório). SKILL.md e agente referenciam guias por identificador estável ou por caminho em crase relativo ao cwd, nunca por link relativo (os 30 links de três níveis das skills e os 8 do agente revisor não sobrevivem ao empacotamento).
- **Versão e propagação:** a versão alvo de cada consumidor vive em `repos.json`; a instalada vive no `package.json` do consumidor; o `SCORECARD.md` compara as duas e nenhum outro arquivo repete a versão. Cada versão que muda estrutura acompanha `migrate-<de>-<para>` idempotente (fases gerar e aplicar). A propagação segue Q16: o job semanal gera relatório e proposta de bump como artefato e abre issue por consumidor; abrir PR, rodar `changeset version` e criar a tag são atos do operador ou do Trusted Committer; o CI publica quando a tag existe. Do lado consumidor, o auto-update do marketplace fica ligado em cada máquina (§8.4), porque o marketplace não tem campo para ligá-lo. `TEMPLATE_VERSION` morre. Este mecanismo é o que a Q15 pede que o operador aceite: guias e skills evoluem só na sede.

### 3.5 Kernel de IA: pacote antes de serviço, corte tardio

| Critério | **A — `packages/ai-core` dentro do CTX, corte no primeiro consumidor externo (escolhida)** | B — repositório `mav-ai-kernel` agora | C — microserviço de IA agora |
|---|---|---|---|
| Consumidores reais hoje | Um (CTX); Sentinel tem 0 menções ao CTX e nenhum módulo de IA; o template tem norma e harness, não cliente de modelo | Um | Um |
| Regra de três / late cut do CAP | Cumprida: fronteira sem `../`, portas e testes de contrato entregam o benefício sem release | Corte cedo | Corte cedo; a metade soldada ao domínio lê 8 entidades e escreve na apuração do produto |
| Conformidade com o golden path 1.8.0 | Pré-condição: #15 (ficha, `prompts.lock.json`, `test/evals`) antes do kernel | Kernel nasceria fora da norma | Idem |

**Escolhida A**, com as regras:
- Porta mínima `ModelPort {complete, trace}`, mensagens no estilo OpenAI, campo `extensions` explícito e registrado por chamada. `embed` e `moderate` ficam PENDENTE-CONSUMIDOR (§2): não há chamada de embedding nem de moderação no CTX (embedding só aparece como nome de modelo na configuração do grounding; o filtro de conteúdo é resultado de `complete`, não operação da porta).
- O adaptador `sap-orchestration` da fase 1 **mantém** o transporte `@sap-cloud-sdk/http-client` e o montador do corpo atuais (fixture TC-IAN-8 intacta); a migração para `@sap-ai-sdk/orchestration` entra na `PADR-0005` com gatilho "primeiro recurso do Orchestration que o POST manual não cobre".
- Portas injetadas pelo produto no lugar dos `require` do backend e do runtime: `DestinationResolver`, `Meter` dona das próprias transações (`checkBudget(tenant)`, `record(tenant, usage)`, no lugar do handle `cds` que `orchestrate` recebe hoje), `ErrorFactory`, `Vocabulary`, `Logger`. `lint:fronteira` reprova `require('../')`, `require('@sap/cds')` e `@sap-cloud-sdk/*` fora de `ai-core/src/adapters/`.
- Prompts em `packages/ai-core/prompts/<id>.v<N>.md` com `prompts.lock.json` conferido **em runtime** além do lint. Ficam no produto: a metade soldada ao domínio, as 4 entidades `Ai*`, o escopo `AI.Read`, a apuração por tenant (`CTX/ADR-0040`) e o hook de resource group do sidecar.
- Gateway comprado (orchestration do Generative AI Hub no BTP; APIM com políticas `llm-*` no Azure), nunca construído. A `PADR-0004` escreve o gatilho do corte (primeiro workload Azure que exija `ai-adapter-azure`, ou segundo produto); a norma de dois papéis (motor e consumidor, com ficha de consumo) entra na 2.x que acompanhar o corte, nunca antes.
- Primeira superfície independente: MCP server do CTX com no máximo três ferramentas, uma por domínio exposto (matrizes, regras, findings), somente leitura, registrado em `REGISTRY.md`, coerente com `CTX/ADR-0037`; o modelo de ameaças é o T1 a T12 da ficha da capacidade exposta, sem seção nova no template.
- Hardening em três camadas: T1 a T12 na ficha; Prompt Shields por configuração no gateway; guarda e harness 1.8.0 como biblioteca própria com evals (promptfoo só como executor opcional de red team).

### 3.6 Frente Azure: estrutura pronta, início gateado

- **Portão:** nada nasce antes de um PR/FAQ de uma a duas páginas em `pf:docs/prfaq/` (lido em silêncio pelos três antes de discutir) e de três `PADR`: linguagem de IaC, hierarquia de management groups e assinaturas, critério do que é compartilhado. É o PLAN #18.
- **Decidível sem produto (Q6):** IaC Bicep por padrão (Terraform só se subaccount BTP e assinatura Azure forem geridos no mesmo plano); tenant Entra existente; a seção BTP do `CONTRATO.md` nasce do inventário dos recursos compartilhados hoje (XSUAA e destination como `existing-service` criados pelo deploy do backend, `srv-host` e `app-host-id` fixos, ordem de deploy entre os 5 `mta.yaml`), para que a seção Azure nasça com a mesma fronteira.
- **Fica para #18 e #19:** o desenho alvo (hierarquia de management groups e assinaturas no molde CAF ISV Minimal, políticas, Foundry por ambiente, APIM só no segundo consumidor, Private Link a partir do BTP, identidade via IAS) entra no TL;DR do #18 como **proposta de partida a validar pelo PR/FAQ e pelas PADR**, não como decisão deste PLAN.
- **Rejeitado agora:** reservar pasta de "recursos compartilhados" sem objeto (mapa velho que vira comportamento errado do agente); repositório de pipelines separado (workflows reutilizáveis vivem em `mav-platform`).

### 3.7 Convenções transversais

- **PLAN master de portfólio** (este): vive em `pf:docs/work/PLAN_PF_<SLUG>.md`, seus filhos são PLANs, fecha ao fim do mínimo declarado (§8.3) com nota de fecho listando em *Sucessor* cada filho aberto, gated ou recusado.
- **PLAN guarda-chuva:** `pf:docs/work/PLAN_PF_<SLUG>.md` com cabeçalho `**Repositórios alvo:**` (tabela repo × PROMPT-filho × estado × SHA validado); ordem *expand → migrate → contract* quando há produtor e consumidor; fecha só com todos os filhos em `done/` e o *contract* executado; nunca promete atomicidade. PROMPT-filho: `<repo>/docs/work/PROMPT_<DOMINIO>_<SLUG>.md` com `**PLAN-pai:**` e `Repo:` em toda ETAPA; termina com as três portas daquele repositório; pode ser executado por agente que só vê um repositório.
- **Decisões:** `PADR-NNNN` em `pf:docs/adr`, no formato da casa (Contexto, Decisão, Alternativas rejeitadas, Consequências, `## Status` ao final com data), princípio puro no documento inteiro conforme `inv:adr-principio-puro`; quem foi consultado (inclusive o revisor adversarial de leitura, provado por hash antes e depois) fica registrado no anexo do PLAN que a materializa, nunca no corpo da PADR. ADR de produto mantém número local; citação fora do repositório é qualificada (`CTX/ADR-0013`, `CRUX/ADR-0013`, `PLT/ADR-0004`); adoção por Observação ou ADR curta "adota PADR-NNNN@sha"; precedência: `PADR` vence, exceção local exige ADR com data de expiração. **Sede entre ADR do template e PADR:** as ADRs do template são a origem das regras que já decidem (ADR-0004: três camadas, invariante por identificador, diferença observável por relatório; ADR-0006: produto inteiro num repositório); as `PADR-0001` a `PADR-0003` as citam de forma qualificada como origem e só acrescentam o que é de portfólio (§4.6). Princípio genérico continua em `standards/`.
- **Referências a outro repositório, três tipos, cada um com uma guarda:** (1) mesmo repositório: link relativo (lint inalterado); (2) evidência: permalink `https://github.com/Mav-Security/<repo>/blob/<sha40>/<caminho>#L<n>`, em link ou nu em prosa, ou a forma curta em crase `ctx@<sha7>:srv/lib/credit-weights.js:33`, conferidos por `cross-links` (§4.2); (3) documento vivo: identificador estável (`PROMPT_GUIDE §5.4`, `PADR-0003`, `PLAN_PF_<SLUG>`). Link relativo para irmão e caminho absoluto são proibidos em documento vivo; `docs/work/done/**`, `anexos/**` e `adr/archived/**` são histórico: neles o lint lista referência que não resolve como `não conferido`, nunca FAIL. Comando que lê outro repositório usa prefixo `<id>:` em crase, resolvido pelo manifesto com cwd por ETAPA.
- **Invariantes por identificador**, nunca por número: `docs/process/INVARIANTES.md` (sede no pacote, cópia gerida no consumidor) define `inv:indice-gerado`, `inv:dod-tres-portas`, `inv:uma-sede`, `inv:git-do-operador`, `inv:sem-consumidor`, `inv:adr-principio-puro`, `inv:revisor-leitura`, `inv:aprendizado-no-repo`, `inv:ia-governada`, `inv:um-prompt-um-repositorio`; invariante local ganha o prefixo do produto dentro do identificador (`inv:crux:crivo-de-design`). A migração reescreve "invariante N" pela tabela N × slug de cada repositório e a isenção numérica do lint morre com ela (§4.7).
- **Dívida:** arquivo versionado no repositório da dívida; ID `DT-<PRODUTO>-<DOMINIO>-<NN>` (CTX mantém `DT-CTX-*`, cobrindo backend e shell); campo `Credor: <repo>`; DT de porta 3 numerada no registry, nunca localmente no PROMPT; dívida que exige mudança em dois repositórios vira PLAN guarda-chuva e entra em `DIVIDAS_CROSS.md` só por ID; nada migra de registry; triagem por natureza com `leitor ≠ escritor` é PLAN próprio e gated; as 237 IDs do Sentinel não entram em lugar nenhum.
- **`AGENTS.md`** canônico e neutro de ferramenta em cada repositório (menos de 200 linhas, só fatos locais); `CLAUDE.md = @AGENTS.md`; o que precisa valer sempre vira hook do plugin.
- **Sessões:** trabalho de um repositório abre na raiz dele; PLAN guarda-chuva abre em `mav-portfolio` com `--add-dir` por repositório alvo e `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1`; `/new-work` só em `mav-portfolio`; `/new-prompt --repo` e `/run-prompt --repo` executam com cwd na raiz do repositório declarado; sessões na nuvem (sem plugins locais) são leitura.
- **Módulo é código, aprendizado é documento:** módulo viaja por pacote com versão (cópia só com origem declarada no cabeçalho, até o terceiro consumidor); aprendizado vive em `pitfalls.md` do produto, `pitfalls-btp.md` e `agente-harness.md` da plataforma ou `references/` do plugin; a memória do agente vira cache com uma linha por nota apontando a sede e, até a gravação pelo PLAN dono, a seção do anexo do #10 que guarda o conteúdo.

### 3.8 Diagrama

```
  mav-platform (este repo, promovido)                 mav-portfolio (novo)
  packages/metodologia  -> @mav-security/metodologia  repos.json  PADR-*  docs/work/PLAN_PF_*
  templates/{cap-btp,game-web}  plugins/ (marketplace)  DIVIDAS_CROSS  REGISTRY  analises  platform/btp
  .github/workflows reutilizáveis  CONTRATO.md  SCORECARD.md  docs/runbooks
            |  npm i @2.x  +  plugin  +  npx mav-docs sync|migrate           |  PLAN guarda-chuva -> PROMPT-filho por repo
            v                                                                 v
  mav-context-engine (srv/ db/ docs/ test/ | shell/ por subtree, Q1 | packages/ai-core)   mav-crux-tactics (lab/)   site
  packages/ai-core -> mav-ai-kernel (gated: divisão de histórico no 1º consumidor externo)  mav-azure-platform (gated)
  sentinel x3: arquivados, lidos por permalink com SHA      pasta-mãe: workspace (CLAUDE.md), nunca git
```

**Tabela de corrida:** não se aplica (nenhum caminho novo atua sobre estado que um caminho existente também alcança).

---

## 4. Implementação

O detalhe de cada componente é dos PLANs filhos (§8). Aqui ficam as decisões que não podem ser empurradas para a execução. O contrato do pacote (§4.4), o marketplace (§4.5), o antes e depois do lint (§4.7) e a tabela de corte do kernel (§4.9) ficam neste master, e não nos filhos #4 e #16, porque a revisão adversarial (anexo 3: eng-6, eng-11, eng-12 e eng-15) exigiu especificação verificável aqui; o tamanho resultante é decisão documentada de portfólio (PLAN_GUIDE §9), e os filhos herdam esses trechos por referência, sem reescrevê-los.

### 4.1 `pf:repos.json` (NOVO) — trecho do manifesto que os lints e as skills leem

```json
{
  "workspace": "..",
  "repos": [
    { "id": "pf",  "nome": "mav-portfolio",  "papel": "portfolio",  "estado": "ativo", "git": true,  "url": "https://github.com/Mav-Security/mav-portfolio", "branch": "main", "shaValidado": null, "dono": "operador", "plataformaAlvo": "2.0.0", "perfil": "lite",   "plugins": ["mav-metodologia"], "adocaoAte": "2026-11-30" },
    { "id": "ctx", "nome": "mav-context-engine", "papel": "produto", "estado": "ativo", "git": true, "url": "https://github.com/Mav-Security/mav-context-engine", "branch": "vini", "shaValidado": null, "dono": "operador", "plataformaAlvo": "2.0.0", "perfil": "cap-btp", "plugins": ["mav-metodologia", "mav-cap"], "adocaoAte": "na-fusao" },
    { "id": "arte", "nome": "vigilia-arte", "papel": "conteudo", "estado": "ativo", "git": false, "url": null, "branch": null, "shaValidado": null, "dono": "operador", "plataformaAlvo": null, "perfil": null, "plugins": [], "adocaoAte": null }
  ]
}
```

Trecho: o #2 completa uma entrada por diretório da pasta-mãe, inclusive `mav-portfolio` (ids: `pf`, `plt`, `ctx`, `ctx-shell`, `sen`, `sen-shell`, `sen-int`, `crux`, `game`, `lab`, `site`, `arte`, `temp`) e as entradas `planejado` (`azp`, `krn`). Regras: `id` é o prefixo aceito em `<id>:caminho` e em `<id>@<sha7>:caminho:linha`, sem distinção de caixa, e só é prefixo quando seguido de um caminho (contém `/` ou nome de arquivo); todo identificador de invariante começa por `inv:`, por isso `<id>:` nunca colide com ele; `plataformaAlvo` é a versão que o portfólio espera (a instalada vem do `package.json` do consumidor); `adocaoAte` é o prazo de adoção que a `PADR-0002` manda declarar aqui, e o `SCORECARD.md` o cobra: aceita data ISO ou o marcador `na-fusao` (Q11), que o scorecard trata como "sem prazo enquanto Q1 não for aceita" e, aceita a fusão, como a data do aceite mais um ciclo; `estado ∈ {ativo, congelado, arquivado, planejado, dissolvido}`. JSON, não YAML: os scripts continuam Node puro. A pasta-mãe recebe um `CLAUDE.md` de até 40 linhas apontando este arquivo e **não** vira repositório.

### 4.2 Lints de referência (pacote): o que muda e o que não muda

- **`doc-links`** mantém a proibição de link relativo para fora (lint-doc-links.js:153-156 (`../../scripts/lint-doc-links.js`)) e ganha duas coisas: URL do host da organização (`https://github.com/Mav-Security/<repo>/blob/<ref>/<caminho>`) deixa de ser ignorada como esquema e é entregue ao `cross-links`; e `docs/work/done/**`, `docs/work/anexos/**` e `adr/archived/**` são histórico: alvo inexistente ou fora do repositório vira `não conferido` listado, nunca FAIL.
- **`cross-links`** (NOVO) é a única sede da conferência de evidência entre repositórios. Extrai (a) URLs do host em link ou nuas em prosa e (b) a forma curta em code spans pela regex `\b(<ids do manifesto, sem caixa>)@([0-9a-f]{7,40}):([^\s:`]+)(?::L?(\d+))?`. Resolve em dois passos no checkout irmão indicado pelo manifesto: `git rev-parse --verify <sha>^{commit}` (falha = `não conferido`) e `git cat-file -e <sha>:<caminho>` (falha = quebrado); com linha, avisa quando o símbolo citado saiu da linha no HEAD. Ref que não é SHA reprova em link de evidência. Sem manifesto ou sem irmão clonado, lista `não conferido` e nunca inventa OK. **Modo estrito** (CI, sem irmãos clonados): confere por `gh api repos/Mav-Security/<repo>/contents/<caminho>?ref=<sha40>` com um token de leitura da organização, fato de ambiente descrito em §8.4; sem token, o CI roda o modo local.
- **`xrepo-refs`** (NOVO): em documentos vivos de `docs/work`, `docs/debt` e `docs/process` (corpo inteiro, inclusive crase, excluídos `done/` e `anexos/`) reprova o padrão `(^|[^\w])\.\./(<nome de repositório do manifesto>)/` e o nome nu de repositório irmão seguido de `/`; em PROMPT com `PLAN-pai`, reprova ETAPA sem `Repo:`. O prefixo `<id>:` é a forma aceita. **Isenções, as únicas:** o PLAN master de portfólio, identificado pelo cabeçalho `**Natureza:** PLAN **master de portfólio**`, porque descreve a regra e o manifesto com os nomes reais; e o texto que documenta a própria regra e o campo `manifesto` nos guias (a seção cross-repo do PLAN_GUIDE que o #5 escreve vive em `docs/process`, dentro do escopo do lint), que usa o marcador `<repo>` no lugar de nome real, que o padrão não casa. Nenhuma outra allowlist.
- **`check-vendored`** (NOVO): sha256 de cada arquivo listado em `.mav-docs/vendored.json` contra o da versão instalada do pacote; edição local reprova, sem allowlist.
- **`gitlink`** (NOVO): reprova entrada `mode 160000` em `git ls-files -s`.
- Nenhum lint ganha modo multi-raiz: cada um continua rodando na raiz do seu repositório. O manifesto é localizado por `mav-docs.config.json` (`"manifesto": "../mav-portfolio/repos.json"`, com override pela variável `MAV_MANIFESTO`).

### 4.3 Cabeçalhos do PLAN guarda-chuva e do PROMPT-filho (TEMPLATE_PLAN e TEMPLATE_PROMPT ganham os campos no #5)

```markdown
**Repositórios alvo:**                           (PLAN, em pf:docs/work/PLAN_PF_<SLUG>.md)
| Repo | PROMPT-filho | Estado | SHA validado |
|---|---|---|---|
| ctx | `PROMPT_CTX_<SLUG>` (expand) | Planejado | — |
| ctx-shell | `PROMPT_CTXSHELL_<SLUG>` (migrate) | — | — |
| ctx | `PROMPT_CTX_<SLUG>_CONTRACT` (contract) | — | — |

**PLAN-pai:** PLAN_PF_<SLUG> (mav-portfolio)      (PROMPT, em <repo>/docs/work/)
## ETAPA 1 — <título>
**Repo:** ctx
**Arquivos:** `srv/lib/x.js` — …                 (relativo à raiz de ctx)
```

### 4.4 `@mav-security/metodologia` — contrato do pacote

- `package.json`: `"name": "@mav-security/metodologia"`, `"version": "2.0.0"`, `"bin": { "mav-docs": "bin/mav-docs.js" }`, `"files": ["bin", "lints", "docs/process", "templates", "harness", "migrations"]`, `"engines": { "node": ">=20" }`; zero dependências de runtime.
- Subcomandos: `lint` (12 lints: os 5 do template, `doc-links` com a verificação `adr-archived` inclusa, `index`, `regra-uma-sede`, `adr-principle` e `ai-capacidades`; 3 absorvidos do CTX, `prompt-validacoes` com prefixo `<id>:`, `prompt-idioma` e `adr-mapa`; e 4 novos, `xrepo-refs`, `cross-links`, `check-vendored` e `gitlink`; `adr-principle` aceita o padrão `PADR-`; `ai-capacidades` lê o mapa de diretórios), `gen-index`, `portfolio-index` (lê `Status:` e `Repositórios alvo` dos PLANs dos repositórios do manifesto; `--check` byte a byte; confere diretório × manifesto), `sync`, `migrate <de> <para> --gerar|--aplicar`, `scorecard`, `create <perfil>`.
- `mav-docs.config.json` por repositório: `{ "perfil": "cap-btp|game-web|lite|infra", "manifesto": "../mav-portfolio/repos.json", "ia": { "camada": "srv/lib/ai", "prompts": "srv/ai/prompts", "fichas": "docs/ai", "evals": "test/evals" } }`. O mapa de IA substitui os subcaminhos fixos de check-ai-capacidades.js:69-73 (`../../scripts/check-ai-capacidades.js`); a raiz da busca de literais de operação continua `srv/` no perfil `cap-btp`.
- Comandos no Windows: `npx mav-docs <sub>` (o shim de `node_modules/.bin` não executa com `node`).
- Publicação por Changesets independentes (pacote, cada plugin, cada template); o CI recusa PR sem changeset e compara o hash de `plugins/` com a `version` declarada. A 2.0.0 do #4 sai antes de o #6 instalar essa guarda; #6 a instala antes do segundo release.

### 4.5 Marketplace de plugins (NOVO) — `plt:plugins/.claude-plugin/marketplace.json`

```json
{ "name": "mav", "owner": { "name": "MAV Soluções" },
  "plugins": [
    { "name": "mav-metodologia", "source": "./mav-metodologia", "description": "new-plan, new-prompt, new-adr, new-guide, close-dt, run-prompt, verify-docs, new-work; agente revisor-adversarial de leitura; hook Stop com mav-docs lint" },
    { "name": "mav-cap",  "source": "./mav-cap",  "description": "sessao-dev, new-ai-capability, run-evals" },
    { "name": "mav-game", "source": "./mav-game", "description": "new-ajuste" },
    { "name": "mav-azure","source": "./mav-azure","description": "vazio até a frente Azure" } ] }
```

Consumidor: `.claude/settings.json` com `extraKnownMarketplaces` escrito à mão (`{"source": "github", "repo": "Mav-Security/mav-platform", "path": "plugins/.claude-plugin/marketplace.json"}`, porque `marketplace add` não aceita subcaminho) e `enabledPlugins`. `claude plugin list` mostra `mav-metodologia@mav` com versão, escopo e status em campos próprios. As cópias em `.claude/skills` e `.agents/skills` dos consumidores só são removidas pela migração **depois** do spike de descoberta por cwd (#1).

### 4.6 `PADR` — esqueleto e adoção

Mesmo esqueleto do TEMPLATE_ADR.md (`../architecture/adr/TEMPLATE_ADR.md`): título, resumo de uma frase, Contexto, Decisão, Alternativas rejeitadas, Consequências, `## Status` ao final com data; sem seção `Advice` no corpo (quem foi consultado e a prova de hash do revisor de leitura vão para o anexo do PLAN #2). Regra de sede (§3.7): o que uma ADR do template já decide não é redecidido numa `PADR`; a `PADR` cita a ADR de origem de forma qualificada e acrescenta só o que é de portfólio. Fundadoras:

- `PADR-0000` — escopo do log: entra o que afeta dois ou mais repositórios, contrato entre deployables, recurso compartilhado, posicionamento de módulo de IA; regra de existência: log sem consumo é revisado.
- `PADR-0001` — três papéis de repositório e o que vive em cada um; referência congelada é arquivada e lida por permalink. Cita `PLT/ADR-0006` como origem de "produto inteiro num repositório", sem redecidir.
- `PADR-0002` — adoção da plataforma tem prazo declarado no manifesto e cobrança por relatório gerado (scorecard). Cita `PLT/ADR-0004` como origem das três camadas e da diferença observável por relatório.
- `PADR-0003` — referências entre repositórios por tipo (§3.7), IDs de DT com prefixo de produto e `Credor`, citação qualificada de ADR. Cita `PLT/ADR-0004` como origem de "invariante por identificador".
- `PADR-0004` — gateway comprado, kernel em ports and adapters, gatilho do corte.
- `PADR-0005` — o que não se adota agora, cada item com o seu gatilho nominal; os limiares numéricos vivem no manifesto e no PLAN #2: Nx/Turborepo, Pact, Langfuse/MLflow, LiteLLM, sub-issues, Terraform do BTP, workspaces únicas no CTX, `@sap-ai-sdk/orchestration`, APIM, fusão se recusada.

### 4.7 `lint-regra-uma-sede` — o que muda em `referencia()`

```js
// ANTES (scripts/lint-regra-uma-sede.js:190)
if (/AGENTS\.md$/.test(outroArquivo) && /invariante\s+\d+[a-c]?/i.test(t)) return true;
// DEPOIS (packages/metodologia/lints/regra-uma-sede.js)
if (/(AGENTS|INVARIANTES)\.md$/.test(outroArquivo)) {
  const m = /\binv:([a-z0-9-]+(?::[a-z0-9-]+)?)\b/.exec(t);          // inv:<slug> ou inv:<produto>:<slug>
  if (m && SLUGS.has(m[1])) return true;                               // SLUGS carregado uma vez de INVARIANTES.md
  if (m) falhas.push({ arquivo, linha, msg: `inv:${m[1]} não existe em INVARIANTES.md` });
}
// 'invariante N' deixa de isentar: a migração 1.x-para-2.0 reescreve as citações pela tabela N × slug do repositório.
```

`corpus()` ganha `addDir('docs/process/extensoes', () => true)` (hoje `addDir` lê só arquivos do diretório dado, lint-regra-uma-sede.js:97-108 (`../../scripts/lint-regra-uma-sede.js`)). Como as cópias verbatim são byte a byte iguais à sede, a duplicata entre família e produto deixa de ser possível por construção, sem modo multi-raiz.

### 4.8 CTX — fusão em lugar (gated; a operação de subtree é do operador)

```text
mav-context-engine/
  srv/ db/ mtx/ test/ scripts/ content/ docs/     <- intocados (âncoras arquivo:linha preservadas)
  shell/                                          <- o repositório do shell inteiro, layout interno intacto
    apps/ctx-* approuter/ workzone/ tools/ mta.yaml package.json (workspaces próprias, fase A)
  packages/ai-core/                               <- #16 (depois)
  docs/work/  (+ done/shell/)  docs/architecture/adr/ADR-0041-shell-no-repositorio-do-produto.md (NOVA)
  package.json -> lint:docs (pacote), lint:fronteira, build:srv, build:shell; eslint ignores ['gen/**', 'shell/**']
```

- `docs/work` unificado: os 7 PLANs e 4 PROMPTs vivos do shell entram em `docs/work/` do CTX com nome intacto; as 2 revisões e `anexos/` seguem `work/README §5` (Anexos de um par) do pacote, absorvido do CTX pelo #3; `done/shell/` recebe os 7 PLANs e 8 PROMPTs concluídos; `PLAN_BACKEND_CREDIT_LINE_REGRA` já terá sido proposto ao backend pelo #9 e, se ainda vivo, entra como PLAN comum do produto.
- Só documentos **vivos** são reescritos: o prefixo do irmão vira `shell/`, o caminho nu `apps/ctx-` ganha `shell/`, e o nome do repositório sem `..` idem, em `docs/work`, `docs/debt` (`DIVIDA_TECNICA_CONSOLIDADA.md`) e na extensão local que herdar `PROMPT_GUIDE:237`; as 237 linhas em `done/` e os 8 links em `done/` do shell ficam como histórico (regra do §4.2). O lint `prompt-validacoes` do pacote re-executa os `grep -c` dos PROMPTs vivos com os caminhos novos e tem de reproduzir os números registrados.
- ETAPA de desinstanciação: o shell deixa de ser consumidor separado — saem `shell/docs/process`, `shell/AGENTS.md`, `shell/CLAUDE.md`, `shell/.claude`, `shell/.mav-docs` e `shell/.github`; `shell/docs` fica só com documentação de app; `check-vendored` e `lint:docs` rodam só na raiz.
- CI raiz roda `lint:docs`, `lint` (com `shell/**` ignorado pelo eslint do backend; o shell mantém o seu), `lint:fronteira`, testes dos dois lados e `cds compile`; `mbt build` na raiz e em `shell/` a partir de `git status --short` vazio (o deploy do shell leva o working tree inteiro); openapi commitado com baseline de `oasdiff`.
- Nota datada no cabeçalho e na P5 do `PLAN_CTX_MASTER` registrando que o produto passa a um repositório só (Proposta).

### 4.9 `ctx:packages/ai-core` (gated) — o corte de cada módulo

| Módulo hoje (`srv/lib/ai/`) | Linhas | Destino | Porta injetada |
|---|---|---|---|
| orchestration.js | 420 | `ai-core/src/adapters/sap-orchestration.js`, transporte `http-client` mantido | `DestinationResolver`, `Meter` (dona das transações; sai o parâmetro `cds`), `ErrorFactory`, `Logger` |
| model-policy, prompt-registry, json-response, resource-groups, grounding, redactor, evidence-redaction | 1.096 | `ai-core/src/*` | `Logger` (resource-groups), `DestinationResolver` (grounding), `Vocabulary` (redactor) |
| context-builder*, analysis-planner, narrative, metering, factsheet, ai-service.js | 5.089 | **ficam** em `srv/` (leem 8 entidades do motor; apuração do produto) | — |
| `srv/ai/prompts/*.md` (8 arquivos) | 683 | `ai-core/prompts/<id>.v<N>.md` + `prompts.lock.json` (lint **e** runtime) | — |

Pré-condições duras: baseline estabilizado; #15 executado; IA-F2b e IA-F2c fechadas; aceite do operador. Prova: as 9 suítes de IA (~8.900 linhas) verdes contra a porta antes e depois, com a fixture TC-IAN-8 intacta; mutação sobre o adaptador com dublê do provedor ensinado com a regra medida; `grep -rnE "require\('(\.\./|@sap/cds|@sap-cloud-sdk)" packages/ai-core/src --include=*.js` → só dentro de `adapters/`.

---

## 5. Testes

### 5.1 Cenários

| # | Cenário | Setup | Request | Esperado |
|---|---|---|---|---|
| TC-PF-1 | URL de evidência com SHA resolve | Manifesto; irmão clonado | `npx mav-docs lint` sobre doc com `https://github.com/Mav-Security/mav-context-engine/blob/<sha40>/srv/lib/credit-weights.js#L33` | OK (`rev-parse` e `cat-file -e`) |
| TC-PF-2 | Evidência sem irmão clonado | Irmão ausente, sem token | Mesmo doc | `não conferido` listado, exit 0; em modo estrito com token, conferido por `gh api`; sem token no CI, modo local |
| TC-PF-3 | Link relativo para irmão em doc vivo; o mesmo em `done/` | Qualquer repositório | `npx mav-docs lint` | Vivo: `[doc-links] resolve para fora do repositório`; em `docs/work/done/`: `não conferido`, exit 0 |
| TC-PF-4 | PROMPT vivo com o prefixo do irmão em qualquer linha (inclusive crase) | `mav-docs.config.json` presente | `npx mav-docs lint` | `[xrepo-refs]` exit 1 |
| TC-PF-5 | PROMPT com `PLAN-pai` e ETAPA sem `Repo:` | idem | `npx mav-docs lint` | `[xrepo-refs] ETAPA sem Repo:` exit 1 |
| TC-PF-6 | Guia gerido editado localmente; cabeçalho removido | 1 byte alterado; cabeçalho apagado | `npx mav-docs check-vendored` | exit 1 nos dois casos, nomeando arquivo e versão; INDEX regenerado no mesmo ato do `sync`, com o resumo do guia intacto |
| TC-PF-7 | Índice do portfólio defasado | PLAN guarda-chuva muda de `Status` | `npx mav-docs portfolio-index --check` | exit 1; `--gen` conserta |
| TC-PF-8 | Migração idempotente | Repositório em 1.1.0 (crux) | `migrate 1.1 2.0 --gerar` duas vezes | Relatórios idênticos; `--aplicar` seguido de `--gerar` → "nada a fazer" |
| TC-PF-9 | Plugin descoberto por cwd | Sessão em `mav-crux-tactics` sem `.claude/skills` | `claude plugin list --json`; `/new-plan` | `mav-metodologia@mav`, `version` `2.0.0`, escopo `project`; a skill cria o PLAN em `docs/work` do crux |
| TC-PF-10 | Release sem bump | Working tree com `plugins/mav-metodologia/skills/new-plan/SKILL.md` alterado e sem changeset | Lint de changeset e hash de `plugins/` (#6; o mesmo que o CI de `mav-platform` roda) | exit 1 (hash de `plugins/` ≠ versão declarada) |
| TC-PF-11 | `PADR` com arquivo:linha ou data fora de `Status` | `PADR-0003` com "lint-doc-links.js:154" | `npx mav-docs lint` (adr-principle) | exit 1 (princípio puro) |
| TC-PF-12 | Gitlink acidental | Clone de produto dentro de `mav-portfolio/` adicionado ao índice | `npx mav-docs lint` | `[gitlink] mode 160000` exit 1 |
| TC-PF-13 | Fusão preserva âncoras (gated; especificado em #12) | CTX após subtree | `npx mav-docs lint` (`prompt-validacoes`) nos PROMPTs vivos; `git log <merge>^2 -- apps/ctx-admin/...` | Mesmos números registrados; commits do shell alcançados |
| TC-PF-14 | `lint:fronteira` (gated; #12) | `require('../../srv/x')` dentro de `shell/` | `npm run lint:fronteira` | exit 1 |
| TC-PF-15 | Trava de prompt em runtime (gated; #16) | `prompts.lock.json` com hash diferente do arquivo | `ai-core` carrega o prompt | Recusa tipada |
| TC-PF-16 | Invariante citada por número após a migração | Documento não migrado com "invariante 8" | `lint-regra-uma-sede` | exit 1 apontando `npx mav-docs migrate`; `inv:sem-consumidor` aceito; `inv:inexistente` reprova |
| TC-PF-17 | Perfil `lite` sem `docs/standards` nem `docs/ai` | Consumidor mínimo (site) | `npx mav-docs lint` | exit 0 (guias autocontidos) |
| TC-PF-18 | Forma curta de evidência | `ctx@<sha7>:srv/lib/credit-weights.js:33` em crase | `cross-links` | resolve; caminho inexistente no SHA → quebrado; SHA ausente no irmão → `não conferido` |
| TC-PF-19 | Plugin empacotado sem link relativo | `plugins/` | `grep -rnoE "\]\(\.\./" plugins/` | 0 hits |
| TC-PF-20 | Kernel sem runtime CAP (gated; #16) | `@sap/cds` ausente do `node_modules` | `require('ai-core/src')` | Carrega sem erro; só `adapters/` exige o SDK |

### 5.2 Cadeia de observação — a sessão do agente num repositório consumidor

| # | Elo | Fonte de verdade | Ação se quebrar |
|---|---|---|---|
| 1 | Operador abre `claude` na raiz de `mav-crux-tactics` | `claude plugin list` → `mav-metodologia@mav`, versão `2.0.0`, `project`, habilitado | `.claude/settings.json` sem `enabledPlugins` ou marketplace sem credencial git; versão diferente da publicada: auto-update desligado na máquina ou `/plugin marketplace update mav` não rodado |
| 2 | `/new-plan` cria o par em `docs/work` do crux | `ls docs/work/PLAN_*.md` novo; `head -3` mostra o esqueleto do template gerido | `docs/process/templates` ausente → `sync` não rodou |
| 3 | `npm run lint:docs` roda os lints do pacote | `[doc-links] OK`, `[check-vendored] OK`, `[index] OK` | `package.json` sem `@mav-security/metodologia` ou versão antiga (scorecard mostra) |
| 4 | Índice do portfólio vê o PLAN novo | `pf: npx mav-docs portfolio-index --gen` lista `PLAN_<DOM>_<SLUG>` com `Status` | `repos.json` sem o crux ou sem checkout ao lado |
| 5 | `SCORECARD.md` da plataforma | Linha do crux com versão `2.0.0`, lint exit 0, vendored exit 0, dentro de `adocaoAte` | Job semanal não rodou ou consumidor fora do manifesto |

Não há persistência em banco; a fonte de verdade é o sistema de arquivos e a saída dos comandos.

---

## 6. Riscos

| # | Risco | Impacto | Mitigação |
|---|---|---|---|
| R1 | Operador recusa a fusão do CTX (Q1) | Perde-se o principal mecanismo de eliminação do trabalho cross-repo | Plano B embutido e executado cedo (#9); `PADR-0005` guarda o gatilho e a forma da fusão; o resto do desenho independe |
| R2 | Relocação ou reescrita apodrece âncoras `arquivo:linha` em silêncio | DTs, PROMPTs e scripts do CTX perdem a prova | Fusão **em lugar**; `done/` e `anexos/` nunca reescritos; o lint `prompt-validacoes` do pacote reproduz os números; manifesto sha256 conferido por script independente |
| R3 | Dois golden paths coexistindo por tempo indefinido | A divergência que se quer eliminar continua | Prazo de adoção no manifesto (Q11); scorecard semanal; pilotos antes do CTX; nenhuma correção nos guias 1.x após a 2.0.0 |
| R4 | Plataforma e portfólio sem dono apodrecem | Manifesto velho vira comportamento confiantemente errado do agente | DRI nomeado (Q7); slot semanal; lint do índice; job semanal; regra de existência na `PADR-0000` |
| R5 | Windows, OneDrive e caminho acentuado quebram subtree, `cds build` e `mbt` | Migração trava | Q3 (depois do #10, antes do #12); ensaio do subtree em pasta temporária; `mbt` global; `git status --short` vazio como pré-condição |
| R6 | Perda silenciosa de documento na migração, com prova que se auto-aprova | Histórico perdido | Manifesto sha256 gerado antes e salvo fora dos repositórios; conferência por outro script; contagens inventariadas batendo; revisor de leitura com hash antes e depois |
| R7 | Pacote privado não resolve no `mbt build`; marketplace por caminho local falha no Windows; sessões na nuvem sem plugins | Consumidores não recebem a plataforma | Spikes no #1; fallback por URL git com tag; cópias antigas de skills só apagadas depois do spike |
| R8 | Versão do plugin ou do pacote não sobe e ninguém recebe a mudança | A retropropagação pendente em outra roupa | Lado produtor: lint de changeset e hash de `plugins/`, scorecard, job semanal; lado consumidor: auto-update do marketplace ligado por máquina (§8.4) e elo 1 da cadeia conferindo a versão |
| R9 | Guias geridos editados à mão; extensões locais em conflito com a sede | Drift | `check-vendored` sem allowlist; especificidade em `extensoes/`; a reconciliação (#3) consolida as quatro versões dos guias e as cinco sedes de skills antes do primeiro `sync`; Q15 |
| R10 | Citações de `PLAN_`, `PROMPT_` e `ADR-00NN` em código (39 arquivos do CTX com `PLAN_`/`PROMPT_`/`docs/work`; 79 com `PLAN_` ou ADR em `.js`/`.cds`; 75 do shell) perdem sentido | Rastreabilidade | Nada renumera; ADRs ficam no repositório do código que as cita; só decisões de portfólio ganham `PADR`, com Observação na origem; o #1 fixa o filtro publicado |
| R11 | Kernel extraído cedo ou nunca; porta cresce até expor cada parâmetro de provedor | Acoplamento ou abstração morta | Gatilho na `PADR-0004`; fase 1 já entrega o benefício; `extensions` explícito; `embed` e `moderate` só com consumidor |
| R12 | Frente Azure começa antes do PR/FAQ, ou com assinatura única; stack escolhida inviabiliza o kernel Node | Recursos que não movem | Dependência dura das três `PADR`; hierarquia é saída do #18, não deste PLAN; schemas JSON neutros do port como contrato para outra linguagem |
| R13 | Colisões de ID de DT e contagens divergentes contaminam a triagem | Dívida real descartada ou tudo carregado | Tabela ID × sede no #1 com os nove do shell e os dois do CTX; contagem única; `inv:sem-consumidor`; fechamento com nota e permalink recuperável |
| R14 | Três pessoas com várias identidades git, commits em lote, PLANs semanas fora do git | SHAs validados e propagação por issue inúteis | Trusted Committer por repositório; PR e trailer ficam como recomendação na seção de contribuição do `CONTRATO.md` de `mav-platform`, nunca como norma nem como item de validação; o job abre issue e espera |
| R15 | O painel de revisão é declarado, não reexecutado; hipóteses marcadas (região do subaccount, `azd` em subdiretório, marketplace por caminho local, `git log --follow` após subtree); as lacunas da fase 1 não foram cruzadas com os benchmarks do mesmo levantamento | Decisão sobre fato não medido | Todas as hipóteses viram spike ou medição do #1, primeiro da fila, só leitura nos repositórios |
| R16 | Mover a pasta-mãe antes do #10 deixa as 112 notas de memória fora do carregamento automático do agente | Aprendizado cross-projeto inacessível durante a migração | Ordem Q3 após #10; o #10 lê o diretório de memória por caminho explícito e exporta para o anexo do #10 antes de qualquer mudança; contagem antes e depois |
| R17 | Links de stack no corpo dos guias quebram o lint nos consumidores sem `docs/standards` ou `docs/ai` | `lint:docs` reprova em site, crux e no próprio pacote | Guias autocontidos (§3.4); extensões por perfil; TC-PF-17; dono: #3 |

---

## 7. Checklist

Verificável ao fim das Ondas 1 e 2; os itens gated ficam nos PLANs filhos. **cwd:** raiz do repositório indicado pelo prefixo; sem prefixo, raiz de `mav-platform`.

- [ ] `pf: ls repos.json docs/adr/PADR-0000*.md docs/adr/PADR-0005*.md` → 3 arquivos
- [ ] `pf: npx mav-docs portfolio-index --check` → exit 0, saída "N diretórios, N entradas, 0 divergências" (entradas `planejado` contadas à parte)
- [ ] `pf: grep -c "^Aceita" docs/adr/PADR-000*.md` → `1` em cada um dos 6 arquivos, na forma `arquivo:1` (linha de `## Status`)
- [ ] `pf: grep -c "gatilho:" docs/adr/PADR-0005*.md` → ≥ 9
- [ ] `ls packages/metodologia/bin/mav-docs.js packages/metodologia/docs/process/INVARIANTES.md packages/metodologia/migrations/migrate-1.7-to-2.0.js` → 3 arquivos; `ls packages/metodologia/migrations/migrate-1.1-to-*.js packages/metodologia/migrations/migrate-1.3-to-*.js` → a cadeia declarada de 1.1 (crux) e 1.3 (game) até 2.0 existe
- [ ] `grep -c "inv:" packages/metodologia/docs/process/INVARIANTES.md` → ≥ 10
- [ ] `grep -oE "\]\(\.\./[^)#]+" packages/metodologia/docs/process/PLAN_GUIDE.md packages/metodologia/docs/process/PROMPT_GUIDE.md packages/metodologia/docs/process/DT_GUIDE.md | grep -vc process` → 0 (guias autocontidos)
- [ ] `grep -rnoE "\]\(\.\./" plugins/` → 0 hits
- [ ] `ls TEMPLATE_VERSION scripts/init-project.js .claude/skills .claude/agents` → inexistentes
- [ ] `ls plugins/.claude-plugin/marketplace.json plugins/mav-metodologia/.claude-plugin/plugin.json` → 2 arquivos; `grep -c '"owner"' plugins/.claude-plugin/marketplace.json` → 1
- [ ] `grep -n '"version"' plugins/mav-metodologia/.claude-plugin/plugin.json packages/metodologia/package.json` → ambos `2.0.0`
- [ ] Após a publicação da 2.0.0 (a tag é ato do operador, §8.4; item de observação, não de validação do executor): `npm view @mav-security/metodologia version` → `2.0.0`; no fallback por URL git, `crux: npm ls @mav-security/metodologia` mostrando `2.0.0`
- [ ] `grep -c "Repositórios alvo" packages/metodologia/docs/process/templates/TEMPLATE_PLAN.md` → 1; `grep -c "PLAN-pai" packages/metodologia/docs/process/templates/TEMPLATE_PROMPT.md` → 1
- [ ] `grep -n "absolutos quando o PROMPT cruza repositórios" packages/metodologia/docs/process/PROMPT_GUIDE.md` → 0 hits
- [ ] `grep -n "PADR" docs/architecture/adr/README.md` → ≥ 1; `grep -n "ADR-0004" docs/architecture/adr/ADR-0001-metodologia-plan-prompt-dt.md` → 1 (Observação; hoje 0); `ls docs/architecture/adr/archived/ADR-0002* docs/architecture/adr/archived/ADR-0003*` → 2 arquivos (após aceite de 0006 e 0005)
- [ ] `pf: grep -c "PLT/ADR-000[46]" docs/adr/PADR-0001*.md docs/adr/PADR-0002*.md docs/adr/PADR-0003*.md` → ≥ 1 em cada (ADR do template citada como origem, §4.6)
- [ ] `pf: ls ../CLAUDE.md` → existe; `pf: wc -l ../CLAUDE.md` → ≤ 40; contagem de notas de memória antes e depois registrada no anexo do #10 (N = N)
- [ ] `crux: npx mav-docs check-vendored` → exit 0; `crux: ls .claude/skills` → inexistente; idem em `site:` e `ctx-shell:`
- [ ] `crux: grep -rnE '\.\./(mav-|site|sentinel)' docs/work/*.md` → 0; idem `site:` e `ctx-shell:`
- [ ] `site: ls docs/work/PLAN_*REPOSICIONAMENTO*.md docs/work/PROMPT_*REPOSICIONAMENTO*.md` → 2 arquivos; `site: ls temporario/reposicionamento-site-2026-09/T02_PLAN_*.md` → inexistente; `site: ls data/rules-catalog/SOURCE.json` → existe
- [ ] `grep -c "^|" SCORECARD.md` → N + 2 (cabeçalho e separador da tabela), com N = entradas de `pf:repos.json` com `estado` `ativo` e `plataformaAlvo` não nulo; coluna `lint` = 0 nas N linhas, por inspeção
- [ ] `node test/lib/test-check-ai-capacidades.js && node test/lib/test-eval-harness.js` → verdes após o mapa de diretórios; `grep -c "mutação" docs/process/CHANGELOG.md` → 2 (hoje 1, a entrada da 1.8.0; a linha nova é a da 2.0.0, com o escore da rodada reexecutada e o SHA lido por leitura independente)
- [ ] `npm run lint:docs && npm test` verdes neste repositório; `pf: npm run lint:docs` verde (com este PLAN master em `pf:docs/work`, isento do `xrepo-refs` por cabeçalho, §4.2, e com os links relativos convertidos pelo #2)

---

## 8. Ordem de execução — portfólio de PLANs

### 8.1 Tabela do portfólio

Legenda de linhas estimadas (código, scripts e documentação normativa; docs de PLAN excluídos): P ≈ até 300, M ≈ 300 a 700, G ≈ 700 a 1.500 dividido em PROMPTs irmãos.

| # | PLAN (repositório) | TL;DR | Depende de | Linhas estimadas / PROMPTs |
|---|---|---|---|---|
| **Onda 1 — fundação (6 PLANs, 12 PROMPTs)** | | | | |
| 1 | `PLAN_PF_BASELINE_E_INVENTARIO` (nasce neste repositório; o par é copiado para pf no #2 e os originais são removidos no #4) | Fecha as lacunas de medição antes de mover qualquer coisa (manifesto sha256 salvo fora dos repositórios; links de `docs/work` por pasta alvo; código citando PLAN/ADR com o filtro publicado; tabela ADR × produto; tabela `DT-VALIDATION-RUNTIME-PENDING` × sede com os nove do shell e os dois do CTX; contagem única de DTs; diff das 4 cópias de guias e das 5 sedes de skills com sede canônica por arquivo; matriz cds/node/UI5/mbt; âncoras cross-repo vivas; resources dos 5 `mta.yaml`; classificação das 112 notas; cruzamento das lacunas com os benchmarks) e roda os spikes que decidem ferramentas (subtree em pasta temporária medindo `git log --follow`, `--full-history` e `<merge>^2`; marketplace e descoberta de skills por cwd; escopo npm privado dentro do `mbt build`; `cross-links` contra as 256 linhas; hoisting do shell; `check-ai-capacidades --root` no CTX). Só leitura nos repositórios; spikes em pasta temporária, marketplace descartável e versão descartável no registry | baseline estabilizado (§8.4) | M / 2 |
| 2 | `PLAN_PF_DECISOES_FUNDADORAS` (pf) | PROMPT 1, conteúdo: cria `mav-portfolio` com `repos.json` completo, PR/FAQ desta reestruturação lido em silêncio, `PADR-0000` a `PADR-0005` (consulta e prova de hash do revisor no anexo), cópia deste PLAN e do par do #1 (PLAN e PROMPTs) em `pf:docs/work` e dos quatro anexos e do README de capa em `docs/analises`, com o sha256 de cada original gravado num manifesto fora dos repositórios no ato da cópia e antes de converter os links relativos (para `plt`, para os anexos e o do README para este PLAN) em permalink com SHA ou identificador estável (§3.7); os originais em plt ficam até o #4; inventário BTP estático (resources dos `mta.yaml`) com a parte viva (`cf services`) como ETAPA que depende de credencial do operador. Sem pacote ainda, o DoD documental do PROMPT 1 é `ls` e JSON válido. PROMPT 2, adoção, depois do #4 pronto para publicar: `package.json` com o pacote, `mav-docs.config.json`, `.claude/settings.json`, `ci.yml`, `INDEX.md` e índice do portfólio gerados, `pf: npx mav-docs lint` verde | 1; aceite das `PADR`; o PROMPT 2 depende do #4 | M / 2 |
| 3 | `PLAN_PLT_RECONCILIACAO_DAS_SEDES` (plt) | Sede canônica por arquivo; absorção do que só existe no CTX (REVIEW_GUIDE, 1.6.x, `work/README §5` de anexos, diff e versão canônica de `adr-mapa` e dos `prompt-*`, sem editar lint: os lints entram no pacote pelo #4) e nos jogos (AJUSTES); os 48 links de stack dos três guias saem para `extensoes/<GUIA>.cap-btp.md`; regra de composição dos templates por perfil; `INVARIANTES.md` por identificador com a tabela N × slug de cada repositório; IA-1..IA-17 de volta ao REVIEW_GUIDE. Revisão adversarial obrigatória | 1 | M–G / 2 |
| 4 | `PLAN_PLT_NASCIMENTO` (plt) | `mav-cap-template` vira `mav-platform` 2.0.0 no mesmo git: `packages/metodologia` (CLI, os 12 lints com `gitlink`, `sync`, `portfolio-index`, migrações, harness), `templates/cap-btp` (com `shell/` endurecido do CTX e opções `db`/`mtx`) e `templates/game-web`, `create`, plugins e marketplace (com `owner`), workflows `docs-lint` e `cap-mta-deploy`, `CONTRATO.md` v0, runbooks e standards de plataforma, ADR-0004 aceita com Observação na ADR-0001, ADR-0005 e ADR-0006 aceitas com arquivamento da 0003 e da 0002 e relink, CI com mutação reexecutada e renderização dos templates; remoção em plt dos originais deste master, do par do #1 e de `docs/work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/` após `pf: ls` da cópia e sha256 de cada original conferido contra o manifesto que o #2 gravou no ato da cópia; pronto para publicar (a publicação ocorre quando a tag existe, ato do operador, Q16 e §8.4) | 2 (PROMPT 1 e `PADR` aceitas), 3 | G / 4 (pacote e CLI; templates; plugins; workflows e CI) |
| 5 | `PLAN_PLT_TRABALHO_CROSS_REPO` (plt) | Seção de trabalho cross-repo no PLAN_GUIDE (roteamento, guarda-chuva, master de portfólio, expand/migrate/contract, DoD do pai), PROMPT_GUIDE §10 com cwd fixo na raiz do repositório e `Repo:` por ETAPA nos PROMPTs-filho (remove a linha que admite absoluto), DT_GUIDE com prefixo de produto e `Credor`, cabeçalhos do §4.3 nos templates, `adr/README` com `PADR` e adoção pinada, `AGENTS.md` por identificador. Só guias, templates e README de ADR (os lints e as skills são do #4) | 3 (mesmo repositório que #4, regiões disjuntas; paralelo) | M / 1 |
| 6 | `PLAN_PLT_PROPAGACAO` (plt) | Job semanal que gera relatório e proposta de bump e abre issue por consumidor (Q16); `SCORECARD.md` com `adocaoAte`; lint que recusa release sem changeset e sem bump | 4, 2 | P–M / 1 |
| **Onda 2 — pilotos (4 PLANs, 4 PROMPTs)** | | | | |
| 7 | `PLAN_CRUX_ADOCAO_PLATAFORMA` (crux) | Pacote, plugins `mav-metodologia` e `mav-game`, `migrate 1.1 2.0`, re-key `DT-CRUX-*`, `mav-lab-conceitos` absorvido em `lab/` com as 22 sondas reescritas para caminho intra-repo; grava em `docs/standards/pitfalls.md` as notas que o anexo do #10 destina ao crux | 4, 10; baseline do crux estabilizado | P / 1 |
| 8 | `PLAN_SITE_ADOCAO_E_CATALOGO` (site) | Perfil `lite`; par do reposicionamento sai de `site:temporario/` para `docs/work`; snapshot versionado do catálogo de regras com `SOURCE.json` substitui a leitura do irmão no build; `ARQUIVO_MORTO.md` para as execuções; grava as notas que o anexo do #10 destina ao site | 4, 10; baseline do site estabilizado | P–M / 1 |
| 9 | `PLAN_CTXSHELL_INSTANCIA` (ctx-shell; Proposta se Q13 = dentro) | Shell vira instância do golden path (plano B ativo): `docs/process` gerido, `INVARIANTES.md`, `AGENTS.md`, `lint:docs` e `ci.yml`, plugins; 8 links vivos convertidos para identificador ou permalink (README, approuter/README, new-app-guide, qualidade-ui, REVISAO_EN), os 8 em `done/` intocados; `BACKEND_VALIDADO.md`; `PLAN_BACKEND_CREDIT_LINE_REGRA` proposto ao backend; `new-app-guide.md:208` apontando a regra de roteamento; parte genérica de `qualidade-ui.md` proposta a `templates/cap-btp/docs/standards/ui5-frontend.md` (a gravação em plt é de um PLAN de plataforma posterior, nunca deste); sem `docs/debt` próprio | 4, 5 | M / 1 |
| 10 | `PLAN_PF_MEMORIA_E_APRENDIZADOS` (pf) | Classifica as 112 notas de memória (lidas do diretório do caminho antigo, por caminho explícito) e produz, por sede (§3.7), a proposta de gravação no anexo do #10; o #10 grava só o `CLAUDE.md` da pasta-mãe e o cache da memória, ambos fora de qualquer git, com cada linha do cache apontando a sede de destino e a seção do anexo do #10 que guarda a nota até o PLAN dono gravá-la; quem grava nas sedes é o PLAN do repositório dono: filho plt do #21 (`pitfalls-btp.md`, `agente-harness.md`, `references/` do plugin), #7 (crux), #8 (site) e #11 (CTX, gated); notas sobre o Sentinel (congelado) ficam só no anexo, como arquivo, e as da `vigilia-arte` esperam Q4 no mesmo anexo; pré-requisito de Q3 | 4, 2 | P–M / 1 |
| **Onda 3 — CTX (7 PLANs, 11 PROMPTs, 12 no plano B; cada um Proposta ao operador)** | | | | |
| 11 | `PLAN_CTX_ADOTAR_METODOLOGIA_2_0` (ctx) | Pacote e plugins; `migrate 1.7 2.0` (identificadores, `mav-docs.config.json`, sem `TEMPLATE_VERSION`, sem `.claude/skills` e `.agents/skills`, lints genéricos do pacote, que substituem as cópias locais em `ctx:scripts/` (`lint-doc-links.js` com `adr-mapa`, `check-prompt-validacoes.js`, `check-prompt-idioma.js`, `lint-adr-principle.js`, `lint-regra-uma-sede.js`, `gen-index.js`), removidas pela migração junto com `scripts/init-project.js`, cópia do template substituída por `create`; a migração reescreve quem os carrega (`lint:docs` e `lint:guardas` do `package.json`, `check-autoprova.js`, `test/lib/test-guardas-do-repo.js` e `test/lib/test-lint-regra-uma-sede.js`) para os lints do pacote; os 34 scripts próprios restantes ficam); Observação no ADR-0001 do CTX; `README.md:41` corrigido; contagem única de DTs; grava as notas que o anexo do #10 destina ao CTX | 4, 9, 10; baseline; **aceite** | M / 1 |
| 12 | `PLAN_CTX_FUSAO_SHELL` (ctx; três PROMPTs irmãos por região, §8.2; nenhum ato no repositório arquivado do shell, cujo README de capa é do #21) | O que vem depois do subtree (§4.8): `docs/work` unificado, reescrita dos vivos, desinstanciação do shell, `CTX/ADR-0041` (nova) substituindo a topologia da ADR-0002 com `lint:fronteira`, eslint da raiz ignorando `shell/**`, CI raiz, openapi com baseline de `oasdiff`, nota datada no `PLAN_CTX_MASTER` | 11, 2 (`PADR-0001`), spike do #1, Q1, Q3, Q14 (§8.5); **aceite** | G / 3 |
| 13 | `PLAN_CTX_TRIAGEM_DIVIDAS` (ctx) | Classifica as 83 linhas de DT pendente e 3 represadas por natureza com `leitor ≠ escritor`; retabela `DT-VALIDATION-RUNTIME-PENDING`; coluna `Repo` e `Credor`; fecha na RESOLVIDA o que não tem consumidor; as linhas de `DIVIDAS_CROSS.md` (só IDs) saem como proposta no anexo, e quem as grava em pf é PROMPT do PLAN sucessor do #2 | 12 (ou 11 no plano B); tabela do #1; **aceite** | M / 1 |
| 14 | `PLAN_CTX_CONTRATO_API` (ctx; no plano B o lado do shell nasce como PLAN próprio `PLAN_CTXSHELL_CONTRATO_API`, dependente deste) | `oasdiff breaking` no CI contra o openapi commitado (`gen-openapi --check` já existe); regras no molde AIP-180 em `ctx:docs/standards/cap-backend.md`, com a versão genérica proposta a `templates/cap-btp` (§3.4); `check-registros-servidos` (existente no shell) passa a conferir os nomes escritos no frontend (cerca de 30, a fixar pelo #1) contra `main.v1.json`, em `shell/` após a fusão ou no PLAN próprio do shell no plano B; DoD cross-repo exige `oasdiff` sem breaking ou breaking listado no PLAN | 12 (ou plano B com `BACKEND_VALIDADO.md`); **aceite** | P–M / 1 (+1 no plano B, no PLAN próprio em ctx-shell) |
| 15 | `PLAN_CTX_IA_GOLDEN_PATH` (ctx) | Ficha por capacidade, trava de prompts, `test/evals` com o harness do pacote, guarda com mapa de diretórios; consolida a documentação de IA que hoje está em 4 lugares; saída de `check-ai-capacidades` antes e depois. Pré-condição de qualquer kernel | 11; IA-F2b e IA-F2c fechadas; **aceite** | G / 2 |
| 16 | `PLAN_CTX_IA_KERNEL_PACKAGE` (ctx) | Fase 1 do kernel (§4.9): `packages/ai-core` recebendo os 8 módulos e os prompts movidos de `srv/lib/ai` e `srv/ai/prompts` (histórico preservado pela detecção de renomeação; o versionamento é do operador), portas injetadas, adaptador com transporte `http-client` mantido, `lint:fronteira`, trava em runtime, 9 suítes contra a porta, mutação do adaptador | 15, 12; **aceite** | G / 2 |
| 17 | `PLAN_CTX_MCP_SERVER` (ctx) | MCP server do CTX com até três ferramentas somente leitura; a linha de `REGISTRY.md` sai como proposta no anexo (quem a grava em pf é PROMPT do PLAN sucessor do #2) e o CI do CTX falha se o servidor não constar do registry lido pelo manifesto; respostas T1 a T12 na ficha da capacidade exposta | 16; **aceite**; gatilho: segundo consumidor (o Claude Code dos devs conta) | M / 1 |
| **Onda 4 — Azure e fecho (4 PLANs, 15 PROMPTs, 14 no plano B; #19, #20 e #21 são guarda-chuvas em pf com um PROMPT-filho por repositório)** | | | | |
| 18 | `PLAN_PF_DEFINICAO_DA_FRENTE_AZURE` (pf) | PR/FAQ (Q6) lido em silêncio e três `PADR` (IaC, hierarquia, critério do compartilhado); proposta de partida do desenho alvo (management group `mav` com `platform`, `landing-zones` e `sandbox`; assinaturas de plataforma e por produto; políticas em audit; Foundry por ambiente na assinatura do produto; APIM só no segundo consumidor; Private Link a partir do BTP; identidade via IAS) a validar; proposta da seção Azure do `CONTRATO.md` no anexo do #18 (a gravação em `mav-platform` é do filho plt do #19, nunca deste). Nenhum recurso criado | 2; respostas do operador | P / 1 |
| 19 | `PLAN_PF_FUNDACAO_AZURE` (pf, guarda-chuva; filhos `PROMPT_AZP_*` ×2 e `PROMPT_PLT_*`) | Filho plt, antes dos filhos azp: perfil `infra` em `templates/infra/`, `templates/azure-service`, workflows `bicep-deploy` e `azd-deploy` e a seção Azure do `CONTRATO.md` (da proposta do #18) em `mav-platform`. Filhos azp: instanciar `mav-azure-platform` (NOVO) no perfil `infra` conforme as `PADR` do #18; identidades OIDC | 18, 4 | G / 3 (1 plt, 2 azp) |
| 20 | `PLAN_PF_PRIMEIRO_WORKLOAD_E_KERNEL_CORTE` (pf, guarda-chuva; filhos `PROMPT_AZP_*`, `PROMPT_KRN_*`, `PROMPT_CTX_*` gated e `PROMPT_PLT_*`) | Filho azp: primeiro serviço Azure pelo template com inferência atrás da API do workload, Private Link do subaccount, trust Entra via IAS. Filho krn: `mav-ai-kernel` (NOVO, nascido por divisão de histórico de `ctx:packages/ai-core`, ato git do operador) com Changesets, CI e `ai-adapter-azure` (consumidor de `embed`/`moderate` se houver). Filho ctx: o CTX fixando a versão do kernel publicado. Filho plt: norma de dois papéis no pacote | 19, 16; **aceite** (lado CTX) | G / 4 |
| 21 | `PLAN_PF_ARQUIVAMENTO_E_HARVEST` (pf, guarda-chuva; um filho por repositório tocado: pf, plt, ctx, ctx-shell, sen, sen-shell, sen-int) | Filho pf: propostas de `PADR` extraídas do `PORTE_AZURE` por SHA; anexo de proveniência das 41 citações e 5 pares do harvest; healthcheck e JSONs de análise de `temp/` em `docs/analises`; `ARQUIVO_MORTO.md` com sha256 do mp4 e do bundle de memória, que ficam fora de qualquer git; dissolução de `mav-game-template`, `mav-lab-conceitos` e `temp` após conferência de hash. Filho plt: runbook IAS/Work Zone e guias de setup em `plt:docs/runbooks`, e o aprendizado de plataforma que o anexo do #10 destina a plt (`pitfalls-btp.md`, `agente-harness.md`, `references/` do plugin). Filho ctx (gated): `gen-rules-manifest` validando pelos sha256 gravados sem exigir o checkout do Sentinel; EF do copiloto em `ctx:docs/product`. Filhos ctx-shell, sen, sen-shell, sen-int: README de capa | 4, 7, 8, 10; 12 só para o README de capa do shell (ou 11 no plano B, sem esse README); **aceite** (lado CTX: `gen-rules-manifest` e EF do copiloto) | M / 7 (6 no plano B, sem o filho ctx-shell) |

### 8.2 Por que esta decomposição

Uma linha por PLAN pelos eixos do §6.1 do PLAN_GUIDE (região, risco, tamanho):
- #1 medições e spikes: região nenhuma (só leitura); risco de decidir sobre hipótese (R15); M. Fica sozinho para que nada mova antes de medir.
- #2 portfólio: região nova; risco de escopo do log (R4); M, dois PROMPTs (conteúdo; adoção do pacote em pf depois do #4). Separado da plataforma porque tem dono e cadência próprios.
- #3 reconciliação: região `docs/process` das quatro cópias; risco de reintroduzir divergência (R9); M–G. Separado do #4 porque a revisão adversarial é dele.
- #4 nascimento: região `packages/`, `templates/`, `plugins/`, workflows; risco de publicar sem o spike do #1 (R7); G, quatro PROMPTs irmãos por região. É onde a maioria das linhas mora.
- #5 guias cross-repo: mesma sede que #3 e #4, região distinta (texto normativo); risco de reintroduzir link de stack nos guias que o #3 limpou (R17); M. Dono único dos guias, sem tocar lints nem skills.
- #6 propagação: região CI e scorecard; risco baixo; P–M. Depende de #4 e da 2.0.0 publicada (a tag é ato do operador, §8.4).
- #7 crux: região `lab/` e as 22 sondas mais a migração 1.1 → 2.0; risco baixo (fixtures próprias); P. Primeiro piloto do pacote, do plugin e das migrações.
- #8 site: região perfil `lite` e catálogo versionado; risco baixo; P–M. Piloto do consumidor mínimo (TC-PF-17).
- #9 shell como instância: região `docs/process` gerido e os 8 links vivos; risco de contrariar Q13 (vira Proposta); M. Ativa o plano B antes de qualquer portão do CTX.
- #10 memória: região as 112 notas e o `CLAUDE.md` da pasta-mãe; risco de perda (R16); P–M. Separado porque é pré-requisito de Q3.
- #11 adoção 2.0 no CTX: região migração 1.7 → 2.0 e identificadores; um portão do operador; M. Primeiro da fila do CTX por dependência de pré-condição.
- #12 fusão: região a árvore inteira depois do subtree; risco de âncoras (R2); G, três irmãos por região (árvore e build; docs e links; CI e contrato).
- #13 triagem de dívidas: região registry e RESOLVIDA; risco de descartar dívida real (R13), `leitor ≠ escritor`; M.
- #14 contrato de API: região openapi, `oasdiff` e `check-registros-servidos`; risco baixo; P–M.
- #15 golden path de IA: região fichas, prompts e evals; risco de reescrever a metade soldada ao domínio; G.
- #16 kernel: região `packages/ai-core` e as 9 suítes; risco de abstração morta (R11); G.
- #17 MCP: superfície nova, somente leitura; risco do canal (T1 a T12); M. Só com o gatilho do segundo consumidor.
- #18 PR/FAQ e `PADR` do Azure: região docs de portfólio; risco de começar antes do objeto (R12); P.
- #19 fundação Azure: região repositório novo mais perfil `infra`, `CONTRATO.md`, workflows e template em plt; risco de assinatura única (R12); G, guarda-chuva porque edita dois repositórios.
- #20 workload e corte: região azp, krn, ctx e plt; risco de corte cedo (R11); G, guarda-chuva com quatro filhos.
- #21 harvest e arquivamento: região `temp/`, os três Sentinel, o shell arquivado, plt e ctx; risco de perda silenciosa (R6); M, guarda-chuva com sete filhos (seis no plano B). Fecha o que só pode fechar depois dos pilotos e da fusão.

**Decomposição rejeitada — "um PLAN por repositório" (12 PLANs):** misturaria numa mesma bateria pacote, plugins e templates (regiões e riscos distintos) e forçaria o CTX a uma única aprovação de tudo, contra P6. **Rejeitada também "um PLAN gigante de fundação":** passaria de 2.000 linhas e de 6 sessões, onde a memória da casa mostra que a prova se auto-aprova.

### 8.3 Mínimo que já entrega valor

Ondas 1 e 2 (#1 a #10, 16 PROMPTs) entregam sozinhas: sede para o trabalho e as decisões cross-repo com lint e índice; metodologia em uma sede com canal de atualização; três consumidores reais no scorecard; o shell instanciado e o plano B do CTX ativo. Com o plano B, trabalho que toca backend e shell já corre como guarda-chuva em `mav-portfolio` com PROMPT-filho por repositório; a causa (dois repositórios de um produto) só é removida com Q1 aceita (#12). O operador pode parar ao fim da Onda 2 (#1 a #10) e o desenho não fica pela metade; é aí que este PLAN fecha. Até o filho plt do #21 e o #11 (gated), as notas de memória destinadas a plt e ao CTX ficam na seção do anexo do #10 que o cache aponta.

### 8.4 Contexto: o que é do operador e não é ETAPA de nenhum PLAN

Descritivo. O operador decide quando e como versionar o baseline de cada repositório e inicializar as pastas sem git; renomear o template no GitHub; fundir o shell por subtree; arquivar os repositórios do Sentinel e do shell; abrir PRs, rodar `changeset version` e criar tags de release (Q16); manter a credencial git e o auto-update do marketplace `mav` em cada máquina; e fornecer, se quiser o modo estrito do `cross-links` no CI, um token de leitura da organização. Os PLANs filhos assumem baseline estabilizado e verificam só efeito em arquivos.

### 8.5 Convivência com o trabalho vivo

Trabalho de um repositório só continua normalmente durante as Ondas 1 e 2. Para o #12, o backend tem 3 PROMPTs vivos e o shell 4; a janela (Q14) exige que os PROMPTs que tocam os dois lados estejam em `done/`, que PLANs `Executado` sem nota de fecho sejam arquivados antes, e que PLANs em `Planejamento` (por exemplo `PLAN_CTX_UI_CLEAN_MASTER`) apenas mudem de casa junto com o `docs/work`. Quem decide o momento é o operador; o PLAN #12 declara a janela como pré-condição observável (`ls docs/work/PROMPT_*.md` nos dois repositórios).

---

## 9. Frontend — app UI5

Seção apagada: a mudança não cria nem altera app UI5. O shell do CTX muda de repositório e de instrumentação (#9, #12), não de código de app.

---

## 10. Capacidade de IA

Este PLAN não cria nem altera capacidade de IA: `packages/ai-core` é infraestrutura, e as capacidades (explain-finding, chat-scoped, narrative-compose, plan-analysis, chat-title, chat-branch) continuam do produto. As seções do §4b do PLAN_GUIDE entram nos filhos gated: #15 (fichas, avaliação planejada, custo), #16 (camadas tocadas, snapshot da extração), #17 (canal MCP registrado na ficha das capacidades expostas, casos adversariais do canal, classe de risco e fronteira de ação das ferramentas) e #20 (troca de provedor: operação no registry com modelo e versão, avaliação com IDs contra a porta, custo e liberação). O golden path 1.8.0 fica intacto em conteúdo; muda só o mapa de diretórios que a guarda lê (§4.4).

---

## Anexo A — como este PLAN foi produzido e onde está a evidência

- Anexo 1 — levantamento e benchmark (`anexos/PLAN_PF_CAMADA_DE_TRABALHO/01-levantamento-e-benchmark.md`): cinco leitores de repositório e seis pesquisadores de benchmark (topologia; governança de decisões; platform engineering e golden paths; reuso e kernel de IA; Azure; trabalho como código), todos agentes só de leitura, com `git status --porcelain` dos 7 repositórios idêntico antes e depois; cada padrão de benchmark traz as suas fontes com URL.
- Anexo 2 — painel de desenhos e síntese (`anexos/PLAN_PF_CAMADA_DE_TRABALHO/02-painel-de-desenhos-e-sintese.md`): quatro desenhos julgados por três juízes e sintetizados; este PLAN é a síntese com os enxertos dos juízes.
- Anexo 3 — revisão adversarial do PLAN (`anexos/PLAN_PF_CAMADA_DE_TRABALHO/03-revisao-adversarial-do-plan.md`): quatro rodadas, todas com impressão digital do repositório idêntica antes e depois. Rodada 1: 83 achados de quatro revisores de leitura, 75 procedentes, aplicados com três aplicações parciais registradas abaixo. Rodada 2 (aplicação e coerência da rodada 1): 31 achados, 30 procedentes e aplicados, 1 refutado (coerencia-18, consequência da ADR-0006 mantida). Rodada 3 (aplicação da rodada 2, dois céticos por achado): 33 achados, 24 procedentes e aplicados, 9 refutados. Rodada 4 (só as correções da rodada 3): 20 achados, 6 procedentes que são três defeitos distintos, aplicados nesta revisão do texto, com mais cinco ajustes conferidos pelo autor a partir dos pontos marcados como fora de escopo.
  - operador-3 (descer o detalhe de §4.4, §4.5, §4.7 e §4.9 aos filhos): aplicado só na quebra dos parágrafos e no TL;DR; o detalhe ficou no master por decisão escrita no §4, exigida por eng-6, eng-11, eng-12 e eng-15.
  - CONF-8 (dono único por arquivo de lint): o #3 entregava `adr-mapa` como absorção; corrigido na rodada 2 para "diff e versão canônica, sem editar lint".
  - CONF-12 (README de capa dos anexos): faltava; criado na rodada 2 (README (`anexos/PLAN_PF_CAMADA_DE_TRABALHO/README.md`)).
- Anexo 4 — reprodução do gitlink (`anexos/PLAN_PF_CAMADA_DE_TRABALHO/04-reproducao-gitlink.txt`): comandos e saída literal em pasta temporária, 2026-09-30, git 2.53.0: sem `.gitignore`, `git add .` avisa `adding embedded git repository: filho` e `git ls-files -s` mostra `160000 <sha40> 0 filho`; com `filho/` no `.gitignore` antes do `git add`, o índice tem só `.gitignore` e `git status --porcelain` fica vazio.
- O #2 copia os quatro anexos e o README de capa para `pf:docs/analises/`, grava fora dos repositórios o manifesto sha256 dos originais antes de qualquer conversão, converte as âncoras `arquivo:linha` em permalink com SHA, converte os links relativos deste PLAN master (para `plt` e para os anexos) em permalink com SHA ou identificador estável e reaponta o link do README de capa para a cópia deste PLAN em `pf:docs/work`; a remoção dos originais em plt é do #4, conferida contra esse manifesto.
