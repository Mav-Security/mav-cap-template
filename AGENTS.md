# AGENTS.md — Contrato de operação para agentes

Instruções obrigatórias para qualquer agente de IA que edite este repositório: propósito, invariantes e a tabela de frentes de mudança.

## Propósito

Template golden-path da MAV para novos projetos SAP CAP/BTP: todo projeto nasce daqui já dentro da metodologia PLAN/PROMPT/DT, com docs, standards, testes e CI prontos.

## Invariantes (nunca viole)

1. **`docs/INDEX.md` é GERADO** por `scripts/gen-index.js` — nunca edite à mão; após criar/renomear/mover qualquer `.md` em `docs/`, rode `npm run gen:index` e inclua o INDEX na mudança.
2. **DoD tem três portas:** checklist verde + suíte verde (`npm test`) + validação em runtime com output esperado observado. Sem a porta de runtime, abre-se `DT-VALIDATION-RUNTIME-PENDING-<NN>` e o par PLAN/PROMPT **não** vai para `docs/work/done/`.
3. **DT resolvida é REMOVIDA dos registries ativos, nunca tachada** — o histórico vive só em `docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md`; estados e transições em [docs/process/DT_GUIDE.md](docs/process/DT_GUIDE.md).
4. **Git (commit/branch/PR) nunca é etapa de PLAN/PROMPT** — todo PLAN/PROMPT termina em código + testes + documentação; git é ato do desenvolvedor humano.
5. **Conhecimento novo descoberto na execução** (armadilha, contrato de lib, comportamento de framework) vai para [docs/standards/pitfalls.md](docs/standards/pitfalls.md), versionado no repo — nunca para memória local de agente.
6. **Todo `.md` começa com `# Título` + parágrafo-resumo de 1 frase** (o INDEX é extraído disso); links sempre relativos e resolvíveis — `npm run lint:docs` quebra o build se não forem.

## Frentes de mudança

| Camada | Diretório | Doc principal |
|---|---|---|
| Backend CAP (modelo, serviços, handlers) | `db/`, `srv/` | [docs/standards/cap-backend.md](docs/standards/cap-backend.md) |
| Contrato de API e erros | `docs/api/` | [docs/api/guide.md](docs/api/guide.md) · [docs/api/00_Contrato_de_Erro.md](docs/api/00_Contrato_de_Erro.md) |
| Frontend UI5/Fiori | repo shell separado — ver [app/README.md](app/README.md) | [docs/standards/ui5-frontend.md](docs/standards/ui5-frontend.md) |
| Testes | `test/` | [docs/standards/testing.md](docs/standards/testing.md) |
| Componentes de background (workers, jobs) | `srv/` + `docs/runtime/` | [docs/runtime/guide.md](docs/runtime/guide.md) |
| Operação (diagnóstico, procedimentos) | `docs/operations/runbooks/` | [docs/operations/runbooks/README.md](docs/operations/runbooks/README.md) |
| Processo PLAN/PROMPT | `docs/work/` | [docs/process/PLAN_GUIDE.md](docs/process/PLAN_GUIDE.md) · [docs/process/PROMPT_GUIDE.md](docs/process/PROMPT_GUIDE.md) |
| Dívida técnica | `docs/debt/` | [docs/process/DT_GUIDE.md](docs/process/DT_GUIDE.md) |
| Arquitetura e ADRs | `docs/architecture/` | [docs/architecture/OVERVIEW.md](docs/architecture/OVERVIEW.md) · [docs/architecture/adr/README.md](docs/architecture/adr/README.md) |
| Automação de invariantes | `scripts/`, `.github/` | cabeçalho de cada script + [.github/workflows/ci.yml](.github/workflows/ci.yml) |

## Antes de editar

Leia [docs/ONBOARDING.md](docs/ONBOARDING.md) — os 5 minutos que evitam retrabalho: ordem de leitura, como rodar testes e lints e o ciclo PLAN→PROMPT→DT resumido.
