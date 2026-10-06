# AGENTS.md — Contrato de operação para agentes

Instruções obrigatórias para qualquer agente de IA que edite este repositório: propósito, invariantes e a tabela de frentes de mudança.

## Propósito

Template golden-path da MAV para novos projetos SAP CAP/BTP: todo projeto nasce daqui já dentro da metodologia PLAN/PROMPT/DT, com docs, standards, testes e CI prontos.

## Invariantes (nunca viole)

1. **`docs/INDEX.md` é GERADO** por `scripts/gen-index.js` — nunca edite à mão; após criar/renomear/mover qualquer `.md` em `docs/`, rode `npm run gen:index` e inclua o INDEX na mudança.
2. **DoD tem três portas** ([ADR-0001](docs/architecture/adr/ADR-0001-metodologia-plan-prompt-dt.md)): checklist verde + suíte verde (`npm test`) + validação em runtime com output esperado observado. Sem a porta de runtime, abre-se `DT-VALIDATION-RUNTIME-PENDING-<NN>` e o par PLAN/PROMPT **não** vai para `docs/work/done/`.
3. **DT resolvida é REMOVIDA dos registries ativos, nunca tachada** — o histórico vive só em `docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md`; estados e transições em [docs/process/DT_GUIDE.md](docs/process/DT_GUIDE.md).
4. **Git (commit/branch/PR) nunca é etapa de PLAN/PROMPT** ([ADR-0001](docs/architecture/adr/ADR-0001-metodologia-plan-prompt-dt.md)) — todo PLAN/PROMPT termina em código + testes + documentação; git é ato do desenvolvedor humano.
5. **Conhecimento novo descoberto na execução** (armadilha, contrato de lib, comportamento de framework) vai para [docs/standards/pitfalls.md](docs/standards/pitfalls.md), versionado no repo — nunca para memória local de agente.
6. **Todo `.md` começa com `# Título` + parágrafo-resumo de 1 frase** (o INDEX é extraído disso); links sempre relativos e resolvíveis — `npm run lint:docs` quebra o build se não forem.
7. **ADR substituída vive em `docs/architecture/adr/archived/`, nunca no diretório ativo** — marcar o Status e mover o arquivo são o MESMO ato; o **corpo** de ADR aceita é inalterável (adendo datado vai em `## Observações`; mudança de decisão exige ADR novo). Receita: [ADR README §4](docs/architecture/adr/README.md); guarda: `[lint:adr-archived]` em `npm run lint:docs`.
7b. **ADR contém APENAS o princípio lógico e arquitetural — o documento INTEIRO, Contexto incluso.** Nenhuma seção menciona evento temporal, estado do projeto, medição, infraestrutura viva, ambiente, arquivo:linha, artefato de processo nem âncora a item numerado de outro documento: o Contexto enuncia as forças como princípios, a Decisão declara regras autossuficientes, Alternativas caem por argumento lógico. Tudo que é foto do momento vive no PLAN que materializa a ADR. Teste: o documento continua verdadeiro daqui a 5 anos sem editar uma linha. Checklist: [ADR README §6](docs/architecture/adr/README.md); guarda executável: `scripts/lint-adr-principle.js` (em `npm run lint:docs`) — em falso positivo, mova o texto para o PLAN; nunca afrouxe o detector.
8. **Nada sem consumidor entra ATIVO no artefato — entra COMENTADO**, no lugar exato onde viverá, marcado `PENDENTE-CONSUMIDOR(<frente>)` + 1 linha dizendo a que serve; descomentar é ato da entrega que traz o call site, e **o marcador morre com a frente que o nomeia** — consumido ou removido antes de o par ir para `done/`, nunca herdado. Consumidor de coluna é **leitor**, não escritor. Vale para campo, coluna, função, action, handler, parâmetro e env var — regra completa em [cap-backend §4 regra 6](docs/standards/cap-backend.md); a mesma marca no PLAN ([PLAN_GUIDE §3.4](docs/process/PLAN_GUIDE.md)), tratamento na execução e inventário na última ETAPA ([PROMPT_GUIDE §6.10](docs/process/PROMPT_GUIDE.md)).

9. **Capacidade de IA nasce governada** — tudo que chama modelo de linguagem tem ficha em `docs/ai/` com classe de risco e nível de autonomia por operação, suíte de avaliação em `test/evals/` e snapshot registrado **antes** de servir usuário; a inferência passa por uma porta única, prompt publicado não muda (texto novo é versão nova) e o modelo nunca decide consulta, escrita ou ação — ele propõe, o perímetro valida e executa. Regra completa em [docs/standards/ai-capabilities.md](docs/standards/ai-capabilities.md); ficha e estados em [docs/ai/README.md](docs/ai/README.md); guarda executável: `npm run lint:ai`, dentro de `npm run lint:docs`. A parte que vale para o próprio agente que edita este repositório é o §11 da sede.

## Frentes de mudança

| Camada | Diretório | Doc principal |
|---|---|---|
| Backend CAP (modelo, serviços, handlers) | `db/`, `srv/` | [docs/standards/cap-backend.md](docs/standards/cap-backend.md) |
| Capacidades de IA (porta de modelo, prompts, avaliação) | `srv/lib/ai/`, `srv/ai/prompts/`, `test/evals/`, `docs/ai/` | [docs/standards/ai-capabilities.md](docs/standards/ai-capabilities.md) · [docs/ai/README.md](docs/ai/README.md) |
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

Vai **executar** um PROMPT existente? Siga o protocolo de execução — sequência, lista fechada de paradas e RELATÓRIO FINAL — do [docs/process/PROMPT_GUIDE.md](docs/process/PROMPT_GUIDE.md) §10; a skill `/run-prompt` o aplica.

As regras comuns entre repositórios, como onde mora cada PLAN e como citar outro repositório, estão no [acordo de entrega](docs/process/ACORDO_DE_ENTREGA.md).
