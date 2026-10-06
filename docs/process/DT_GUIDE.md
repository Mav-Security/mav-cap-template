# DT_GUIDE — Ciclo de vida da dívida técnica

Guia normativo de como registrar, priorizar, represar e fechar dívida técnica (DT): estados, transições, formatos de entrada e a regra remover-não-tachar.

---

## 1. O que é DT (e o que não é)

Dívida técnica, neste projeto, é **todo trabalho conhecido e conscientemente deixado para depois, com registro**. Ela nasce durante a execução de um PROMPT ou de uma tarefa avulsa, em três situações:

- **Finding** — comportamento inesperado, inconsistência no código existente, premissa do PROMPT que não se sustenta na realidade do arquivo.
- **Decisão não especificada** — ambiguidade ou ausência de instrução para um caso encontrado; você decide o caminho mais conservador e registra a decisão.
- **Dívida deliberada** — solução simplificada de propósito (limite temporário, caso não tratado, TODO estrutural).

Quando uma dessas situações aparecer:

1. Implemente a solução **mais conservadora e segura** possível, para não bloquear o progresso.
2. Registre o item nos registries (ver §4.1 — nascimento).
3. Se o finding for **crítico** (risco de regressão ou dado incorreto), interrompa a etapa e informe antes de continuar.

**O que NÃO é DT:** bug ativo em produção não é DT — vira incidente/issue e é tratado imediatamente. Nos registries ficam: findings em monitoramento, DTs estruturais (refactor não-trivial), DTs dependentes de gatilho, DTs bloqueadas por decisão (produto, comercial, segurança), DTs de calibração/UX, DTs operacionais e DTs de documentação.

---

## 2. Os quatro registries

O ciclo de vida usa quatro arquivos, cada um com um papel único. Eles nascem vazios em cada projeto e são alimentados pelo processo; no template, registram a dívida e o histórico do próprio template, que o projeto não herda (`tpl:README.md`, "O que revisar após instanciar").

| Arquivo | Papel | Use quando |
|---|---|---|
| [`docs/debt/DIVIDAS_PENDENTES.md`](../debt/DIVIDAS_PENDENTES.md) | **View de trabalho.** Índice priorizado das DTs ativas, mais crítica no topo. | "O que eu pego agora?" — comece por aqui. |
| [`docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md`](../debt/DIVIDA_TECNICA_CONSOLIDADA.md) | **Registro canônico / fonte de verdade.** Descrição completa de cada DT: arquivos, contexto, decisões, histórico. | Você já escolheu uma DT e precisa do contexto inteiro. |
| [`docs/debt/DIVIDAS_REPRESADAS.md`](../debt/DIVIDAS_REPRESADAS.md) | **Trabalho adiado de propósito**, cada item com o **gatilho conferível** que o destrava. **Não é backlog.** | Você quer saber por que algo óbvio não foi feito. |
| [`docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md`](../work/done/DIVIDA_TECNICA_RESOLVIDA.md) | **Histórico append-only** de DTs fechadas, com a prova de cada fechamento. | Rastreabilidade: quando, como e com que prova algo fechou. |

Três invariantes de leitura:

- A **CONSOLIDADA é a única fonte de verdade** do que está aberto. PENDENTES é um índice; REPRESADAS é um recorte por gatilho — nenhum dos dois é uma segunda fonte.
- **Não existe DT resolvida em `docs/debt/`.** Histórico vive só na RESOLVIDA, dentro de [`docs/work/done/`](../work/README.md).
- A RESOLVIDA é **append-only**: não apagar entradas, nunca.

---

## 3. Estados, marcadores e IDs

### 3.1 Estados

| Estado | Marcador | Onde vive |
|---|---|---|
| **Acionável** | (sem marcador) | PENDENTES seção 1 + CONSOLIDADA |
| **Aguardando decisão** | `⛔` | PENDENTES seção 2 + CONSOLIDADA — o fix é conhecido; falta alguém **escolher** ou **autorizar** |
| **Represada** | `⏸️` na REPRESADAS; `[⏸️ represada]` na linha da CONSOLIDADA | REPRESADAS + CONSOLIDADA (continua **aberta** lá) |
| **Parcial** | `⚠️ PARCIAL` | PENDENTES + CONSOLIDADA, com a entrada **reescrita e reduzida ao resíduo real** |
| **Resolvida** | `✅` | **Só** na RESOLVIDA — removida de todos os outros arquivos |

Não confunda **aguardando decisão** com **represada**: a primeira destrava com uma conversa (decisão de pessoa); a segunda destrava com um evento do mundo (escala, carga, versão de terceiro, demanda de cliente). A distinção importa porque a ação correta é diferente — cobrar a decisão vs conferir o gatilho.

### 3.2 Severidades

`🔴 Alta` · `🟠 Média` · `🟢 Baixa` · `⚪ n/d` (sem prioridade definida — triagem pendente).

### 3.3 IDs

Formato: `DT-<DOMINIO>-<N>` ou `DT-<DOMINIO>-<SLUG>`, onde `<DOMINIO>` identifica o módulo/subsistema de origem e `<SLUG>` descreve o tema em CAIXA-ALTA-COM-HIFENS.

> **Exemplo fictício** (só ilustra o formato): `DT-API-3`, `DT-EXPORT-TIMEOUT-CONFIG`.

O ID é **imutável** e é a chave de rastreabilidade entre os quatro registries — todo movimento de uma DT é conferível por `grep` do ID.

---

## 4. Transições — o fluxo completo

| Evento | O que fazer |
|---|---|
| **DT nasce** | Entrada em **PENDENTES** (na prioridade certa) **e** em **CONSOLIDADA** (detalhe completo). |
| **DT fecha 100%** | Entrada nova na **RESOLVIDA** primeiro; depois **REMOVER** de PENDENTES **e** de CONSOLIDADA (ver §4.2 — a ordem importa). |
| **DT fecha em parte** | Permanece nos dois arquivos, **reescrita e reduzida ao resíduo real**, marcada `⚠️ PARCIAL`. |
| **DT bloqueada por evento externo** | Sai de PENDENTES, entra em **REPRESADAS** com gatilho conferível; ganha `[⏸️ represada]` na CONSOLIDADA. |
| **Gatilho dispara** | A linha volta de REPRESADAS para PENDENTES na faixa de severidade correta; o marcador sai da CONSOLIDADA. |
| **DT bloqueada por decisão** | Vai para a seção 2 de PENDENTES (`⛔`), registrando **o que precisa ser decidido e por quem**. |

### 4.1 Nascimento

Toda DT nasce em **dois lugares no mesmo ato**: uma linha na PENDENTES (view priorizada) e uma entrada detalhada na CONSOLIDADA (fonte de verdade), ambas com o mesmo ID. Registrar só num dos dois é o começo do drift entre view e registro.

Quando um PROMPT termina, a última etapa dele (ver [PROMPT_GUIDE](./PROMPT_GUIDE.md)) extrai a seção FINDINGS E DÍVIDA TÉCNICA e materializa cada resíduo aqui — confirmando antes, item a item, que ele **não** foi resolvido durante a própria execução.

### 4.2 Fechamento total — a ordem importa

1. **Criar a entrada na RESOLVIDA primeiro** — data, o que mudou, `arquivo:linha` da **guarda E do call site**, teste discriminador. A entrada precisa **bastar sozinha**: quem a lê não deve precisar dos registros que serão removidos.
2. **Só então remover** a entrada da CONSOLIDADA **e** a linha da PENDENTES.
3. Antes de remover, **confirme por `grep` do ID** que existe contrapartida na RESOLVIDA. Se não existir, crie-a antes — rastreabilidade vem antes de limpeza, mas o lugar da rastreabilidade é a RESOLVIDA.
4. Depois de remover, `grep` do ID em `docs/debt/` deve devolver **0 ocorrências**.

O fechamento exige o **DoD de três portas** (checklist verde + suíte verde + validação em runtime com output esperado observado). Sem a porta de runtime, a DT não fecha — ela vira `DT-VALIDATION-RUNTIME-PENDING-<SUFIXO>-<NN>` (ver §6.5).

### 4.3 Fechamento parcial

**Meia-vitória não vira vitória.** Se só parte da DT fechou:

- Registre na RESOLVIDA **o que fechou**, com a mesma prova exigida de um fechamento total.
- Reescreva a entrada na CONSOLIDADA e a linha na PENDENTES **reduzidas ao resíduo real**, marcadas `⚠️ PARCIAL` — o texto antigo não fica; o leitor seguinte lê só o que ainda está aberto.
- Se o resíduo tiver natureza diferente da DT original (outro módulo, outra severidade), prefira **fechar a DT e abrir uma nova** para o resíduo, com referência cruzada.

### 4.4 Represamento e retorno

Uma DT vai para a REPRESADAS quando executá-la **hoje seria prematuro ou impossível** — falta uma condição do mundo. O represamento exige um **gatilho conferível** (§5): quem conferir precisa conseguir responder "disparou ou não?" em minutos, sem interpretar.

Na CONSOLIDADA a DT **continua aberta**, com o marcador `[⏸️ represada]` na linha. Quando o gatilho disparar: remova a entrada da REPRESADAS, remova o marcador da CONSOLIDADA e recoloque a linha na PENDENTES, na faixa de severidade correta. Disparo de gatilho **não** fecha DT — só a devolve ao trabalho.

### 4.5 Aguardando decisão

A entrada permanece na PENDENTES (seção 2, `⛔`) dizendo **qual é a escolha em aberto e de quem ela é** (produto, arquitetura, custo, autorização de acesso). Ninguém começa o trabalho antes da decisão — trabalhar antes é risco de jogar fora. Quando a decisão sai, registre-a na entrada da CONSOLIDADA (quem decidiu, quando, o quê) e mova a linha para a seção acionável — ou feche a DT, se a decisão a tornar desnecessária.

---

## 5. Gatilhos conferíveis (represadas)

Um gatilho válido tem uma destas três formas:

| Forma | Exemplo de condição (fictício, só ilustra o formato) |
|---|---|
| **Query** | `SELECT count(*) FROM <tabela>` > 100.000.000 |
| **Número medível** | p95 do endpoint X > 500 ms, sustentado por 3 dias |
| **Evento datado** | terceiro publicar a versão 4.x da lib Y; decisão formal de GA |

Regras:

- **Honestidade dos limiares:** se o número veio da própria DT, marque a linha **VERIFICÁVEL**; se você derivou um número do texto ("quando o volume crescer"), marque **(limiar proposto)** — ele existe para tornar a conferência possível, não para virar contrato, e pode ser renegociado.
- **Cadência:** confira os gatilhos na virada de marcos (fim de ciclo longo, pré-deploy grande, decisão de release) — não semanalmente. Mantenha no topo da REPRESADAS um painel com as queries/comandos que destravam a maioria das entradas.
- **Gatilho que o próprio sistema produz sozinho** (um job que roda todo dia, uma janela que se acumula) precisa de **data de reconferência**, não de espera passiva — senão a condição satisfaz-se em silêncio e ninguém percebe.
- **Gatilho errado não expira: ele espera para sempre.** Se em duas conferências seguidas o gatilho se mostrar inconferível ou mal formulado, reescreva-o — ou reclassifique a DT.

---

## 6. Formatos de entrada

Todos os blocos abaixo são **exemplos fictícios**: ilustram o formato e não devem ser copiados como conteúdo real.

### 6.1 Entrada na CONSOLIDADA (registro canônico)

```markdown
## [Contexto/Origem] Título curto do finding

- **ID:** DT-<DOMINIO>-<N|SLUG>
- **Tipo:** Finding | Decisão não especificada | Dívida técnica
- **Severidade:** 🔴 Alta | 🟠 Média | 🟢 Baixa | ⚪ n/d
- **Arquivo afetado:** `caminho/do/arquivo.js` (linha aprox.)
- **Descrição:** O que foi encontrado ou decidido.
- **Decisão tomada:** O que foi implementado e por quê.
- **Impacto / Risco:** O que pode falhar ou precisar de revisão futura.
- **Gatilho (se houver):** condição conferível que muda a prioridade.
- **Data:** YYYY-MM-DD
```

> **Exemplo fictício:**
>
> ```markdown
> ## [PROMPT_API_EXPORT] Timeout do export fixado em 30 s
>
> - **ID:** DT-EXPORT-TIMEOUT-CONFIG
> - **Tipo:** Dívida técnica
> - **Severidade:** 🟢 Baixa
> - **Arquivo afetado:** `srv/lib/export.js` (linha ~40)
> - **Descrição:** O timeout do export está hardcoded em 30 s; volumes maiores vão estourar.
> - **Decisão tomada:** Mantido o valor fixo para não bloquear a entrega; suficiente para o volume atual.
> - **Impacto / Risco:** Export falha silenciosamente acima de ~50k linhas.
> - **Gatilho (se houver):** primeiro export real acima de 50k linhas.
> - **Data:** 2026-08-04
> ```

### 6.2 Linha na PENDENTES (view de trabalho)

```markdown
| DT | Sev | § | Área | Descrição |
|---|---|---|---|---|
| **DT-EXPORT-TIMEOUT-CONFIG** | 🟢 | §2 | export | Timeout hardcoded 30 s; falha acima de ~50k linhas. Fix: ler de env com default. |
```

A coluna `§` aponta para a seção da CONSOLIDADA onde vive o detalhe. A descrição na view é **curta** — contexto completo é papel da CONSOLIDADA.

### 6.3 Linha na REPRESADAS (recorte por gatilho)

```markdown
| DT | Sev | Área | § origem | Condição de disparo |
|---|---|---|---|---|
| **DT-EXPORT-TIMEOUT-CONFIG** | 🟢 | export | §2 | **VERIFICÁVEL** (número da própria DT): 1º export real com > 50.000 linhas |
```

### 6.4 Entrada na RESOLVIDA (histórico com prova)

```markdown
| DT | Título | Status | Resolução |
|---|---|---|---|
| **DT-EXPORT-TIMEOUT-CONFIG** | Timeout do export hardcoded | ✅ Resolvida 2026-08-04 | Timeout lido de `EXPORT_TIMEOUT_MS` com default 30000 e clamp 1s–10min. Guarda: `srv/lib/export.js:38`; call site: `srv/service.js:112`. Teste discriminador: `test/lib/test-export-timeout.js` (falha com a guarda removida). Runtime: export de 60k linhas concluído em DEV com timeout=120000. |
```

A entrada precisa responder sozinha: **o que mudou, onde (arquivo:linha da guarda E do call site), qual teste discrimina e qual foi a prova em runtime.**

### 6.5 DT de validação pendente (`DT-VALIDATION-RUNTIME-PENDING-<SUFIXO>-<NN>`)

Quando uma entrega passa nas duas primeiras portas do DoD e sobra, na terceira, **item de juízo do operador** ([PROMPT_GUIDE §5.4](PROMPT_GUIDE.md)) ou **ambiente genuinamente indisponível**, abre-se uma DT com este formato — e o par PLAN/PROMPT **não** vai para `done/` enquanto ela estiver aberta. **Build, deploy e sonda em navegador não geram esta DT:** são do agente, e bloqueio de plataforma é parada, não pendência. **Git nunca gera DT nenhuma:** é do operador e fica fora do DoD.

```markdown
- **ID:** DT-VALIDATION-RUNTIME-PENDING-<SUFIXO_DO_PROMPT>-<NN>   ← o sufixo do par (ex.: E3B), e o número local a ele
- **Itens de juízo:** cada um com onde olhar · o que tem de aparecer · o que era antes; item `aguarda degrau 4` só enquanto a transição do §5.4 valer
- **Comando exato:** <o comando que valida, pronto para colar>
- **Output esperado:** <o que deve aparecer, concreto>
- **Bloqueador:** <por que não pôde rodar agora>
```

**O `<NN>` obedece à regra de ID imutável do §6.1, e por isso NÃO se recicla.** Antes de escolher o número, meça o que já foi usado — nos quatro registries, incluindo a RESOLVIDA:

```bash
grep -rho "DT-VALIDATION-RUNTIME-PENDING-[A-Z0-9-]*" docs/debt docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md | sort -u
```

Pegue o **próximo acima do maior** dentro do sufixo do seu PROMPT. Um número reusado quebra o passo de conferência do fechamento (§8): o `grep` do ID devolve a entrada de fechamento de **outra** dívida, e quem seguir o checklist remove dos registries ativos uma DT que nunca foi fechada. Uma versão anterior deste modelo trazia `-01` literal, e no projeto de origem a série virou um contador reciclado — `-01`, `-03`, `-04`, `-05` e `-06` nomearam mais de uma dívida cada. Com o sufixo do PROMPT no ID a colisão deixa de ser possível por construção; o grep acima passa a acusar ID sem sufixo.

---

## 7. Regras de honestidade

Estas regras existem porque cada uma delas já custou retrabalho real no projeto de origem da metodologia. Elas valem para **abrir** e para **fechar** DT.

1. **Nunca declare fechado o que não está.** Um fix só conta com **guarda E call site** — `arquivo:linha` dos dois lados: o código que protege e o código que o invoca. Guarda sem call site é mecanismo inerte.
2. **Teste discriminador, e provado discriminador.** O teste que "prova" o fix precisa falhar quando a guarda é removida (prova por mutação). Um assert que passa com e sem o fix não prova nada.
3. **Suíte verde não prova ausência de regressão.** Defeitos assíncronos (hang, starvation, shutdown que não termina) atravessam suítes 100% verdes. Onda paralela de mudanças exige revisão adversarial depois.
4. **Re-medir no instante de registrar.** Entre a leitura e a escrita, outro trabalho pode ter mudado o fato — nunca herde número ou afirmação de briefing; cite `arquivo:linha` da evidência re-medida agora.
5. **Meia-vitória não vira vitória.** Fechamento parcial deixa resíduo reescrito e reduzido — inflar fechamento apaga dívida que ninguém mais vai encontrar.
6. **Provar o mecanismo não é provar o efeito.** Critério de aceite cobre o que o usuário faz com a entrega, não só o transporte interno — se a feature tem um call-to-action, o call-to-action faz parte do aceite.
7. **O custo de uma DT mal escrita é o tempo de quem a lê acreditando no texto.** Texto envelhecido, premissa não re-medida e gatilho inconferível são defeitos do registro, tão reais quanto os do código.

Conhecimento genérico descoberto ao trabalhar uma DT (armadilha de framework, contrato de lib) vai para [`docs/standards/pitfalls.md`](../standards/pitfalls.md) — o registro de DT rastreia trabalho, não conhecimento.

---

## 8. Checklist de fechamento de DT

Antes de dar uma DT por fechada, confira:

- [ ] DoD de três portas cumprido: checklist verde + suíte verde (`npm test`, ver [testing.md](../standards/testing.md)) + validação em runtime com output esperado **observado**.
- [ ] Entrada criada na RESOLVIDA **antes** de qualquer remoção, autossuficiente.
- [ ] `arquivo:linha` da guarda **e** do call site citados na entrada.
- [ ] Teste discriminador citado — e provado discriminador (falha com a guarda removida).
- [ ] Entrada removida da CONSOLIDADA e linha removida da PENDENTES (**removida, não tachada**).
- [ ] `grep` do ID em `docs/debt/` devolve 0 ocorrências; na RESOLVIDA, exatamente a entrada nova.
- [ ] Se o fechamento foi parcial: resíduo reescrito e reduzido, marcado `⚠️ PARCIAL` (nada de texto antigo).
- [ ] Se a DT estava represada: entrada removida também da REPRESADAS e marcador `[⏸️ represada]` removido da CONSOLIDADA.

---

## 9. Anti-padrões (não faça)

- **Tachar em vez de remover.** Texto riscado empilha ruído e obriga o leitor seguinte a reler dívida morta; o histórico já vive na RESOLVIDA. Regra única e definitiva: **remove-se**.
- **Fechar sem runtime.** "O código está certo" sem output observado é a origem clássica de fechamento falso — use `DT-VALIDATION-RUNTIME-PENDING`.
- **Tratar a REPRESADAS como backlog.** Ninguém "pega um item de lá" por iniciativa própria; a única ação correta é conferir gatilhos.
- **Registrar só na view (ou só no canônico).** Nascimento é sempre nos dois arquivos, mesmo ID.
- **Herdar medição de briefing.** Abrir ou fechar DT com número que outro agente mediu horas atrás, sem re-medir no HEAD.
- **Gatilho inconferível.** "Quando o volume crescer" não destrava nada — sem query, número ou evento datado, a DT está perdida, não represada.
- **Duplicar histórico.** Entrada tachada com ponteiro para a RESOLVIDA é o pior dos dois mundos: polui a lista e duplica o registro.
- **Esconder decisão dentro de DT.** Decisão arquitetural vira ADR ([`docs/architecture/adr/`](../architecture/adr/README.md)); a DT referencia o ADR, não o contém.

---

## 10. Checklist de qualidade deste guia

- [ ] Todo formato tem exemplo marcado como fictício.
- [ ] Toda transição de estado tem os passos na ordem correta (RESOLVIDA primeiro, remoção depois).
- [ ] Nenhuma regra depende de conhecimento externo a este documento para ser aplicada.
- [ ] Os links relativos resolvem na árvore do repositório.
- [ ] O documento pode ser lido isoladamente por uma IA.

---

## Fontes normativas

- [`docs/debt/README.md`](../debt/README.md) — porta de entrada dos registries de DT.
- [`docs/work/README.md`](../work/README.md) — nomenclatura do par PLAN/PROMPT e fluxo para `done/`.
- [`PLAN_GUIDE.md`](./PLAN_GUIDE.md) — como decisões e riscos entram no PLAN.
- [`PROMPT_GUIDE.md`](./PROMPT_GUIDE.md) — a etapa final de sincronização dos registries e o DoD de três portas.
- [`docs/standards/testing.md`](../standards/testing.md) — contrato de suítes (0 = PASS, 42 = SKIP, outro = FAIL).
- [`docs/standards/pitfalls.md`](../standards/pitfalls.md) — para onde vai o conhecimento descoberto na execução.
