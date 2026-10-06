# PROMPT — Acordo de entrega, PLAN de coordenação e cópias com origem (template 1.9.0)

**Ref:** [PLAN_PF_CAMADA_DE_TRABALHO.md](PLAN_PF_CAMADA_DE_TRABALHO.md), frente #1, que é o PLAN desta frente (§3.3 acordo de entrega; §3.4 template com origem; §3.6 sedes; §4.3 cabeçalhos; §4.5 linha 71; §4.6 `ORIGEM.md`) — fonte da verdade; este PROMPT executa, não re-decide. [ADR-0004](../../architecture/adr/ADR-0004-metodologia-como-template-e-acordo-de-entrega.md), a aceitar nesta entrega. [README de ADRs](../../architecture/adr/README.md) §4, estados e arquivamento.
**Pré-requisito:** Nenhum. Esta é a primeira frente da coordenação: as frentes #2 (`mav-portfolio`), #3 (shell) e #4 (CTX) copiam o que ela publica.
**Resultado:** O template 1.9.0 publica `docs/process/ACORDO_DE_ENTREGA.md` e `docs/process/templates/TEMPLATE_PLAN_COORDENACAO.md`; o TEMPLATE_PLAN traz `Responsável`, `Coordenação` e a seção condicional 11, `Contrato da frente`; o PROMPT_GUIDE não admite mais caminho absoluto entre repositórios; a ADR-0004 está `Aceita` e a ADR-0006 está em `archived/` como `Rejeitada`; `npm run lint:docs` e `npm test` verdes.

> **Categoria:** SIMPLES — documentação de processo, sem persistência, worker, máquina de estados ou contrato entre serviços. Sem `ATALHO DE VALIDAÇÃO PROFUNDA`.

## Diretivas de Implementação

1. **Consistência de padrão** — Replicar o formato dos guias e templates existentes; a referência estrutural é [TEMPLATE_PLAN.md](../../process/templates/TEMPLATE_PLAN.md) (cabeçalho do template, comentário "COMO USAR" e linha `─────`).
2. **Zero breaking changes** — Nenhum campo, seção ou regra existente sai dos guias; só entram campos e a seção condicional, e só a linha 71 do PROMPT_GUIDE é substituída. PLANs e PROMPTs já escritos continuam válidos.
3. **Leitura antes de escrita** — Ler o trecho alvo antes de editar. As linhas citadas foram medidas em 2026-10-01; o arquivo evolui.
4. **Validação de premissas externas** — Todo arquivo e trecho citado tem a existência verificada na ETAPA 0 antes da primeira edição.
5. **Findings** — Registrar divergências e dívidas ao final de cada etapa na tabela `FINDINGS E DÍVIDA TÉCNICA`.
6. **Premissas de framework** — Nenhuma API de framework entra nesta entrega.
7. **Contrato de retorno de lib externa** — Nenhum contrato de lib externa controla fluxo nesta entrega.
8. **Uma regra, uma sede** — O acordo é a sede das regras de integração. PLAN_GUIDE, PROMPT_GUIDE, templates e skills citam o acordo por link e não reescrevem as frases dele. O `lint-regra-uma-sede` pega cópia e quase-cópia de item com abertura em negrito; reenunciação com outras palavras não é pega e continua proibida. Se o lint acusar, acrescente o link à sede; não reescreva para fugir da detecção.
9. **Arquivos copiáveis sem link relativo** — `ACORDO_DE_ENTREGA.md` e `TEMPLATE_PLAN_COORDENACAO.md` são copiados para repositórios com outra árvore; nenhum link relativo neles, e outro documento é citado em crase.
10. **Só este repositório** — Nenhuma ETAPA lê para editar nem edita `mav-portfolio`, o shell ou o CTX; cada um tem o seu PROMPT.
11. **ADR princípio puro** — A ADR-0004 aceita muda só a linha de Status. A ADR-0006 arquivada muda só o Status e o caminho dos links internos. A Observação da ADR-0001 entra em seção `## Observações` nova ao final (README de ADRs §4).
12. **Sem cerca dentro de cerca** — Os trechos deste PROMPT estão em blocos cercados; ao copiá-los, copie só o conteúdo, sem as linhas de cerca.

## Protocolo de execução (obrigatório para o agente executor)

Contrato de conduta da execução — lista completa de paradas e formato do relatório em `docs/process/PROMPT_GUIDE.md` §10:

1. **EXECUTE AS ETAPAS EM SEQUÊNCIA** — validação verde da ETAPA N autoriza a N+1 automaticamente; não peça permissão para continuar.
2. **TodoWrite antes da primeira edição** — 1 todo por ETAPA (0 → N+1); `in_progress` ao iniciar, `completed` só com a validação da etapa verde.
3. **Read antes de Edit, no MESMO turno** — sem grounding do turno, não edite.
4. **Ao fechar cada etapa** — rode o bloco `Validação da ETAPA N` e reporte 1-2 linhas com o resultado-chave verbatim (grep/exit code/contagens); falha trivial no escopo da etapa: corrija e re-rode sem consultar.
5. **PARE somente se** (lista fechada, §10.2): grep da ETAPA 0 diverge; âncora `arquivo:linha` inexistente; shape/contrato real difere do assumido; comando de validação falha com erro não trivial; ambiguidade sem caminho conservador claro; seria preciso inventar nome/caminho/shape/valor; finding crítico; dúvida de fronteira.
6. **NÃO pare para**: confirmar etapa verde, anunciar o próximo passo, re-perguntar o que o PLAN/PROMPT já decidem, registrar finding não-crítico (tabela + seguir).
7. **Deploy não é parada, nem no shell** — build, `mbt build`, `cf deploy` e a sonda em navegador são do agente, em ciclo até a ETAPA fechar, última volta contra o deployado. Bloqueio de plataforma → parada do §10.2. Item de juízo do operador ou ambiente indisponível → `DT-VALIDATION-RUNTIME-PENDING-<SUFIXO>-<NN>`, só com esses itens. Git nunca aparece como pendência.
8. **RELATÓRIO FINAL** no formato do §10.4 — linha-resumo, arquivos tocados, tabela de findings preenchida NO arquivo, as 3 portas com evidência real, estado do par; git nunca (operador).

## Contexto

O PLAN de coordenação decidiu que só um acordo de entrega curto é comum entre repositórios e que o resto da metodologia é template adaptável, com a origem de cada cópia registrada. Esta frente publica a base no template: o acordo, o esqueleto do PLAN de coordenação, os campos novos do PLAN, a correção da instrução que autorizava caminho absoluto entre repositórios, a receita de adoção e atualização, as skills alinhadas e as duas ADRs resolvidas. Nada disso existe hoje no template. As frentes #2, #3 e #4 dependem dos dois arquivos novos e da linha corrigida.

---

## ETAPA 0 — Re-validação de premissas (Complexidade: Baixa — bloqueador)

**Arquivos:** somente leitura.

PLAN e PROMPT redigidos em 2026-10-01. Se a execução ocorrer mais de 7 dias depois, re-validar todos os greps abaixo e abortar ou atualizar em divergência.

### 0.1 Pré-requisitos

Não há entrega anterior como base: esta frente é a primeira da coordenação.

### 0.2 Ancoragem no alvo

- [ ] `grep -c "absolutos quando o PROMPT cruza repositórios" docs/process/PROMPT_GUIDE.md` → 1 (linha 71)
- [ ] `ls docs/process/ACORDO_DE_ENTREGA.md` → inexistente; `ls docs/process/templates/TEMPLATE_PLAN_COORDENACAO.md` → inexistente
- [ ] `grep -c "Coordenação:" docs/process/templates/TEMPLATE_PLAN.md` → 0; `grep -c "Responsável:" docs/process/templates/TEMPLATE_PLAN.md` → 0
- [ ] `grep -n "^\*\*Status:\*\* Planejamento$" docs/process/templates/TEMPLATE_PLAN.md` → linha 19
- [ ] `head -c 5 TEMPLATE_VERSION` → `1.8.0`; `grep -n "^## 1.8.0" docs/process/CHANGELOG.md` → linha 9
- [ ] `grep -n "^Proposta" docs/architecture/adr/ADR-0004-metodologia-como-template-e-acordo-de-entrega.md` → 1 linha; idem em `docs/architecture/adr/ADR-0006-apps-ui5-no-repositorio-do-produto.md` → 1 linha
- [ ] `ls docs/architecture/adr/archived` → inexistente; `grep -c "^## Observações" docs/architecture/adr/ADR-0001-metodologia-plan-prompt-dt.md` → 0
- [ ] `grep -n "^## Como a metodologia evolui" README.md` → linha 37
- [ ] Cada trecho ANTES das ETAPAs 2 a 5 aparece exatamente uma vez no arquivo indicado (conferir com `grep -c` de um fragmento do trecho)
- [ ] Linha de base: `npm run lint:docs` → exit 0; `npm test` → `6 suíte(s): 5 pass, 0 fail, 1 skip`

**Runtime:** n/a (only static) — etapa de leitura.

---

## ETAPA 1 — Acordo de entrega (Complexidade: Baixa)

**Arquivos:** `docs/process/ACORDO_DE_ENTREGA.md` (NOVO)

Crie o arquivo com exatamente este conteúdo:

```markdown
# Acordo de entrega entre frentes

O pouco que é comum a todos os repositórios: o necessário para integrar e aceitar uma entrega entre frentes. Todo o resto da metodologia é adaptável em cada repositório.

**Versão do acordo:** 1, publicada pelo template na versão 1.9.0. Este arquivo não se adapta localmente: cada repositório guarda a cópia, registrada no seu `docs/process/ORIGEM.md`, e mudança aqui é versão nova do template. Ele não tem link relativo de propósito, porque é copiado para repositórios com outra árvore; outro documento é citado em crase.

## 1. Sede e responsável de cada artefato

| Artefato | Sede | Responsável | Adaptação local |
|---|---|---|---|
| PLAN de coordenação, análise entre projetos, decisão que afeta mais de um repositório, PR/FAQ | Repositório de planejamento | Quem planeja | Não se aplica |
| PLAN da frente | Repositório da frente | Quem planeja escreve; quem executa propõe mudanças | Este acordo fixa o mínimo |
| PROMPT | Repositório da frente | Quem executa | Livre |
| EF de produto | Repositório do produto | Dono do produto | Não se aplica |
| EF, ficha ou caso de avaliação reutilizável entre produtos | Template, como template | Dono do template | Copia e adapta |
| Código, testes e dívida | Repositório da frente | Quem executa | Não se aplica |
| Contrato entre frentes | Repositório do produtor, servido pela instância DEV | Produtor | O consumidor não altera; guarda cópia com origem quando precisa ler sem acesso ao produtor |
| Este acordo | Template, `docs/process/` | Dono do template | Não se adapta |
| Guias, templates de documento, skills, agentes | Cópia no repositório, com a origem em `docs/process/ORIGEM.md` | Dono do repositório | Livre |
| Componente compartilhado | Repositório ou pacote do produtor | Produtor | Consumido por versão |
| Aprendizado | `pitfalls` do produto; o genérico vira proposta ao template | Quem descobre | A memória do agente só aponta a sede |

**Roteamento:** o PLAN mora onde a execução acontece; o que coordena mais de uma frente mora no repositório de planejamento. Uma execução edita só o repositório em que roda.

## 2. Cabeçalho de todo PLAN da frente

Os campos do template de PLAN do repositório, mais dois:

- `**Responsável:**` — pessoa ou equipe que responde pela frente.
- `**Coordenação:**` — `PLAN_PF_<SLUG>@<sha7>`, o PLAN de coordenação que a frente executa, ou `nenhuma`. Sem coordenação, é trabalho de uma frente só.

## 3. Contrato da frente

Obrigatório quando o PLAN da frente tem coordenação ou é executado por alguém de fora do time interno; dispensado no PLAN de uma frente só executado pelo time interno. Cinco itens, em qualquer formato:

1. Escopo e fora de escopo.
2. Interfaces e contratos de que a frente depende ou que ela altera, cada um com versão.
3. Dependências: o que precisa estar pronto antes, e em qual repositório.
4. Aceite verificável: comandos ou testes que rodam no CI do repositório e decidem se a entrega está pronta.
5. Acesso necessário: por exemplo, a instância DEV integrada e os dados de teste.

## 4. PLAN de coordenação

- Vive no repositório de planejamento e traz a tabela **Frentes**: repositório, frente, estado, versão aceita.
- Cita cada PLAN da frente pela versão, na forma `<id>@<sha7>:docs/work/PLAN_<DOMINIO>_<SLUG>.md`.
- Com produtor e consumidor, a ordem é *expand → migrate → contract*: o produtor passa a aceitar o novo sem tirar o velho, cada consumidor migra, e só então o velho sai.
- Fecha quando todas as frentes fecham e nunca promete atomicidade entre repositórios.
- Frente do time interno que a coordenação já especifica por inteiro recebe só o PROMPT, que aponta a coordenação como o seu PLAN. Frente de terceiro sempre tem PLAN da frente no repositório dela.

## 5. Referência a outro repositório

- Em documento vivo, outro repositório se cita por `<id>:caminho` em crase, com o `id` do manifesto do repositório de planejamento, ou por permalink com SHA. ID de dívida ou de ADR citado fora do seu repositório leva o mesmo prefixo, como `ctx:ADR-0013`.
- Nunca `../<repositório>/` nem caminho absoluto.
- Toda execução roda com cwd na raiz do repositório onde o PROMPT vive, inclusive quando a sessão abre numa pasta acima dele. Outro repositório é lido, nunca editado; a mudança que ele exigir vira entrega coordenada.

## 6. Mudança de acordo

- Escopo, contrato ou aceite de um PLAN da frente ligado a uma coordenação só muda com o responsável pela coordenação.
- Em repositório com terceiro, o responsável é revisor obrigatório de `docs/work/PLAN_*` e dos arquivos de contrato: por CODEOWNERS com proteção de branch, quando o plano da organização no GitHub oferecer revisão obrigatória por caminho; sem isso, o responsável revisa o pull request antes do merge.

## 7. Entrega a um terceiro

- O acesso é controlado por repositório: o terceiro recebe escrita só no repositório da frente, e o repositório de planejamento nunca é compartilhado.
- O repositório da frente se lê sozinho. Os documentos vivos não apontam para repositório que o terceiro não lê; o que ele precisa de outra frente está escrito no próprio repositório, com a origem registrada em `docs/process/ORIGEM.md`.
- Integração e teste usam a instância DEV, a que o terceiro tem acesso; a API vale pela versão que a coordenação fixa.
- Guias e skills do terceiro são dele. O aceite é o do PLAN da frente, no CI do repositório, mais a revisão do responsável no pull request.

## 8. O que não é acordo

O formato do PROMPT, o DoD de três portas, git como ato do operador, revisores de leitura e o ciclo de dívida são padrão do template para o time interno, adaptáveis em cada repositório. Um terceiro segue o próprio processo e entrega por pull request, com o aceite do PLAN da frente.
```

### Validação da Etapa 1

**Estática:**

- [ ] `ls docs/process/ACORDO_DE_ENTREGA.md` → existe
- [ ] `grep -c "^## " docs/process/ACORDO_DE_ENTREGA.md` → 8
- [ ] `grep -c "](" docs/process/ACORDO_DE_ENTREGA.md` → 0 (nenhum link)
- [ ] `grep -n "^\*\*Roteamento:\*\*" docs/process/ACORDO_DE_ENTREGA.md` → linha 23

**Runtime:** n/a (only static) — documento novo; a prova de que a sede é guardada roda na ETAPA 8.

**Após concluir:** documentar findings.

---

## ETAPA 2 — Template de coordenação e campos novos do PLAN (Complexidade: Baixa)

**Arquivos:** `docs/process/templates/TEMPLATE_PLAN_COORDENACAO.md` (NOVO), `docs/process/templates/TEMPLATE_PLAN.md`

### 2.1 TEMPLATE_PLAN_COORDENACAO.md

Crie o arquivo com exatamente este conteúdo:

```markdown
# TEMPLATE — PLAN de coordenação

Esqueleto copiável do PLAN que coordena mais de uma frente: copie para `docs/work/PLAN_PF_<SLUG>.md` no repositório de planejamento. As regras estão no acordo de entrega (`docs/process/ACORDO_DE_ENTREGA.md`, §4); o PLAN de cada frente segue o template de PLAN do repositório dela.

<!--
COMO USAR:
1. Copie para docs/work/PLAN_PF_<SLUG>.md no repositório de planejamento.
2. Apague este cabeçalho do template (do título "# TEMPLATE — PLAN de coordenação" até a linha ─── abaixo).
3. Substitua os <PLACEHOLDERS>; apague o que não se aplica declarando a omissão em 1 linha.
Este arquivo não tem link relativo de propósito: é copiado para o repositório de planejamento.
-->

─────────────────────────────────────────────────────────────────────────────

# PLAN — <Título do trabalho entre frentes>

**TL;DR:** <1–3 frases: o que muda, em quais frentes, qual o resultado observável.>
**Status:** Planejamento
**Responsável:** <quem coordena>
**Dependências:** <decisões, ADRs e PLANs anteriores, ou "Nenhuma">

**Frentes:**

| Repositório | Frente | Estado | Versão aceita |
|---|---|---|---|
| `<id>` <nome> | `PLAN_<DOMINIO>_<SLUG>` (expand) | Planejamento | — |
| `<id>` <nome> | `PROMPT_<DOMINIO>_<SLUG>` (migrate), quando a frente é só PROMPT | — | — |

---

## 0. Premissas

| # | Premissa | Consequência nas frentes |
|---|---|---|
| P1 | <decisão fechada pelo operador> | <o que ela impõe a cada frente> |

## 1. Contexto

<Estado atual em cada repositório, citado por `<id>:caminho`; problema; objetivo verificável.>

## 2. Decisões entre frentes

<O que vale para mais de uma frente: contrato entre elas, com nome e versão; ordem expand → migrate → contract; quem produz e quem consome. Decisão duradoura vira registro de decisão no repositório de planejamento, e este PLAN a cita.>

## 3. O que cada frente entrega

### 3.1 `<id>` — <frente>

<O que a frente entrega e o seu contrato da frente (acordo de entrega, §3). Frente do time interno especificada aqui por inteiro recebe só o PROMPT; frente de terceiro tem PLAN da frente no repositório dela, e esta seção só a resume.>

## 4. Riscos

| # | Risco | Mitigação |
|---|---|---|
| R1 | <risco entre frentes> | <mitigação> |

## 5. Checklist

- [ ] <estado esperado de cada frente, verificável por `<id>: ls docs/work/done/<arquivo>`>

## 6. Fecho

Com todas as frentes em `docs/work/done/` dos seus repositórios, quem coordena escreve a nota de fecho no topo deste PLAN, com o que cada frente entregou e o que ficou para depois, e o move para `docs/work/done/`.
```

### 2.2 TEMPLATE_PLAN.md — cabeçalho

```text
ANTES (linhas 19-20):
**Status:** Planejamento
**Dependências:** <PLANs/ADRs anteriores, ou "Nenhuma">

DEPOIS:
**Status:** Planejamento
**Responsável:** <pessoa ou equipe que responde pela frente>
**Coordenação:** <PLAN de coordenação como PLAN_PF_SLUG@sha7, ou "nenhuma">
**Dependências:** <PLANs/ADRs anteriores, ou "Nenhuma">
```

### 2.3 TEMPLATE_PLAN.md — seção 11, ao final do arquivo

Acrescente, depois da última linha da seção 10:

```markdown

---

## 11. Contrato da frente (apague a seção inteira se o PLAN não tem coordenação nem executor de fora do time interno)

<!-- Regra: docs/process/ACORDO_DE_ENTREGA.md §3. São os cinco itens que quem executa recebe para trabalhar sem acesso ao resto do planejamento. -->

- **Escopo e fora de escopo:** <o que a frente entrega; o que fica com outra frente ou para depois, e onde>
- **Contratos:** <nome@versão de cada interface de que a frente depende ou que altera>
- **Dependências:** <o que precisa estar pronto antes, e em qual repositório>
- **Aceite:** <comandos ou testes que rodam no CI do repositório e decidem se a entrega está pronta>
- **Acesso:** <instância DEV, dados de teste, credenciais de quem>
```

### Validação da Etapa 2

**Estática:**

- [ ] `grep -c "](" docs/process/templates/TEMPLATE_PLAN_COORDENACAO.md` → 0
- [ ] `grep -c "Responsável:" docs/process/templates/TEMPLATE_PLAN.md` → 1
- [ ] `grep -c "Coordenação:" docs/process/templates/TEMPLATE_PLAN.md` → 1
- [ ] `grep -c "^## 11. Contrato da frente" docs/process/templates/TEMPLATE_PLAN.md` → 1

**Runtime:** n/a (only static) — template de documento.

**Após concluir:** documentar findings.

---

## ETAPA 3 — PLAN_GUIDE e PROMPT_GUIDE apontam o acordo (Complexidade: Baixa)

**Arquivos:** `docs/process/PROMPT_GUIDE.md`, `docs/process/PLAN_GUIDE.md`

Cada par abaixo é uma substituição exata: o trecho ANTES aparece uma vez no arquivo.

### 3.1 PROMPT_GUIDE.md, §3, linha 71

```text
ANTES:
- Caminhos **sempre resolvíveis a partir do arquivo** (relativos) ou absolutos quando o PROMPT cruza repositórios — o executor não conhece a estrutura do projeto.

DEPOIS:
- Caminhos relativos à raiz do repositório onde o PROMPT vive, que é o cwd de toda ETAPA, inclusive quando a sessão abre numa pasta acima dele — o executor não conhece a estrutura do projeto. Outro repositório nunca é editado: quando precisa ser lido, é citado por `<id>:caminho`, e a mudança que ele exigir vira entrega coordenada ([ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §5).
- Frente de uma coordenação que recebe só o PROMPT: a **Ref** cita o PLAN de coordenação por `<id>:caminho` com a versão ([ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §4).
```

### 3.2 PROMPT_GUIDE.md, §11, fontes normativas

```text
ANTES:
- [PLAN_GUIDE.md](PLAN_GUIDE.md) — o registro de decisão do qual todo PROMPT deriva.

DEPOIS:
- [PLAN_GUIDE.md](PLAN_GUIDE.md) — o registro de decisão do qual todo PROMPT deriva.
- [ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) — o que é comum entre frentes e repositórios: onde mora cada artefato, cabeçalho e referência a outro repositório.
```

### 3.3 PLAN_GUIDE.md, §1, onde mora o PLAN

```text
ANTES:
- O esqueleto copiável está em [templates/TEMPLATE_PLAN.md](templates/TEMPLATE_PLAN.md) — a skill `/new-plan` o copia literalmente; nunca recrie a estrutura de memória.

DEPOIS:
- O esqueleto copiável está em [templates/TEMPLATE_PLAN.md](templates/TEMPLATE_PLAN.md) — a skill `/new-plan` o copia literalmente; nunca recrie a estrutura de memória.
- Onde mora: o PLAN da frente vive no repositório onde ela é executada; o que coordena mais de uma frente vive no repositório de planejamento, com o esqueleto de [templates/TEMPLATE_PLAN_COORDENACAO.md](templates/TEMPLATE_PLAN_COORDENACAO.md) ([ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §1 e §4).
```

### 3.4 PLAN_GUIDE.md, §3.1, bloco do cabeçalho

```text
ANTES:
**Status:** Planejamento | Planejado | Executado
**Dependências:** PLANs/ADRs anteriores, ou "Nenhuma"

DEPOIS:
**Status:** Planejamento | Planejado | Executado
**Responsável:** pessoa ou equipe que responde pela frente
**Coordenação:** PLAN de coordenação com a versão, ou "nenhuma"
**Dependências:** PLANs/ADRs anteriores, ou "Nenhuma"
```

### 3.5 PLAN_GUIDE.md, §3.1, depois do bloco

```text
ANTES:
Todos os campos são obrigatórios. O TL;DR deve bastar para decidir se vale ler o resto — responda **o quê**, **onde**, **como** (stack/padrão) e **para quê**.

DEPOIS:
Todos os campos são obrigatórios. O TL;DR deve bastar para decidir se vale ler o resto — responda **o quê**, **onde**, **como** (stack/padrão) e **para quê**. `Responsável` e `Coordenação` vêm do [ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §2; com coordenação ou executor de fora do time interno, o PLAN preenche também a seção condicional *Contrato da frente* (acordo §3).
```

### 3.6 PLAN_GUIDE.md, §3, nota de mapeamento para o template

```text
ANTES:
As seções condicionais do §4 (app UI5) e do §4b (capacidade de IA) são as seções 9 e 10 do template.

DEPOIS:
As seções condicionais do §4 (app UI5) e do §4b (capacidade de IA) são as seções 9 e 10 do template; a seção 11, *Contrato da frente*, é condicional pelo [ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §3.
```

### 3.7 PLAN_GUIDE.md, §5.3, aprendizado

```text
ANTES:
Armadilha de framework, contrato de lib ou comportamento de runtime descoberto durante o desenho do PLAN vai para [../standards/pitfalls.md](../standards/pitfalls.md) — não para a memória local de quem descobriu.

DEPOIS:
Armadilha de framework, contrato de lib ou comportamento de runtime descoberto durante o desenho do PLAN vai para [../standards/pitfalls.md](../standards/pitfalls.md) — não para a memória local de quem descobriu. O que serve a outros projetos vira proposta ao template; a memória do agente só aponta a sede ([ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) §1).
```

### 3.8 PLAN_GUIDE.md, §9, checklist de revisão

```text
ANTES:
- [ ] Cabeçalho completo (Status, Dependências, Escopo, Arquivos afetados)

DEPOIS:
- [ ] Cabeçalho completo (Status, Responsável, Coordenação, Dependências, Escopo, Arquivos afetados)
```

### 3.9 PLAN_GUIDE.md, §10, fontes normativas

```text
ANTES:
- [templates/TEMPLATE_PLAN.md](templates/TEMPLATE_PLAN.md) — esqueleto copiável deste guia (usado pela skill `/new-plan`).

DEPOIS:
- [templates/TEMPLATE_PLAN.md](templates/TEMPLATE_PLAN.md) — esqueleto copiável deste guia (usado pela skill `/new-plan`).
- [templates/TEMPLATE_PLAN_COORDENACAO.md](templates/TEMPLATE_PLAN_COORDENACAO.md) — esqueleto do PLAN que coordena mais de uma frente.
- [ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) — o que é comum entre frentes e repositórios.
```

### Validação da Etapa 3

**Estática:**

- [ ] `grep -c "absolutos quando o PROMPT cruza repositórios" docs/process/PROMPT_GUIDE.md` → 0
- [ ] `grep -c "ACORDO_DE_ENTREGA.md" docs/process/PROMPT_GUIDE.md` → 3
- [ ] `grep -c "ACORDO_DE_ENTREGA.md" docs/process/PLAN_GUIDE.md` → 5
- [ ] `grep -c "TEMPLATE_PLAN_COORDENACAO.md" docs/process/PLAN_GUIDE.md` → 2
- [ ] `node scripts/lint-doc-links.js` → OK

**Runtime:** n/a (only static) — texto normativo; a prova roda na ETAPA 8.

**Após concluir:** documentar findings.

---

## ETAPA 4 — Skills `new-plan` e `new-prompt` (Complexidade: Baixa)

**Arquivos:** `.claude/skills/new-plan/SKILL.md`, `.claude/skills/new-prompt/SKILL.md`

### 4.1 new-plan — passo novo depois do passo 1

Depois do item `1. **Confirmar que um PLAN é cabível**` (linha 19), insira o item abaixo e renumere os seguintes de 2 a 9 para 3 a 10:

```text
2. **Decidir onde o PLAN mora** — pelo [acordo de entrega](../../../docs/process/ACORDO_DE_ENTREGA.md) §1: trabalho de uma frente fica neste repositório, com `TEMPLATE_PLAN.md`; trabalho com mais de uma frente vira PLAN de coordenação no repositório de planejamento, com `TEMPLATE_PLAN_COORDENACAO.md`, e cada frente recebe o seu PLAN ou só o PROMPT (acordo §4).
```

### 4.2 new-plan — tabela de preenchimento

```text
ANTES:
| Cabeçalho (`TL;DR`, `Status`, `Dependências`, `Escopo`, `Arquivos afetados`) | §3.1 — todos os campos obrigatórios; nasce com `Status: Planejamento` |

DEPOIS:
| Cabeçalho (`TL;DR`, `Status`, `Responsável`, `Coordenação`, `Dependências`, `Escopo`, `Arquivos afetados`) | §3.1 — todos os campos obrigatórios; nasce com `Status: Planejamento`; `Responsável` e `Coordenação` pelo acordo §2 |
```

E acrescente, como última linha da mesma tabela, depois da linha `## 10. Capacidade de IA`:

```text
| `## 11. Contrato da frente` | Acordo §3 — manter só com coordenação ou executor de fora do time interno; senão apagar a seção inteira |
```

### 4.3 new-prompt — pré-condições e passo de preenchimento

```text
ANTES:
1. O PLAN de origem existe: `ls docs/work/PLAN_<DOMINIO>_<SLUG>.md`.

DEPOIS:
1. O PLAN de origem existe: `ls docs/work/PLAN_<DOMINIO>_<SLUG>.md`. Frente de uma coordenação que recebe só o PROMPT tem como PLAN o de coordenação, lido no repositório de planejamento e citado na **Ref** por `<id>:caminho` com a versão ([acordo de entrega](../../../docs/process/ACORDO_DE_ENTREGA.md) §4); o sufixo do PROMPT é o da frente.
```

E acrescente, como último item da lista do passo 4 (depois do item do `## ATALHO DE VALIDAÇÃO PROFUNDA`):

```text
   - Caminhos relativos à raiz deste repositório; nenhuma ETAPA edita outro repositório ([acordo de entrega](../../../docs/process/ACORDO_DE_ENTREGA.md) §5).
```

### Validação da Etapa 4

**Estática:**

- [ ] `grep -c "ACORDO_DE_ENTREGA.md" .claude/skills/new-plan/SKILL.md` → 1
- [ ] `grep -c "ACORDO_DE_ENTREGA.md" .claude/skills/new-prompt/SKILL.md` → 2
- [ ] `grep -c "Contrato da frente" .claude/skills/new-plan/SKILL.md` → 1
- [ ] `grep -cE "^[0-9]+\. \*\*" .claude/skills/new-plan/SKILL.md` → 10 (passos 1 a 10 renumerados)
- [ ] `node scripts/lint-doc-links.js` → OK

**Runtime:** n/a (only static) — instrução de skill.

**Após concluir:** documentar findings.

---

## ETAPA 5 — Adoção e atualização de cópias (Complexidade: Baixa)

**Arquivos:** `README.md`, `docs/process/CHANGELOG.md`

### 5.1 README.md, seção "Como a metodologia evolui" (linha 39)

```text
ANTES:
A versão da metodologia embarcada vive em [TEMPLATE_VERSION](TEMPLATE_VERSION) e cada mudança é registrada em [docs/process/CHANGELOG.md](docs/process/CHANGELOG.md). Melhorias de processo descobertas nos projetos voltam para o template (entrada nova no CHANGELOG + atualização da versão), e projetos existentes absorvem as mudanças comparando o seu `TEMPLATE_VERSION` com o do template.

DEPOIS:
A versão da metodologia embarcada vive em [TEMPLATE_VERSION](TEMPLATE_VERSION) e cada mudança é registrada em [docs/process/CHANGELOG.md](docs/process/CHANGELOG.md); cada versão ganha tag git, criada pelo operador.

**Adotar.** O projeto copia o que usa, como guias, templates de documento, skills e lints, e registra cada cópia em `docs/process/ORIGEM.md`, uma linha por arquivo: caminho local, origem (`tpl:caminho`) e versão. O [acordo de entrega](docs/process/ACORDO_DE_ENTREGA.md) é copiado sem adaptação; o resto pode ser adaptado livremente.

**Atualizar.** Quando quiser, compare a origem entre a versão registrada e a nova (`git -C <template> diff v<registrada> v<nova> -- <caminho>`) e a cópia local com a origem na versão registrada (`git -C <template> show v<registrada>:<caminho>`, comparado com o arquivo local). Absorva o que fizer sentido e registre a versão nova no `ORIGEM.md`. Antes da 1.9.0 não há tag: use o CHANGELOG.

**Devolver.** Melhoria local útil a outros projetos volta ao template por proposta revisável, com entrada no CHANGELOG e versão nova; o template nunca empurra mudança para um projeto.
```

### 5.2 CHANGELOG.md, linha 7, última frase

```text
ANTES:
Projetos instanciados absorvem mudanças comparando o seu `TEMPLATE_VERSION` com o do template.

DEPOIS:
Projetos absorvem mudanças comparando cada cópia registrada no seu `docs/process/ORIGEM.md` com a origem na versão registrada (receita no [README](../../README.md), "Como a metodologia evolui").
```

### Validação da Etapa 5

**Estática:**

- [ ] `grep -c "docs/process/ORIGEM.md" README.md` → 1
- [ ] `grep -c "^\*\*Atualizar.\*\*" README.md` → 1
- [ ] `grep -c "comparando o seu .TEMPLATE_VERSION. com o do template" docs/process/CHANGELOG.md` → 0
- [ ] `node scripts/lint-doc-links.js` → OK

**Runtime:** n/a (only static) — documentação.

**Após concluir:** documentar findings.

---

## ETAPA 6 — ADRs: aceitar a 0004, arquivar a 0006 como rejeitada (Complexidade: Baixa)

**Arquivos:** `docs/architecture/adr/ADR-0004-metodologia-como-template-e-acordo-de-entrega.md`, `docs/architecture/adr/ADR-0001-metodologia-plan-prompt-dt.md`, `docs/architecture/adr/ADR-0006-apps-ui5-no-repositorio-do-produto.md` (move para `archived/`), `docs/architecture/adr/README.md`, `docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` (só o caminho do link)

### 6.1 ADR-0004 aceita

Troque a linha `Proposta — 2026-10-01.` da seção `## Status` por `Aceita — <AAAA-MM-DD da execução>.` Nada mais muda na ADR.

### 6.2 Observação na ADR-0001

Acrescente ao final do arquivo, depois da seção `## Status` e da sua lista, a seção nova:

```markdown

## Observações

- **<AAAA-MM-DD da execução>** — Adendo de regra: a [ADR-0004](ADR-0004-metodologia-como-template-e-acordo-de-entrega.md) define onde mora o plano que coordena mais de uma frente e como a metodologia chega aos repositórios; o processo junto do código, desta decisão, vale para o plano de cada frente.
```

### 6.3 ADR-0006 arquivada como rejeitada

1. No README de ADRs §4, acrescente na tabela de estados, logo depois da linha de `Substituída por ADR-NNNN`, a linha:

```text
| `Rejeitada` | Proposta que não foi aceita; o registro preserva a alternativa e o motivo. | **`adr/archived/`** | Só a linha de Status, com a data; os links internos ganham o nível a mais do arquivamento. |
```

2. Na ADR-0006, troque `Proposta — 2026-09-30.` por `Rejeitada — <AAAA-MM-DD da execução>.` e o link `](ADR-0002-apps-ui5-em-shell-separado.md)` por `](../ADR-0002-apps-ui5-em-shell-separado.md)`.
3. `mkdir -p docs/architecture/adr/archived && mv docs/architecture/adr/ADR-0006-apps-ui5-no-repositorio-do-produto.md docs/architecture/adr/archived/`
4. No índice do README de ADRs §5: tire a linha da 0006 da tabela principal; na tabela **Arquivadas**, troque a linha de marcador `*(nenhuma — o diretório archived/ nasce no primeiro arquivamento)*` por `| [0006](archived/ADR-0006-apps-ui5-no-repositorio-do-produto.md) | Apps UI5 no repositório do produto, em diretório próprio | Rejeitada (proposta não aceita; a 0002 segue vigente) |`; na linha da 0004, troque `Proposta` por `Aceita`.
5. Relink: no PLAN de coordenação, troque `](../architecture/adr/ADR-0006-apps-ui5-no-repositorio-do-produto.md)` por `](../architecture/adr/archived/ADR-0006-apps-ui5-no-repositorio-do-produto.md)`.

### Validação da Etapa 6

**Estática:**

- [ ] `grep -c "^Aceita" docs/architecture/adr/ADR-0004-metodologia-como-template-e-acordo-de-entrega.md` → 1
- [ ] `grep -c "^## Observações" docs/architecture/adr/ADR-0001-metodologia-plan-prompt-dt.md` → 1
- [ ] `ls docs/architecture/adr/archived/ADR-0006-apps-ui5-no-repositorio-do-produto.md` → existe; `ls docs/architecture/adr/ADR-0006-apps-ui5-no-repositorio-do-produto.md` → inexistente
- [ ] `grep -c "Rejeitada" docs/architecture/adr/README.md` → 2
- [ ] `node scripts/lint-adr-principle.js` → `OK — 5 ADR(s) verificadas`
- [ ] `node scripts/lint-doc-links.js` → OK, com `[lint:adr-archived] OK`

**Runtime:** n/a (only static) — registro de decisão.

**Após concluir:** documentar findings.

---

## ETAPA 7 — Versão 1.9.0 e índice (Complexidade: Trivial)

**Arquivos:** `TEMPLATE_VERSION`, `docs/process/CHANGELOG.md`, `docs/INDEX.md` (gerado)

### 7.1 TEMPLATE_VERSION

No início do arquivo, troque `1.8.0 (2026-09-30) — ` por `1.9.0 (<AAAA-MM-DD da execução>) — acordo de entrega entre frentes, PLAN de coordenacao, Responsavel e Coordenacao no TEMPLATE_PLAN, PROMPT sem caminho entre repositorios e copias com origem em docs/process/ORIGEM.md (ADR-0004); ADR-0006 rejeitada; 1.8.0 (2026-09-30) — `. O resto da linha fica como está.

### 7.2 CHANGELOG — entrada nova no topo, antes de `## 1.8.0`

```markdown
## 1.9.0 (<AAAA-MM-DD da execução>)

**Acordo de entrega entre frentes: só o necessário para integrar e aceitar uma entrega é comum; o resto da metodologia é template adaptável, com a origem de cada cópia registrada** — decisão do operador em 2026-10-01, registrada na [ADR-0004](../architecture/adr/ADR-0004-metodologia-como-template-e-acordo-de-entrega.md).

- [ACORDO_DE_ENTREGA.md](ACORDO_DE_ENTREGA.md) (novo): sede e responsável de cada artefato, roteamento do PLAN, cabeçalho `Responsável` e `Coordenação`, contrato da frente, PLAN de coordenação, referência a outro repositório, mudança de acordo e entrega a terceiro. Não se adapta localmente.
- [templates/TEMPLATE_PLAN_COORDENACAO.md](templates/TEMPLATE_PLAN_COORDENACAO.md) (novo): esqueleto do PLAN que coordena mais de uma frente.
- TEMPLATE_PLAN: `Responsável`, `Coordenação` e a seção condicional 11, *Contrato da frente*.
- PROMPT_GUIDE §3: caminho relativo à raiz do repositório do PROMPT; outro repositório só é lido. Sai a frase que admitia caminho absoluto entre repositórios.
- PLAN_GUIDE §1, §3.1, §5.3, §9 e §10 apontam o acordo.
- README, "Como a metodologia evolui": cópias registradas em `docs/process/ORIGEM.md` e atualização por comparação com a origem.
- ADR-0004 aceita, com Observação na ADR-0001; ADR-0006 arquivada como `Rejeitada`, estado novo do README de ADRs §4.
- Skills `new-plan` e `new-prompt` alinhadas ao acordo.

**Como adotar:** copiar o acordo sem adaptar e registrar em `docs/process/ORIGEM.md` cada arquivo copiado do template, com a versão.
```

### 7.3 Índice

`node scripts/gen-index.js`

### Validação da Etapa 7

**Estática:**

- [ ] `head -c 5 TEMPLATE_VERSION` → `1.9.0`
- [ ] `grep -c "^## 1.9.0" docs/process/CHANGELOG.md` → 1
- [ ] `node scripts/gen-index.js --check` → OK

**Runtime:** n/a (only static) — versão e índice gerado.

---

## ETAPA 8 — Validação consolidada (Complexidade: Baixa)

**Arquivos:** somente execução; a mutação M1 é revertida com conferência de hash.

**Estática e suíte:**

- [ ] `npm run lint:docs` → exit 0, com `[lint:adr-principle] OK — 5 ADR(s)` e `[lint:regra-uma-sede] OK — … em 22 documento(s)`
- [ ] `npm test` → `6 suíte(s): 5 pass, 0 fail, 1 skip` e `OK — nenhuma suíte falhou.`

**Runtime — prova de máquina (a sede do acordo é guardada):**

| # | Mutação (reverter depois e conferir o hash) | O que TEM de acontecer |
|---|---|---|
| M1 | Acrescentar ao fim de `docs/process/PLAN_GUIDE.md` a linha `**Roteamento:** o PLAN mora onde a execução acontece; o que coordena mais de uma frente mora no repositório de planejamento. Uma execução edita só o repositório em que roda.` | `node scripts/lint-regra-uma-sede.js` → exit 1, com `docs/process/ACORDO_DE_ENTREGA.md:23 ↔ docs/process/PLAN_GUIDE.md:<n> — "Roteamento:" (Jaccard 1.00)` |

- [ ] Antes de M1: `sha256sum docs/process/PLAN_GUIDE.md` anotado; depois de reverter, o mesmo hash, e `node scripts/lint-regra-uma-sede.js` → OK de novo. A saída da mutação vai colada na tabela de findings.

**Após concluir:** documentar findings.

---

## ETAPA 9 — Sincronização de registries de dívida e arquivamento do PROMPT (Complexidade: Trivial)

**Arquivos:** `docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md`, este PROMPT; `docs/debt/*` só se a execução abrir dívida.

> Git nunca é etapa: o PROMPT termina aqui, com registries sincronizados e checklist verde.

### 9.1 Inventário de `PENDENTE-CONSUMIDOR`

- [ ] `grep -rn "PENDENTE-CONSUMIDOR" db/ srv/ app/ mta.yaml` → mesmo resultado da linha de base; esta entrega não cria código.

### 9.2 Dívidas

- [ ] Esta entrega não resolve dívida registrada. Dívida nova aberta durante a execução entra em `docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md` e `docs/debt/DIVIDAS_PENDENTES.md` no mesmo ato.
- [ ] `docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md`: marco de execução em seção dedicada a este PROMPT, com 1 a 2 linhas e as contagens da ETAPA 8.

### 9.3 Arquivamento

- [ ] `mv docs/work/PROMPT_TPL_ACORDO_DE_ENTREGA.md docs/work/done/`
- [ ] No PROMPT movido, os links relativos fora de blocos de código ganham um nível: `](PLAN_PF_CAMADA_DE_TRABALHO.md)` vira `](../PLAN_PF_CAMADA_DE_TRABALHO.md)`, e `](../architecture/` e `](../process/` viram `](../../architecture/` e `](../../process/`.
- [ ] O PLAN de coordenação **fica** em `docs/work/`: as frentes #2, #3 e #4 ainda o seguem. O fecho dele é de quem coordena, depois da última frente.
- [ ] `grep -rln "work/PROMPT_TPL_ACORDO_DE_ENTREGA" docs/ | grep -v "/done/"` → corrigir cada link para `done/`; `node scripts/gen-index.js` e `npm run lint:docs` → exit 0

### Validação da Etapa 9

- [ ] `ls docs/work/PROMPT_TPL_ACORDO_DE_ENTREGA.md` → inexistente; `ls docs/work/done/PROMPT_TPL_ACORDO_DE_ENTREGA.md` → existe
- [ ] `ls docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → existe
- [ ] `npm run lint:docs` → exit 0

**Runtime:** n/a (only static) — sincronização e arquivamento.

---

## Resumo de Etapas

| Etapa | Descrição | Complexidade | Arquivos |
|---|---|---|---|
| 0 | Re-validação de premissas (bloqueador) | Baixa | somente leitura |
| 1 | Acordo de entrega | Baixa | `docs/process/ACORDO_DE_ENTREGA.md` |
| 2 | Template de coordenação e campos novos do PLAN | Baixa | `templates/TEMPLATE_PLAN_COORDENACAO.md`, `templates/TEMPLATE_PLAN.md` |
| 3 | Guias apontam o acordo | Baixa | `PROMPT_GUIDE.md`, `PLAN_GUIDE.md` |
| 4 | Skills alinhadas | Baixa | `new-plan`, `new-prompt` |
| 5 | Adoção e atualização de cópias | Baixa | `README.md`, `CHANGELOG.md` |
| 6 | ADRs: 0004 aceita, 0006 rejeitada | Baixa | ADRs, README de ADRs, link do PLAN |
| 7 | Versão 1.9.0 e índice | Trivial | `TEMPLATE_VERSION`, `CHANGELOG.md`, `INDEX.md` |
| 8 | Validação consolidada com mutação | Baixa | somente execução |
| 9 | Registries e arquivamento do PROMPT | Trivial | `DIVIDA_TECNICA_RESOLVIDA.md`, este PROMPT |

**Ordem:** 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9. As ETAPAs 4, 5 e 6 são independentes entre si.

## FINDINGS E DÍVIDA TÉCNICA

### Findings

| # | Etapa | Severidade | Descrição | Impacto | Correção |
|---|---|---|---|---|---|
| F1 | 6 | Baixa | A validação da ETAPA 6 pede `lint-doc-links` OK, mas o `docs/INDEX.md` gerado ainda listava a ADR-0006 no caminho antigo; a regeneração estava só na ETAPA 7.3. Saída: `docs/INDEX.md:32 — architecture/adr/ADR-0006-apps-ui5-no-repositorio-do-produto.md (alvo inexistente)`. | A ETAPA 6 não fecha verde na ordem escrita. | `node scripts/gen-index.js` rodado ao fim da ETAPA 6; depois `[lint:doc-links] OK — 640 link(s)` e `[lint:adr-archived] OK`. A ETAPA 7.3 regenerou de novo. Etapa que move arquivo regenera o índice na mesma etapa. |
| F2 | 6 | Baixa | O README de ADRs §4 passa a dizer que `Rejeitada` vive em `adr/archived/`, mas o `[lint:adr-archived]` só reconhece `Substituída por` no Status. ADR rejeitada esquecida no diretório ativo passa no lint. | Leitor do diretório ativo toma a decisão rejeitada por proposta em aberto. | Não corrigido nesta entrega: guarda nova exige teste discriminador, fora do escopo de documentação. Vira DT-TPL-ADR-REJEITADA-SEM-GUARDA. |
| F3 | 6 | Baixa | A tabela **Arquivadas** do README de ADRs falava só de decisões substituídas, e a coluna se chamava `Substituída por`; a linha da 0006 entrou como rejeitada. | Texto do índice contradiz a linha nova. | Três frases ajustadas no mesmo arquivo: "As substituídas e as rejeitadas ficam logo abaixo", "Decisões que deixaram de vigorar ou que, rejeitadas, nunca vigoraram" e coluna `Substituída por, ou rejeitada`. `grep -c "Rejeitada"` continua 2. |
| F4 | 8 | Info | Mutação M1 executada por script com hash antes e depois. Saída: `[lint:regra-uma-sede] FAIL — 1 regra(s) reenunciada(s)` com `docs/process/ACORDO_DE_ENTREGA.md:23 ↔ docs/process/PLAN_GUIDE.md:473 — "Roteamento:" (Jaccard 1.00)`, exit 1. sha256 do PLAN_GUIDE antes e depois `1ae90e9c5617d975ae12048687ab0d93831f23c5f275994e897b46ab6271daee`; lint revertido `OK — 625 regra(s) em 22 documento(s)`. | A sede do acordo é guardada contra cópia literal. | Nenhuma. |
| R1 | revisão | Alta | Revisão consolidada de 2026-10-01, com 40 agentes de leitura: o template passou a guardar o próprio trabalho (o PLAN de coordenação, os anexos e este PROMPT) e a própria dívida, mas o README e o DT_GUIDE §2 diziam a quem instancia que `docs/work/` e `docs/debt/` nascem vazios. A adoção pelo shell teve de esvaziar as cópias à mão. | Projeto novo herdaria histórico e dívida do template. | README, "O que revisar após instanciar": o projeto não herda o trabalho do template, os registros ficam só com cabeçalho e regras, e o `docs/process/ORIGEM.md` é criado. "Adotar": os registros entram vazios. DT_GUIDE §2: os registros nascem vazios em cada projeto e, no template, guardam o histórico dele. Na verificação das correções: o DT_GUIDE cita o README por `tpl:README.md`, porque é guia copiado, e a receita de instanciação termina com `npm run gen:index` e `npm run lint:docs`. |
| R2 | revisão | Alta | O PLAN_GUIDE §4 ainda dizia que um PLAN pode cobrir backend e frontend juntos, e com o shell separado isso é um PLAN com execução em dois repositórios. | Contradição com o acordo §1 publicado nesta entrega. | Frase nova: só no mesmo repositório; com o shell separado, são frentes coordenadas pelo acordo §1 e §4, cada uma no seu repositório, sem dizer se recebe PLAN ou só PROMPT, que é do acordo §4. Levada também ao shell e ao CTX. O §9 ganhou o item da seção 11. |
| R3 | revisão | Média | A frente que recebe só o PROMPT, do acordo §4, não tinha caminho no resto do fluxo: a `run-prompt` mandava perguntar ao operador sem o PLAN par, e o TEMPLATE_PROMPT, o PROMPT_GUIDE §7.2 e o `docs/work/README.md` exigiam mover o par. | A próxima frente coordenada pararia ou improvisaria. | Variante "só o PROMPT", com referência ao acordo §4, no PLAN_GUIDE §1 e §7, PROMPT_GUIDE §7.2, TEMPLATE_PROMPT, `docs/work/README.md` e nas skills `new-prompt` e `run-prompt`. A nota de fecho, nessa variante, é de quem coordena; a frente deixa o que a execução revelou nos findings do PROMPT. |
| R4 | revisão | Baixa | O estado `Rejeitada` prometia preservar o motivo, mas não dizia onde, nem onde a ADR rejeitada pode ser citada; o `AGENTS.md` do template não apontava o acordo. | Leitor sem caminho para o motivo; projeto novo sem ponteiro ao acordo. | README de ADRs §4: a rejeitada vai a `archived/` sem sucessor nem relink e só é citada pela ADR ou PLAN que a rejeitou; a linha da 0006 aponta o motivo na ADR-0004. `AGENTS.md`: uma linha que aponta o acordo. Entradas na 1.9.0 do CHANGELOG. |
| R5 | revisão | Info | O PLAN de coordenação e os anexos ficam no template até o fecho, como o PLAN decidiu; a revisão apontou que o acordo põe a coordenação no repositório de planejamento e que o template pode ir a terceiro. | Decisão do operador no fecho do PLAN. | Nenhuma no template. A instanciação já não leva `docs/work/` (R1). |

### Dívida Técnica

| # | Etapa | Descrição | Prioridade | Justificativa |
|---|---|---|---|---|
| DT-TPL-ADR-REJEITADA-SEM-GUARDA | 6 | Estender o `[lint:adr-archived]` para reprovar ADR com Status `Rejeitada` no diretório ativo, com teste discriminador. | Baixa | A regra está escrita no README de ADRs §4 e só a irmã `Substituída por` tem guarda; o dano de esquecer é leitura errada, não quebra. |
