# TEMPLATE — PROMPT (Formato B)

Esqueleto copiável de PROMPT Formato B: 7 Diretivas fixas, ETAPA 0 bloqueadora, validação Estática+Runtime e etapa final de sincronização de registries.

> **Quando usar o Formato A em vez deste template:** criação do zero com escopo coeso (1 app, 1 serviço, 1 módulo), sem arquivos pré-existentes e sem dependência externa não validada — nesse caso siga o esqueleto de texto corrido do [../PROMPT_GUIDE.md](../PROMPT_GUIDE.md) §4 (frase de abertura imperativa → referências → arquivos → IMPORTANTE → itens numerados → VERIFICAÇÃO FINAL → RELATÓRIO FINAL). Use **este** template quando: os arquivos já existem (correção/adequação/verificação), OU a entrega cria 2+ componentes / toca 3+ camadas, OU há premissa externa a confirmar antes de codar. Nunca misture os dois formatos no mesmo arquivo.
>
> **Como usar:** copie tudo a partir da linha horizontal abaixo para `docs/work/PROMPT_<NOME>.md`, substitua os `<placeholders>`, apague as instruções em citação (`> ...`) e as etapas não aplicáveis, renumerando.

---

# PROMPT — <Título da entrega>

**Ref:** `PLAN_<NOME>.md` (linkar após substituir o placeholder — o par vive na mesma pasta; na frente que recebe só o PROMPT, o PLAN de coordenação por `<id>:caminho` com a versão, como manda o acordo de entrega §4; fonte da verdade das decisões — este PROMPT executa, não re-decide); <implementação de referência `arquivo:linha`>; <docs de API/arquitetura relevantes>.
**Pré-requisito:** <PROMPTs anteriores integrados na main (verificar na ETAPA 0), ou "Nenhum">.
**Resultado:** <estado final esperado em 1-3 frases verificáveis — comportamento observável, valores concretos, não atividade>.

> Se a entrega altera persistência transacional, workers, máquina de estados, isolamento de tenant ou contrato entre serviços, registre aqui a categoria de criticidade e mantenha a seção `ATALHO DE VALIDAÇÃO PROFUNDA` ao final; para entrega simples ou frontend puro, remova aquela seção; caso MEIO-TERMO, confirme com o operador (critérios e anti-padrões: [../PROMPT_GUIDE.md](../PROMPT_GUIDE.md) §5.5).

## Diretivas de Implementação

1. **Consistência de padrão** — Replicar funções/padrões existentes; a referência estrutural é <`arquivo:linha`>.
2. **Zero breaking changes** — Env vars, APIs e comportamento atual preservados como fallback; <kill-switch, se houver>.
3. **Leitura antes de escrita** — Ler o código existente antes de alterar. Verificar, não assumir. As linhas citadas foram medidas em <AAAA-MM-DD>; o arquivo evolui.
4. **Validação de premissas externas** — Toda entidade CDS, tabela de banco, módulo `require()`ado, env var ou recurso externo citado tem a existência verificada na ETAPA 0 (`grep`/`ls`/`cat`) **antes** da primeira linha de código.
5. **Findings** — Registrar divergências e dívidas ao final de cada etapa na tabela `FINDINGS E DÍVIDA TÉCNICA`.
6. **Premissas de framework** — API de framework (CAP/OData/UI5) prescrita fora do padrão já provado no repo exige smoke descartável ou link de evidência antes de entrar em caminho de produção.
7. **Contrato de retorno de lib externa** — <colar aqui o trecho (≤5 linhas) do source da lib cujo retorno controla branch/return no código desta entrega, com `node_modules/<lib>/<arquivo>:linhas`; ex.: adapter de banco que retorna `{ changes }` e não `{ rowCount }`>. Se nenhuma lib externa controla fluxo, escrever "Nenhum contrato de lib externa controla fluxo nesta entrega".

> Adicionar diretivas específicas do escopo (8, 9, ...) somente para restrições não-óbvias que, violadas, quebram silenciosamente.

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

<Por quê, estado atual, o que já existe vs o que falta. Suficiente para execução autônoma, sem repetir as justificativas do PLAN.>

---

## ETAPA 0 — Re-validação de premissas (Complexidade: Baixa — bloqueador)

**Arquivos:** somente leitura.

PLAN e PROMPT redigidos em <AAAA-MM-DD>. Se a execução ocorrer >7 dias depois, re-validar **todos** os greps abaixo e abortar/atualizar em divergência.

### 0.1 Pré-requisitos integrados na main (obrigatório quando há entrega anterior como base)

```bash
# 1. Existe em working tree?
grep -n "<token do pré-requisito>" <arquivo>
# 2. Último commit que tocou o arquivo
git log --oneline -1 -- <arquivo>
# 3. Working tree diverge de HEAD?
git diff HEAD -- <arquivo> | grep -q . && echo "WORKING TREE DIVERGE DE HEAD"
# 4. O trecho específico está commitado?
git blame -L<ini>,<fim> <arquivo>   # "00000000 (Not Committed Yet)" => NÃO integrado
```

- Se (1) não casa: **ABORTAR** — a premissa do PLAN caiu.
- Se (3) diverge OU (4) mostra `00000000`: pré-requisito ausente na main — <abortar OU prosseguir com warning + registrar dívida `DT-GIT-PREREQ-<NOME>` (Alta) na tabela de findings>.

### 0.2 Ancoragem no alvo — cada recurso citado pelo PROMPT

- [ ] `ls <arquivo-alvo>` — existe.
- [ ] `grep -n "<função/entidade/constante existente>" <arquivo>` → `<linha esperada>`.
- [ ] `grep -c "<símbolo NOVO desta entrega>" <arquivo>` → **0** (confirma que é novo).
- [ ] `grep -n "<env var / parâmetro>" <registro de parâmetros>` → <resultado esperado>.
- [ ] <Premissa ausente? Listar opções com prós/contras, escrever a decisão AQUI (não no código); etapas seguintes referenciam a decisão. Recurso não verificável hoje → etapa correspondente vira "DEFERIDA até <evento>".>

**Runtime:** n/a (only static) — etapa de leitura/verificação; nenhum caminho de produção é exercitado.

---

## ETAPA 1 — <Título> (Complexidade: Baixa/Média/Alta)

**Arquivos:** `<caminho/do/arquivo>`

<Objetivo em 1 frase.>

> Entrega de capacidade de IA (PROMPT_GUIDE §5.6): capacidade **nova** tem, como primeiro item da primeira ETAPA que cria código dela, o cabeçalho da ficha de `Desenho` para `Construção`; capacidade **no ar** não muda de estado nem de seções 4 e 5 até a ETAPA de avaliação. Prompt novo nasce na ETAPA de código que o consome: arquivo `srv/ai/prompts/<id-do-prompt>.v<N+1>.md`, call site apontando para ele e `npm run gen:ai`, na mesma ETAPA — com `grep -c "<id-do-prompt>.v<N+1>.md" srv/ai/prompts/prompts.lock.json` → 1 na validação estática dela.

### 1.1 <Passo específico>

<Instrução imperativa. Snippet completo para função nova; antes/depois para alteração:>

```js
// ANTES
<trecho atual>
// DEPOIS
<trecho novo>
```

### 1.2 <Próximo passo>

<...>

### Validação da Etapa 1

**Estática** (sintaxe + tipos + paridade textual — não prova comportamento):

- [ ] `grep -n "<token>" <arquivo>` → <resultado exato: contagem/linha>
- [ ] `node --check <arquivo>` / `npx tsc --noEmit` / `cds compile srv/` sem erros

**Runtime** (pelo menos 1 ETAPA do PROMPT deve declarar; os dois blocos, sempre — PROMPT_GUIDE §5.4):

*Prova de máquina — o agente executa, em ciclo, e cola o output:*
- [ ] `<build>` → exit 0; `<check pós-build>` → OK
- [ ] `<deploy>` → `<linha final esperada>`
- [ ] `<sonda em navegador ou sessão autenticada>` → `<output concreto, nunca "sem erros">`

*Juízo do operador — só o que é gosto; cada item diz onde olhar, o que tem de aparecer e o que era antes:*
- [ ] `<tela>`: `<o que aparece>` (antes: `<o que era>`)

> Sem item de juízo? Apague o segundo bloco. Sem item de máquina? A ETAPA está errada: entrega de UX ainda tem controle que existe e clique que dispara.
> Ambiente genuinamente indisponível → `DT-VALIDATION-RUNTIME-PENDING-<SUFIXO>-<NN>` com comando exato, output esperado e bloqueador. Bloqueio de plataforma é parada, não pendência.
> Etapa sem efeito observável (docs, rename, arquivamento): `**Runtime:** n/a (only static) — <1 frase>`.

**Após concluir:** documentar findings.

---

## ETAPA 2 — <Testes: bateria discriminadora> (Complexidade: Média)

**Arquivos:** `<test/...>` (novo ou existente)

> Toda guarda introduzida exige teste que **falha quando a guarda é removida**. Para guardas críticas, incluir prova por mutação:

| # | Mutação (reverter após cada) | Caso que TEM de falhar |
|---|---|---|
| M1 | <remover predicado / comentar call site / trocar literal> | `<ID do caso>` |

### Validação da Etapa 2

**Estática:**

- [ ] `grep -c "<prefixo-dos-casos>" <arquivo de teste>` → <N casos>

**Runtime:**

- [ ] Comando: `<runner> <arquivo de teste>` → `<N> passed, 0 failed`, exit 0
- [ ] Cada mutação Mx produz exit 1 apontando o caso esperado; arquivo restaurado byte a byte após cada revert (conferir por hash — `git diff` não serve se a entrega ainda não foi commitada)

---

## ETAPA 3 — <Registro de parâmetros / documentação afetada> (Complexidade: Baixa)

**Arquivos:** `<registro de parâmetros>`, `<docs afetados>`

> Obrigatória quando a entrega introduz/modifica/remove env var ou parâmetro. Doc de API/collection de endpoint **introduzido por este PROMPT** também entra aqui (mesma janela, não é dívida diferida).

### Validação da Etapa 3

**Estática:**

- [ ] `grep -n "<PARAM>" <registro>` → linhas presentes
- [ ] <Teste de completude do registro, se o repo tiver> → exit 0

**Runtime:** n/a (only static) — documentação/registro; nenhum caminho de código.

---

## ETAPA 4 — Avaliação e snapshot da capacidade de IA (Complexidade: Média)

**Arquivos:** `test/evals/casos/<id>.jsonl`, `test/evals/test-eval-<id>.js`, `test/evals/test-eval-<id>-modelo.js`, `docs/ai/FICHA_<ID>.md`, `docs/ai/INVENTARIO.md` (e `srv/ai/prompts/prompts.lock.json` só em leitura — os prompts nascem nas ETAPAs de código)

> Obrigatória quando a entrega cria ou altera prompt, modelo, parâmetro, operação, contexto ou conhecimento de uma capacidade de IA ([../PROMPT_GUIDE.md](../PROMPT_GUIDE.md) §5.6); senão, apague a etapa inteira e renumere.
> `<ID>` é o da ficha; `<id>` é o mesmo ID em minúsculas, com hífen no lugar do sublinhado; `<id-do-prompt>` é o do arquivo de prompt.

### 4.1 Suítes, casos e graders

<Capacidade nova: criar as duas suítes e o arquivo de casos a partir dos esqueletos (skill `/new-ai-capability`, parte B), declarando o ID e a classe da ficha. Capacidade existente: acrescentar os casos novos. Os casos são os do PLAN, com os mesmos IDs; grader próprio, se houver, na suíte. Os pisos saem da classe — a suíte não os declara, salvo exceção autorizada por premissa do PLAN.>

### 4.2 Trava, ficha e inventário

- Trava conferida: os prompts criados nas ETAPAs de código já estão em `prompts.lock.json` (cada ETAPA rodou `npm run gen:ai`); nenhum publicado mudou. Prompt fora da trava aqui é ETAPA de código incompleta — rodar `npm run gen:ai` lá e olhar o diff.
- Ficha, **depois** de a avaliação com modelo real fechar e as transcrições serem lidas: <seções 2, 4 e 5 atualizadas na mesma mudança que a linha nova `S<n>` do histórico; estado `<Sombra | Canário | Ativa>`>. Capacidade no ar fica em `<estado atual>` até aí; capacidade nova fica em `Construção`.
- `npm run gen:ai` — regenera o inventário com a ficha atualizada.

### Validação da Etapa 4

**Estática:**

- [ ] `npm run lint:ai` → exit 0
- [ ] `grep -c '"<id-do-prompt>.v<N+1>.md"' srv/ai/prompts/prompts.lock.json` → 1 (cada prompt que as ETAPAs de código criaram)
- [ ] `grep -c '"id":' test/evals/casos/<id>.jsonl` → <total de casos>
- [ ] `grep -c "TROQUE" test/evals/test-eval-<id>.js test/evals/test-eval-<id>-modelo.js test/evals/casos/<id>.jsonl` → 0 em cada arquivo

**Runtime** (os dois blocos — PROMPT_GUIDE §5.4 e §5.6):

*Prova de máquina — o agente executa e cola o output:*
- [ ] `node test/evals/test-eval-<id>.js` → `Resultado: <N> passed, 0 failed`, exit 0 (dublê; Porta 2)
- [ ] `AI_EVAL=1 node test/evals/test-eval-<id>-modelo.js` → `Taxa: <k>/<N> (<P>%) — limiar <L>%`, exit 0 — cada caso com as amostras da classe, parando na primeira que falha (modelo real; Porta 3)
- [ ] Com a Porta 3 inteira atravessada (a linha acima **e** o bloco de juízo abaixo): `Linha para a ficha` impressa pela suíte copiada, sem alteração, para o campo `Última avaliação`; linha nova `S<n>` no histórico de snapshots, citando os prompts e o modelo, na mesma mudança que as seções 4 e 5 e o estado; `npm run gen:ai`; `npm run lint:ai` → exit 0 no estado novo

*Juízo do operador — transcrições, lidas por quem não construiu:*
- [ ] <n> transcrições dos casos <IDs>, em `<onde estão>`: `<o que tem de aparecer em cada uma>` (antes: `<o que era>`)

> Qualquer item da Porta 3 pendente — sem credencial de modelo, teto do ambiente estourado, transcrições por ler — segura a ficha no estado em que estava e deixa o snapshot fora do histórico; a prova de máquina indisponível vira `DT-VALIDATION-RUNTIME-PENDING-<SUFIXO>-<NN>` com o comando acima, o output esperado e o bloqueador.
> Defeito achado na leitura vira caso novo (que falha) antes de virar correção.

**Após concluir:** documentar findings.

---

## ETAPA N — Validação consolidada (Complexidade: Baixa)

**Arquivos:** somente execução.

Registrar o baseline do HEAD **antes** de atribuir qualquer falha a esta entrega — só contam regressões introduzidas aqui.

**Runtime (obrigatória):**

- [ ] `<suíte 1>` → `<N> passed, 0 failed`, exit 0
- [ ] `<suíte completa do repo>` → sem regressão vs baseline; anotar contagens na tabela de findings
- [ ] Comando impossível no ambiente do executor → `DT-VALIDATION-RUNTIME-PENDING-<SUFIXO>-<NN>` (comando + output esperado + bloqueador de arquivamento) (bloqueio de plataforma é parada, não pendência)

---

## ETAPA N+1 — Sincronização de registries de dívida e arquivamento do par (Complexidade: Trivial)

**Arquivos:** `docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md`, `docs/debt/DIVIDAS_PENDENTES.md`, `docs/debt/DIVIDAS_REPRESADAS.md` (se houver DT represada), `docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md`, este PROMPT + PLAN associado.

> Última etapa, sempre. **Operações git (commit/branch/push/PR/merge) NUNCA são etapa** — são exclusivas do operador humano; o PROMPT termina aqui, com registries sincronizados e checklist verde.

### N+1.0 Inventário de `PENDENTE-CONSUMIDOR` — nada é herdado (invariante 8)

- [ ] `grep -rn "PENDENTE-CONSUMIDOR" db/ srv/ app/ mta.yaml` → cada hit listado aqui com a frente dona.
- [ ] Marcador cuja frente é **esta** entrega, ou cujo par já está em `docs/work/done/`: **consumido** (descomentado na etapa que trouxe o call site, com `arquivo:linha` dos dois lados) ou **removido** — nunca fica para a próxima.
- [ ] Símbolo novo desta entrega sem consumidor (export, coluna com escritor e sem leitor, handler, chave i18n): comentado com `PENDENTE-CONSUMIDOR(<frente>)` + 1 linha de serventia, ou apagado. Guarda executável do projeto, se houver, com `--diff HEAD` → sem saída.

### N+1.1 Dívidas resolvidas/descartadas por este PROMPT

- [ ] `docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md`: nova seção **dedicada a este PROMPT** (nunca misturar dívidas de PROMPTs distintos) com status final (`Resolvida`/`Descartada por decisão`), data, origem com link relativo, resolução técnica em 2-3 linhas; + marco de execução com contagens de teste.
- [ ] `docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md`: **REMOVER** a linha/seção da dívida fechada (o histórico vive só na RESOLVIDA); atualizar contagens e índice.
- [ ] `docs/debt/DIVIDAS_PENDENTES.md`: **REMOVER** a linha da dívida fechada; se a DT estava represada, remover também a entrada da `docs/debt/DIVIDAS_REPRESADAS.md` e o marcador `[⏸️ represada]` da CONSOLIDADA.

### N+1.2 Dívidas novas residuais criadas por este PROMPT

- [ ] Adicionar em `docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md`, em seção dedicada, com: PROMPT de origem, arquivo afetado, gatilho para reabrir, prioridade.
- [ ] Adicionar a linha correspondente em `docs/debt/DIVIDAS_PENDENTES.md`, na faixa de severidade correta — DT nasce nos dois registries no mesmo ato.

### N+1.3 Arquivamento do par (somente com as 3 portas do DoD atravessadas — checklist verde, suíte verde, runtime executado sem `DT-VALIDATION-RUNTIME-PENDING` ativa — e registries sincronizados)

- [ ] Mover PROMPT **e** PLAN de `docs/work/` para `docs/work/done/`:

  ```bash
  mv docs/work/PROMPT_<NOME>.md docs/work/done/
  mv docs/work/PLAN_<NOME>.md   docs/work/done/
  ```

  > **PLAN compartilhado:** se o PLAN-pai cobre N PROMPTs irmãos e algum ainda não concluiu, MANTER o PLAN em `docs/work/` até o último irmão concluir.
  >
  > Frente que recebe só o PROMPT: não há PLAN par neste repositório; move-se só o PROMPT, e o PLAN de coordenação fica com quem coordena (acordo de entrega §4).
- [ ] Atualizar links cruzados: `grep -rln "work/PROMPT_<NOME>\|work/PLAN_<NOME>" docs/ srv/ test/ | grep -v "/done/"` — para cada hit, trocar o caminho antigo por `docs/work/done/<arquivo>.md`.
- [ ] DoD parcial (fase adiada, validação operacional pendente, dívida crítica bloqueando)? **NÃO mover** — nota no cabeçalho: `**Status (AAAA-MM-DD):** parcial — <o que falta>. Move para done/ após <gatilho>.`

### Validação da Etapa N+1

- [ ] `grep -rn "PENDENTE-CONSUMIDOR(<esta frente>)" db/ srv/ app/` → **0** (consumido ou removido); os marcadores de outras frentes estão listados em N+1.0 com dono
- [ ] `grep -r "DT-<ID>" docs/debt/` → **0** ocorrências para cada dívida fechada (removida de CONSOLIDADA, PENDENTES e REPRESADAS — não tachada)
- [ ] `grep -c "DT-<ID>" docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md` → ≥1 (seção dedicada + marco)
- [ ] Para cada DT nova: `grep -c "DT-<ID>" docs/debt/DIVIDAS_PENDENTES.md` → 1 **e** `grep -c "DT-<ID>" docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md` → ≥1
- [ ] `ls docs/work/PROMPT_<NOME>.md` → não existe; `ls docs/work/done/PROMPT_<NOME>.md docs/work/done/PLAN_<NOME>.md` → presentes (só o PROMPT, na frente que recebe só o PROMPT)
- [ ] `grep -rln "work/PROMPT_<NOME>" docs/ | grep -v "/done/"` → 0 links quebrados

**Runtime:** n/a (only static) — sincronização de registries e arquivamento; nenhum caminho de código.

---

## Resumo de Etapas

| Etapa | Descrição | Complexidade | Arquivos |
|---|---|---|---|
| 0 | Re-validação de premissas (bloqueador) | Baixa | somente leitura |
| 1 | <descrição> | <...> | <...> |
| 2 | <bateria discriminadora + mutações> | <...> | <...> |
| 3 | <registro de parâmetros/docs> | Baixa | <...> |
| 4 | <avaliação e snapshot da capacidade de IA — apagar se não se aplica> | Média | suítes de avaliação e casos, ficha, inventário |
| N | Validação consolidada | Baixa | somente execução |
| N+1 | Sync de registries de dívida + arquivamento do par | Trivial | registries + este par |

**Ordem:** 0 → 1 → 2 → ... → N → N+1 <(anotar quais etapas são independentes entre si)>.

## FINDINGS E DÍVIDA TÉCNICA

### Findings

| # | Etapa | Severidade | Descrição | Impacto | Correção |
|---|---|---|---|---|---|
| F1 | <n> | <Info/Baixa/Média/Alta> | <divergência encontrada na execução> | <consequência> | <o que foi feito / dívida aberta> |

### Dívida Técnica

| # | Etapa | Descrição | Prioridade | Justificativa |
|---|---|---|---|---|
| DT-<ID> | <n> | <descrição + gatilho para reabrir> | <Alta/Média/Baixa> | <por que ficou para depois> |

---

## ATALHO DE VALIDAÇÃO PROFUNDA

> Manter somente em entrega CRÍTICA (persistência transacional, workers, máquina de estados, isolamento de tenant, contrato entre serviços). NÃO executar durante a entrega original — consumir apenas se o smoke pós-deploy identificar comportamento inesperado não explicado pelas dívidas declaradas.

**Categoria:** <CRÍTICO | MEIO-TERMO (confirmado com o usuário em <data>)>

### Resumo de mudanças (3-5 bullets, factual)

- <bullet — apenas o QUÊ, sem juízo de valor>

### Objetos-chave a validar

| Tipo | Identificador | Esperado em runtime | Como verificar |
|---|---|---|---|
| <Coluna DB / Função / View OData / Action> | <identificador com `arquivo:linha`> | <valor/condição concreta> | <SELECT/GET/grep exato, copy-paste-runnable> |

### Libs externas cujo contrato controla flow

| Lib | Chamada usada | Shape de retorno **verificado** | Source de verdade |
|---|---|---|---|
| <lib> | <chamada(args)> | `{ <campo>: <tipo> }` | `node_modules/<lib>/<arquivo>:linhas` |

### Sintomas esperados se quebrar (predictive)

| Sintoma observável | Provável elo quebrado |
|---|---|
| <sintoma concreto> | <arquivo:linha ou função> |

### Comandos de smoke profundo

```bash
# 1) <descrição>
<comando exato copiável>
```

### Cobertura runtime conhecida

- **Suíte default:** <quais cenários cobrem os objetos-chave — citar nomes>
- **Opt-in / E2E:** <listar com env var necessária; sinalizar gap se nenhum cobre>
- **Smoke manual obrigatório:** <cenários só validáveis contra ambiente real>
