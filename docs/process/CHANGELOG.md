# CHANGELOG da metodologia

Registro versionado da evolução da metodologia PLAN/PROMPT/DT deste template; cada entrada espelha o valor do arquivo `TEMPLATE_VERSION` na raiz.

## Como registrar uma mudança

Mudança de metodologia (regra nova, formato alterado, correção de processo) entra aqui como nova entrada **no topo**, no formato `## X.Y.Z (AAAA-MM-DD)`, dizendo o que mudou e por quê. Na mesma mudança: o arquivo [`TEMPLATE_VERSION`](../../TEMPLATE_VERSION) é atualizado para o mesmo valor e os guias/templates afetados são atualizados junto — o CHANGELOG registra a evolução, não substitui os guias. Projetos instanciados absorvem mudanças comparando o seu `TEMPLATE_VERSION` com o do template.

## 1.5.1 (2026-09-12)

**Nada sem consumidor entra ativo — e o marcador morre com a frente** — regra ORIGINADA no `mav-context-engine` (invariante 11 lá, vigente desde 2026-08-07) e retropropagada a este template com a correção de 2026-09-12: medida no produto, a regra parava o código antecipado mas não o código morto real — sobre-exportação, coluna com escritor e sem leitor, marcador que sobrevive à própria frente. O que passou a valer:

- **[../../AGENTS.md](../../AGENTS.md) invariante 8** e **[../standards/cap-backend.md §4 regra 6](../standards/cap-backend.md)** (sede): campo, função, action, handler, parâmetro ou env var sem consumidor nesta entrega entra comentado com `PENDENTE-CONSUMIDOR(<frente>)`; consumidor de coluna é **leitor**, não escritor; o marcador é consumido ou removido antes de o par da frente ir para `done/`, nunca herdado.
- **[PLAN_GUIDE §3.4](PLAN_GUIDE.md)** — terceira marca de recurso citado, com a mesma palavra do código.
- **[PROMPT_GUIDE §6.10](PROMPT_GUIDE.md)** e **[templates/TEMPLATE_PROMPT.md](templates/TEMPLATE_PROMPT.md) N+1.0** — tratamento na execução e inventário com decisão na última ETAPA de todo PROMPT.

## 1.5.0 (2026-08-26)

**Leitura por tarefa e invariante como ponteiro** — mecanismo originado no `mav-context-engine` e
retropropagado a este template na mesma data. O que passou a valer:

1. [docs/ONBOARDING.md](../ONBOARDING.md): armadilhas se listam por `grep -n "^### "` em
   `pitfalls.md`; o arquivo inteiro é leitura de referência, não de rotina. Contexto de produto se lê
   **conforme a tarefa** — o projeto instanciado declara no seu ONBOARDING o que cada tipo de tarefa lê.
2. [AGENTS.md](../../AGENTS.md): cada invariante é a regra em uma linha + link para a **sede** do texto
   integral; a numeração é estável porque outros documentos a citam por número. A sede manda; o AGENTS
   não a repete.
3. `docs/standards/cap-backend.md` §1 ganhou o item 8 — escrita é CRUD guardado; action só com
   semântica própria.
4. **"Uma regra tem UMA sede" virou gate executável**: [scripts/lint-regra-uma-sede.js](../../scripts/lint-regra-uma-sede.js)
   (tag `[lint:regra-uma-sede]`, dentro de `npm run lint:docs`) acusa regra com lead em negrito copiada ou
   quase-copiada (Jaccard ≥ 0,75) entre dois documentos normativos vivos **sem que um referencie o outro**
   — link, nome-base do documento ou `invariante N`. Referenciar isenta, porque é o que a regra pede.
   Fora do corpus: `work/`, `done/`, `archived/`, templates, CHANGELOG, INDEX. Guard-do-guard em
   `test/lib/test-lint-regra-uma-sede.js` (positivos, negativos e o corpus real). O lint não julga
   paráfrase — isso continua sendo o `grep` de revisão.

Motivação: contexto gasto em leitura que a tarefa não usa é contexto que falta para o código. A regra
geral: **uma regra tem uma sede** — e princípio genérico de engenharia mora em `standards/`, nunca em ADR.

## 1.4.0 (2026-08-21)

**ADR é princípio puro — regra endurecida para o documento INTEIRO e tornada executável** (diretriz do operador, após reincidência do defeito em ADRs novas de projeto instanciado: *"ADR é princípio de arquitetura e não deve conter menção ou justificativa atrelada a evento temporal ou estado atual do projeto […] todo resto é PLAN"*; a versão anterior da regra protegia só a seção Decisão e ainda permitia fatos datados no Contexto):

1. [AGENTS.md](../../AGENTS.md) **invariante 7b reescrita**: nenhuma seção da ADR (Contexto incluso) menciona evento temporal, estado do projeto, medição datada, infraestrutura viva, arquivo:linha ou artefato de processo; o Contexto descreve as forças como princípios; tudo que é foto do momento vive no PLAN que materializa a ADR. Permitido: referenciar outra ADR e a data da linha Status. Teste: o documento continua verdadeiro em 5 anos sem editar uma linha.
2. [scripts/lint-adr-principle.js](../../scripts/lint-adr-principle.js) **(novo)** — a regra vira gate: dentro de `npm run lint:docs`, reprova ADR nova com data de calendário, âncora `arquivo:linha`, artefato de processo (`PLAN_`/`PROMPT_`/`DT-`/`TC-`/`docs/work/`/levantamento), linguagem temporal/medição ("hoje", "atualmente", "estado atual", "passa a ser", "antes … agora", família de medição, corpus) ou nome de ambiente (DEV/PRD/HML), fora das seções exemptas `## Status` e `## Observações`. Allowlist **congelada** nos números pré-norma (aqui ≤ 0003) — nunca cresce; em falso positivo o remédio é mover o texto para o PLAN, nunca afrouxar o detector. Prosa não segurou a reincidência; gate executável segura (mesma lição do `[lint:adr-archived]` da 1.3.0).
3. [templates… TEMPLATE_ADR.md](../architecture/adr/TEMPLATE_ADR.md): a instrução do Contexto pedia literalmente "Estado atual, restrições (custo, prazo, plataforma…)" — era a raiz da reincidência; agora pede as forças como princípios e proíbe estado/medição/âncora.
4. [adr/README.md §6](../architecture/adr/README.md): item do checklist reescrito no escopo novo (documento inteiro) + ponteiro para o lint.
5. Skill `/new-adr`: validação explícita `node scripts/lint-adr-principle.js` → exit 0 antes de entregar.

Motivação: a regra em prosa (1.x) não impediu ADRs novas de nascerem ancoradas em "processos vivos", virando "o sumário de um PLAN" — com o gate, a violação derruba o build nomeando arquivo:linha, detector e trecho, e o fluxo das skills (`/new-adr`, `/new-plan`, `/run-prompt`) já a executa por dentro do `lint:docs`.

Na mesma versão, três complementos fecham o ciclo:

6. **Normalização editorial retroativa** — os ADRs existentes foram reescritos para a forma nova (autorização explícita do operador), e a §4 do [adr/README.md](../architecture/adr/README.md) ganhou o bloco **"Normalização editorial (forma, nunca conteúdo)"**: reescrever o corpo de um ADR aceito para conformá-lo a uma norma de FORMA é permitido sob três condições cumulativas (autorização do operador; nenhuma definição funcional muda; registro datado no Status). Sem esse bloco, a regra "corpo inalterável" e a rodada de normalização se contradiziam.
7. **Exceção única no lint: ADR cujo objeto é a própria metodologia** — o ADR-0001 define PLAN/PROMPT/DT, e nele `docs/work/`, `PLAN_<X>` e o prefixo `DT-VALIDATION-RUNTIME-PENDING-<NN>` são o vocabulário que a decisão cria, não ancoragem em processo alheio. O lint isenta **só esses arquivos** e **só o detector `artefato-de-processo`**; data, âncora de código, linguagem temporal e ambiente continuam valendo neles.
8. **Allowlist zerada** — com todos os ADRs normalizados, `GRANDFATHER_MAX` cai para `0`: não há mais ADR isento por antiguidade, e a checagem cobre o registro inteiro.

## 1.3.0 (2026-08-10)

**ADR substituída sai do diretório ativo (`archived/`), com lint como call site** — a §4 dizia como marcar o Status mas deixava o arquivo morto convivendo com os vivos, obrigando cada leitor (humano ou IA) a conferir o Status de todo arquivo de `adr/` antes de confiar nele. Mecanismo originado no primeiro produto instanciado e propagado de volta ao template:

1. [adr/README.md §4](../architecture/adr/README.md): tabela de estados ganhou a coluna **"Onde vive o arquivo"**; arquivamento definido como **os quatro atos de um só passo** — Status com link para o sucessor → `mkdir -p … && mv` para `archived/` (com o ajuste de um nível nos links internos do arquivo movido) → linha migra para a tabela **Arquivadas** da §5 → **relink** dos documentos ativos (só o Contexto do sucessor, a tabela Arquivadas e os pares em `docs/work/done/` continuam apontando para o arquivado). §3 item 3: a varredura de numeração passa a incluir `archived/` (número de ADR arquivada continua ocupado para sempre). §5 ganhou a subseção **Arquivadas**, vazia — o diretório nasce no primeiro arquivamento. Três anti-padrões novos.
2. [scripts/lint-doc-links.js](../../scripts/lint-doc-links.js): segunda checagem **`[lint:adr-archived]`** — ADR-NNNN no diretório ativo cuja seção `## Status` diga `Substituída por` **derruba o build**, com arquivo:linha e o ponteiro para os 4 passos. O eixo "link resolve" não enxergava ADR morta (link para arquivo mal-arquivado resolve normalmente), então a política ficava sem call site executável. README/TEMPLATE e `archived/` estão fora da varredura por construção.
3. [AGENTS.md](../../AGENTS.md): **invariante 7** nova, com o corolário da 1.2.0 (corpo inalterável, adendos em `## Observações`).
4. Skill `/new-adr`: bifurcação "adendo × mudança de decisão" agora leva aos 4 atos completos no ramo da substituição; o comando de numeração do passo 1 passou a varrer `archived/`.

Motivação: sem o lint, o passo do `mv` dependia de disciplina — e a primeira substituição real de ADR num projeto instanciado recriaria em silêncio o estado que a regra existe para evitar.

## 1.2.0 (2026-08-10)

**ADR aceito: corpo inalterável + seção Observações apendável** — a regra "imutável sem exceção" obrigava a espalhar por outros documentos o efeito de decisões posteriores sobre ADRs aceitos (diretriz do operador: *"essa regra de nunca modificar ADR está prejudicando o projeto"*, dada na revisão de escopo do MAV Context Engine em que o ADR-0029 de lá restringiu a leitura de três ADRs aceitos):

1. [adr/README.md §4](../architecture/adr/README.md): o **corpo** (Contexto, Decisão, Alternativas, Consequências) segue inalterável após o aceite, mas o ADR pode ganhar uma seção final **`## Observações`** (criada no primeiro adendo), com entradas **aditivas e datadas** (`- **AAAA-MM-DD** — texto`) para três usos: adendo de regra (ADR posterior restringe/afeta a leitura — com link para quem manda), correção factual descoberta depois, esclarecimento de leitura. **Limite: observação nunca muda a Decisão** — mudança de decisão continua exigindo ADR novo + Status `Substituída`. Anti-padrões atualizados em coerência.
2. [templates… TEMPLATE_ADR.md](../architecture/adr/TEMPLATE_ADR.md): instrução da seção Status atualizada (o esqueleto continua nascendo **sem** a seção Observações).
3. Skill `/new-adr` (`.claude/skills/new-adr/`): o fluxo "atualizar um ADR aceito" agora bifurca — adendo/esclarecimento/correção → apendar em Observações, sem ADR novo; mudança de decisão → ADR novo + substituição.

Motivação: adendos legítimos (ex.: "a fonte X citada aqui saiu do portfólio por decisão do ADR-NNNN") ficavam sem lugar dentro do próprio ADR e viravam conhecimento espalhado ou frase defasada no documento vigente.

## 1.1.0 (2026-08-08)

**Protocolo de execução para PROMPTs** — a metodologia passa a disciplinar também o comportamento do agente EXECUTOR, não só a redação:

1. [PROMPT_GUIDE.md](PROMPT_GUIDE.md) ganhou o **§10 — Protocolo de execução** (Fontes normativas renumeradas para §11): execução em sequência como regra-mestra; 3 regras de qualidade (Read-antes-de-Edit no mesmo turno, validação por etapa com linha de progresso verbatim, TodoWrite de todas as ETAPAs); lista FECHADA de "PARE E PERGUNTE" consolidando as paradas antes espalhadas (ETAPA 0 divergente §5.3, finding crítico DT_GUIDE §1, MEIO-TERMO §5.5, fronteira PLAN_GUIDE §4.1, premissa caída ONBOARDING §3) mais os gatilhos de âncora morta, contrato divergente, ambiguidade sem caminho conservador e invenção; lista "NÃO PARE PARA" (etapa verde não pede confirmação); contrato do RELATÓRIO FINAL alinhado ao DoD de 3 portas — pendência de runtime só como `DT-VALIDATION-RUNTIME-PENDING-<NN>` completa, nunca "smoke pendente — checks listados" (§5.4).
2. [templates/TEMPLATE_PROMPT.md](templates/TEMPLATE_PROMPT.md) carrega o bloco `## Protocolo de execução` — todo PROMPT novo nasce com o contrato inline; checklist do §9 e anti-padrões do §8 amarrados ao §10.
3. Skill nova `/run-prompt` (`.claude/skills/run-prompt/`) executa PROMPTs sob o protocolo (com handoff para `/close-dt`); `/new-prompt` valida a presença do bloco; `AGENTS.md` aponta o §10.

Motivação: execuções paravam entre etapas verdes para pedir confirmação (fricção sem ganho de segurança) e relatórios registravam pendência de runtime na fórmula vaga que o §5.4 já rejeitava.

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
