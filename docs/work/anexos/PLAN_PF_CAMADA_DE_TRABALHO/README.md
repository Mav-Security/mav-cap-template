# Anexos do PLAN_PF_CAMADA_DE_TRABALHO

Evidência de como o [PLAN_PF_CAMADA_DE_TRABALHO](../../done/PLAN_PF_CAMADA_DE_TRABALHO.md) foi produzido. O objetivo do PLAN é dar casa e contrato ao trabalho que atravessa repositórios, manter a execução no repositório de cada frente e definir o pouco que é comum entre elas. Nenhum anexo é normativo.

| Arquivo | O que é | Produzido por |
|---|---|---|
| [05-requisitos-do-operador-e-diagnostico.md](05-requisitos-do-operador-e-diagnostico.md) | Requisitos RQ01 a RQ12, riscos RS01 a RS11 e DoD do operador, o diagnóstico que os avaliou e a decisão do operador. É a origem do desenho em vigor | Operador e diagnóstico consolidado, 2026-10-01 |
| [01-levantamento-e-benchmark.md](01-levantamento-e-benchmark.md) | Estado medido dos 12 diretórios da pasta-mãe e seis benchmarks (topologia, governança de decisões, platform engineering, reuso e kernel de IA, Azure, trabalho como código), com comandos, saídas e fontes. Os fatos continuam válidos | Agentes só de leitura, com `git status --porcelain` dos 7 repositórios idêntico antes e depois, 2026-09-30 |
| [04-reproducao-gitlink.txt](04-reproducao-gitlink.txt) | Comandos e saída literal da reprodução do gitlink `160000` de um repositório aninhado, com e sem `.gitignore` | Pasta temporária da sessão, 2026-09-30, git 2.53.0 |
| [02-painel-de-desenhos-e-sintese.md](02-painel-de-desenhos-e-sintese.md) | Quatro desenhos de topologia julgados por três juízes e a síntese que virou a revisão anterior do PLAN | Painel de agentes só de leitura, 2026-09-30 |
| [03-revisao-adversarial-do-plan.md](03-revisao-adversarial-do-plan.md) | Quatro rodadas de revisão adversarial do desenho anterior do PLAN; as âncoras de linha citam revisões intermediárias, das quais só a última está preservada, no anexo 6 | Revisores e verificadores só de leitura, com impressão digital da árvore idêntica antes e depois |
| [06-revisao-anterior-do-plan.md](06-revisao-anterior-do-plan.md) | Texto integral da revisão anterior do PLAN, substituída pelo desenho do anexo 5; links convertidos em texto | Cópia feita na reescrita de 2026-10-01 |

Os anexos ficam com o PLAN. Ele nasce e fecha neste repositório, porque o repositório de planejamento ainda não existe; as próximas análises entre projetos nascem em `pf:docs/analises/`.
