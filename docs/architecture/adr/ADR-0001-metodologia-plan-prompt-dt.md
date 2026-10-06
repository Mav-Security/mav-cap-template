# ADR-0001 — Metodologia PLAN/PROMPT/DT

Todo trabalho de mudança segue o ciclo PLAN (decisão) → PROMPT (execução) → registro de dívida técnica, com DoD de três portas e git fora do processo.

## Contexto

Quando agentes de IA participam da produção de mudanças ao lado de pessoas, a documentação de processo não é burocracia: é o **contrato executável** que os dois lados seguem: um agente não herda contexto tácito de corredor, e um humano não audita o que nunca foi escrito. O que não estiver declarado no repositório não existe para quem executa.

Uma metodologia de documentação de processo degrada por vias conhecidas, e cada uma delas é uma força que a decisão precisa neutralizar: norma viva guardada em diretório que sinaliza obsolescência (quem lê não sabe mais o que vale); formato descrito só em prosa, sem esqueleto copiável (cada autor reinventa a estrutura e seções obrigatórias somem); variantes paralelas da mesma norma por camada, que divergem e passam a se contradizer; decisão estrutural enterrada dentro de documento de execução, onde ninguém a encontra depois; índice de documentação mantido à mão, que envelhece mais rápido do que se corrige; e conhecimento de execução retido na memória local de quem executou, perdido na troca de pessoa ou de agente.

Some-se a força mais cara de todas: **declarar pronto o que não está**. Checklist e suíte verdes atestam que o que foi escrito passa — não que o mecanismo escrito seja alcançado em execução real. Um processo que aceita esse par como definição de pronto convive com correção inerte e defeito real por tempo indeterminado.

## Decisão

Adotamos a metodologia PLAN/PROMPT/DT como processo único e obrigatório de todo projeto instanciado deste template, com as seguintes regras-mãe:

1. **PLAN = decisão, PROMPT = execução.** O PLAN registra o quê e por quê (premissas fechadas, decisões com alternativas rejeitadas, testes planejados, cadeia de observação); o PROMPT registra o como (etapas com validação estática e de runtime). O par usa sufixo idêntico (`PLAN_<DOMINIO>_<SLUG>.md` ↔ `PROMPT_<DOMINIO>_<SLUG>.md`), vive em `docs/work/` e é arquivado em `docs/work/done/` ao concluir. Findings da execução voltam ao PLAN como nota de fecho. Normas completas: [PLAN_GUIDE.md](../../process/PLAN_GUIDE.md) e [PROMPT_GUIDE.md](../../process/PROMPT_GUIDE.md).
2. **Definition of Done com três portas:** checklist verde + suíte de testes verde + validação em runtime com output esperado observado. Sem a porta de runtime, abre-se dívida `DT-VALIDATION-RUNTIME-PENDING-<NN>` e o par não é arquivado.
3. **Ciclo de dívida técnica com "remover, não tachar":** dívida nasce nos registries de pendências e consolidado; quando 100% resolvida, ganha entrada no registro de resolvidas e é REMOVIDA dos demais. Normas completas: [DT_GUIDE.md](../../process/DT_GUIDE.md) e [docs/debt/README.md](../../debt/README.md).
4. **Operações git (commit/branch/PR) nunca são etapa de PLAN ou PROMPT.** Todo PLAN/PROMPT termina em código + testes + documentação; git é ato do desenvolvedor humano.
5. **Decisão estrutural vira ADR** — PLANs referenciam ADRs em vez de contê-las (regras em [README.md](README.md)).
6. **Metodologia única backend+frontend**, com guias em `docs/process/` e `docs/standards/` (nunca em `archive/`), template copiável ao lado de todo formato normatizado, índice de docs GERADO por script com lint de links no CI, e conhecimento de execução versionado em [pitfalls.md](../../standards/pitfalls.md) — nunca em memória local de agente.

A evolução da metodologia é registrada em [CHANGELOG.md](../../process/CHANGELOG.md) e versionada em `TEMPLATE_VERSION`.

## Alternativas rejeitadas

### Desenvolvimento ad-hoc guiado por issues e conversas

- **Descrição:** Trabalhar a partir de issues, chat e conhecimento tácito, sem documentos formais de decisão e execução.
- **Motivo da rejeição:** Sem documento de decisão, premissas entram na execução sem terem sido validadas; sem documento de execução, "pronto" é declaração e não prova; e a decisão que motivou a mudança fica irrecuperável semanas depois. Com agentes executando mudanças, a ausência de contrato escrito multiplica o retrabalho, porque nada do contexto tácito atravessa a fronteira de quem executa.

### Ferramenta externa de gestão (Jira/Confluence/wiki)

- **Descrição:** Registrar decisões, execução e dívidas em ferramenta fora do repositório.
- **Motivo da rejeição:** O conteúdo sai do versionamento junto ao código, fica invisível para agentes que operam no repositório e não pode ser reforçado por lint/CI. Docs-as-code mantém processo e código no mesmo ciclo de revisão.

### Manter variantes independentes da metodologia por camada

- **Descrição:** Manter um guia de backend e um guia de frontend como documentos normativos independentes.
- **Motivo da rejeição:** Duas normas para o mesmo processo divergem por construção — cada uma evolui no seu ritmo até se contradizerem (ex.: tachar vs remover dívida resolvida), e quem executa fica sem saber qual manda. Um guia único com seções condicionais por camada elimina a raiz do problema, e não só suas manifestações.

### Metodologia "leve" sem porta de runtime no DoD

- **Descrição:** Aceitar checklist + suíte verde como definição de pronto.
- **Motivo da rejeição:** Checklist e suíte atestam o que foi escrito, não o que é alcançado em execução: uma guarda sem chamador passa nas duas portas e não protege nada. Só a porta de runtime (comando concreto + output esperado observado) distingue mecanismo vivo de mecanismo inerte.

## Consequências

### Positivas

- Rastreabilidade completa decisão → execução → dívida → resolução, legível por humanos e agentes de IA.
- Invariantes do processo reforçadas por scripts e CI (índice gerado, lint de links), não por disciplina voluntária.
- Onboarding rápido: um novo desenvolvedor ou agente lê os guias e opera no padrão do time desde a primeira mudança.
- Conhecimento de execução (armadilhas, contratos de lib) acumula no repositório e sobrevive à troca de pessoas e de agentes.

### Negativas e custos aceitos

- Overhead de escrita mesmo em mudanças pequenas — mitigado por templates copiáveis e skills que os instanciam.
- A metodologia degrada se os registries não forem sincronizados ao fim de cada execução; a última etapa de todo PROMPT existe para isso e precisa ser cumprida.
- Guias exigem manutenção quando o processo evolui; toda mudança de processo passa pelo CHANGELOG e por versão nova do template.

## Status

Aceita — 2026-08-04.

- **2026-08-21** — Normalização editorial para a forma "ADR é princípio" (AGENTS.md 7b): estado de projeto, datas, medições, âncoras de código e referências a artefatos de processo saíram do corpo — passam a viver nos PLANs que materializam a decisão. **Nenhuma definição funcional mudou**: decisão, alternativas e consequências permanecem as mesmas.

## Observações

- **2026-10-01** — Adendo de regra: a [ADR-0004](ADR-0004-metodologia-como-template-e-acordo-de-entrega.md) define onde mora o plano que coordena mais de uma frente e como a metodologia chega aos repositórios; o processo junto do código, desta decisão, vale para o plano de cada frente.
