# CHANGELOG da metodologia

Registro versionado da evolução da metodologia PLAN/PROMPT/DT deste template; cada entrada espelha o valor do arquivo `TEMPLATE_VERSION` na raiz.

## Como registrar uma mudança

Mudança de metodologia (regra nova, formato alterado, correção de processo) entra aqui como nova entrada **no topo**, no formato `## X.Y.Z (AAAA-MM-DD)`, dizendo o que mudou e por quê. Na mesma mudança: o arquivo [`TEMPLATE_VERSION`](../../TEMPLATE_VERSION) é atualizado para o mesmo valor e os guias/templates afetados são atualizados junto — o CHANGELOG registra a evolução, não substitui os guias. Projetos instanciados absorvem mudanças comparando o seu `TEMPLATE_VERSION` com o do template.

## 1.0.0 (2026-08-04)

Primeira versão do template. Conteúdo destilado dos repositórios do produto MAV Sentinel (backend CAP e shells UI5, 2025–2026): as variantes backend e frontend da metodologia foram unificadas, tudo que era específico do domínio de origem foi removido e os defeitos estruturais observados na prática foram corrigidos deliberadamente:

1. Guias normativos vivem em `docs/process/` e `docs/standards/` — nunca em pasta `archive/` (norma viva não sinaliza obsolescência).
2. Todo formato normatizado tem template copiável ao lado, em [templates/](templates/TEMPLATE_PLAN.md) — na origem os formatos eram descritos apenas em prosa.
3. ADRs existem desde o dia zero ([../architecture/adr/README.md](../architecture/adr/README.md)); decisão arquitetural não fica enterrada dentro de PLAN.
4. **Remover, não tachar** é a regra única para dívida técnica resolvida — a contradição entre os guias de origem foi resolvida a favor de remover ([DT_GUIDE.md](DT_GUIDE.md)).
5. `docs/INDEX.md` é GERADO por `scripts/gen-index.js` — não existe índice manual defasado.
6. Metodologia única backend+frontend — fim das duas variantes divergentes ([PLAN_GUIDE.md](PLAN_GUIDE.md) e [PROMPT_GUIDE.md](PROMPT_GUIDE.md) unificados, com seções condicionais por camada).
7. CI existe desde o dia zero e roda os lints de invariante: links relativos, INDEX em dia, suíte de testes e compilação CDS.
8. Instrução de agente vive em UM lugar (`AGENTS.md` + `.claude/`), sem duplicatas em outros diretórios de instruções.
9. Conhecimento de execução é versionado no repositório em [../standards/pitfalls.md](../standards/pitfalls.md) — nunca em memória local de agente.
10. Scripts de automação em Node.js puro (não bash), portáveis Windows/Linux, com contrato de saída de suítes `0`/`42`/FAIL.

Contexto histórico completo e alternativas rejeitadas: [ADR-0001 — Metodologia PLAN/PROMPT/DT](../architecture/adr/ADR-0001-metodologia-plan-prompt-dt.md).
