# PROMPT — Fecho do primeiro incremento da camada de trabalho no template

**Ref:** `pf:docs/work/PLAN_PF_CONSOLIDACAO_CAMADA_DE_TRABALHO.md`, §3.1, que é o PLAN desta frente, sem SHA porque `pf` ainda não tem versionamento (D1 e P7 dele; acordo de entrega §4) — fonte da verdade das decisões; este PROMPT executa, não re-decide. `docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` — o PLAN que esta frente fecha e arquiva. `docs/process/PLAN_GUIDE.md` §7 — forma da nota de fecho. `docs/work/done/PROMPT_TPL_ACORDO_DE_ENTREGA.md` — precedente de forma: frente documental, com prova de máquina e arquivamento em que os links ganham um nível.
**Pré-requisito:** as frentes #1 a #4 do primeiro incremento executadas: os quatro PROMPTs em `docs/work/done/` dos seus repositórios, com a tabela de findings e as linhas de revisão R preenchidas. Conferido na ETAPA 0.1 pela presença e pelo conteúdo, nunca por git: nada desta camada está commitado (P7), e hash de arquivo não é commit.
**Resultado:** `docs/work/done/PLAN_PF_CAMADA_DE_TRABALHO.md` com Status `Executado`, a tabela Frentes com #1 a #4 em `executado (docs/work/done)` e #5 a #7 sob gatilho, os dez itens do checklist §7 marcados com o resultado de 2026-10-04 e a nota de fecho no topo; `docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` inexistente; os anexos em `docs/work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/`, com todo link resolvendo; o índice do portfólio, lido com `--stdout`, mostra `PLAN_PF_CAMADA_DE_TRABALHO` como `arquivado (docs/work/done)`; `npm run lint:docs` com exit 0 e `npm test` com `6 suíte(s): 5 pass, 0 fail, 1 skip`.

> **Categoria:** SIMPLES — documentação de processo, sem persistência, worker, máquina de estados ou contrato entre serviços. Sem `ATALHO DE VALIDAÇÃO PROFUNDA`.

## Diretivas de Implementação

1. **Consistência de padrão** — Replicar funções/padrões existentes; a referência estrutural é `docs/process/PLAN_GUIDE.md:391-404` (nota de fecho) e `docs/work/done/PROMPT_TPL_ACORDO_DE_ENTREGA.md:640-645` (arquivamento em que os links ganham um nível).
2. **Zero breaking changes** — Env vars, APIs e comportamento atual preservados como fallback; sem kill-switch, porque nada desta entrega roda. No PLAN fechado mudam só o Status, as colunas Estado e Versão aceita da tabela Frentes, a marcação e o resultado do checklist §7, a nota de fecho nova e o caminho dos links; nos anexos e no PROMPT arquivado da frente #1, só o caminho do link para o PLAN.
3. **Leitura antes de escrita** — Ler o código existente antes de alterar. Verificar, não assumir. As linhas citadas foram medidas em 2026-10-04; o arquivo evolui.
4. **Validação de premissas externas** — Toda entidade CDS, tabela de banco, módulo `require()`ado, env var ou recurso externo citado tem a existência verificada na ETAPA 0 (`grep`/`ls`/`cat`) **antes** da primeira linha de código.
5. **Findings** — Registrar divergências e dívidas ao final de cada etapa na tabela `FINDINGS E DÍVIDA TÉCNICA`.
6. **Premissas de framework** — API de framework (CAP/OData/UI5) prescrita fora do padrão já provado no repo exige smoke descartável ou link de evidência antes de entrar em caminho de produção. Nenhuma entra nesta entrega.
7. **Contrato de retorno de lib externa** — Nenhum contrato de lib externa controla fluxo nesta entrega.
8. **Outro repositório só é lido** — Os itens do checklist §7 que rodam em `pf`, `ctx-shell` e `ctx` rodam com cwd na raiz de cada um e só em modo sem escrita (D5 da coordenação): `pf:scripts/gen-indice.js` só com `--stdout`, porque sem opção ele grava o `INDICE.md`; o `npm run lint:docs` do `ctx` só como conferência, porque os geradores da cadeia dele rodam com `--check`. O `git status --porcelain` de cada repositório lido fica idêntico antes e depois. Temporários de suítes e lints vão para a pasta de rascunho da sessão, com `TEMP` e `TMP` apontados para ela.
9. **Histórico intacto** — As seções do PLAN, os anexos e os PROMPTs arquivados não são reescritos. Caminho citado na nota de fecho e neste PROMPT vai em crase, sem link: a nota é escrita antes de o PLAN mudar de pasta, e este PROMPT também muda de pasta.
10. **Sem cerca dentro de cerca** — Os trechos deste PROMPT estão em blocos cercados; ao copiá-los, copie só o conteúdo, sem as linhas de cerca.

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

O PLAN `docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` coordenou o primeiro incremento da camada de trabalho e, pela sua Natureza, fecha neste repositório depois das frentes #1 a #4 (P1 da coordenação). As quatro frentes foram executadas em 2026-10-01 e estão em `docs/work/done/` dos seus repositórios, mas o PLAN segue em `docs/work/` com Status `Planejado`, a tabela Frentes em "PROMPT gerado", o checklist §7 sem marcação e sem nota de fecho. Esta frente reexecuta o checklist, fecha o PLAN com a nota de fecho e o arquiva; os anexos ficam onde estão. As frentes `ctx` e `ctx-shell` da coordenação absorvem o template no estado em que esta frente o deixar (D3): correção de guia ou de skill só entra se esta execução revelar uma necessária (ETAPA 4).

---

## ETAPA 0 — Re-validação de premissas (Complexidade: Baixa — bloqueador)

**Arquivos:** somente leitura.

PLAN e PROMPT redigidos em 2026-10-04. Se a execução ocorrer >7 dias depois, re-validar **todos** os greps abaixo e abortar/atualizar em divergência.

### 0.1 Pré-requisitos: as quatro frentes executadas

Conferência pela presença e pelo conteúdo, com cwd na raiz de cada repositório. A conferência por git do PROMPT_GUIDE §5.3 não se aplica: nada desta camada está commitado nem tem tag, por decisão do operador (P7 da coordenação).

- [ ] `tpl: ls docs/work/done/PROMPT_TPL_ACORDO_DE_ENTREGA.md` → existe; `pf: ls docs/work/done/PROMPT_PF_REPOSITORIO_DE_PLANEJAMENTO.md` → existe; `ctx-shell: ls docs/work/done/PROMPT_CTXSHELL_ADOCAO_DO_ACORDO.md` → existe; `ctx: ls docs/work/done/PROMPT_CTX_ADOCAO_DO_ACORDO.md` → existe. Nenhum dos quatro em `docs/work/` do seu repositório.
- [ ] Findings e linhas de revisão preenchidos: `grep -c "^| F[0-9]" <PROMPT>` e `grep -c "^| R[0-9] | revisão" <PROMPT>` → `tpl` 4 e 5; `pf` 4 e 4; `ctx-shell` 4 e 4; `ctx` 4 e 4.
- Se algum não casa: **ABORTAR** — a premissa do PLAN caiu.

### 0.2 Ancoragem no alvo — o estado que o §1 da coordenação dá para esta frente

- [ ] `grep -n "^\*\*Status:\*\*" docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → `4:**Status:** Planejado *(aprovado pelo operador em 2026-10-01)*` e `281:`, o exemplo do §4.3, dentro de bloco de código.
- [ ] `grep -n "^| .[a-z-]*. mav-" docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → linhas 18 a 21, a tabela Frentes, todas com `PROMPT gerado` na coluna Estado e `—` na Versão aceita. O `.` dos padrões deste PROMPT ocupa o lugar da crase, que entre aspas duplas o shell executaria.
- [ ] `grep -n "^- \[ \] ." docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → linhas 379 a 388, os dez itens do checklist §7; `grep -n "^- \[x\]" docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → sem saída.
- [ ] `grep -n "EXECUTADO E VALIDADO" docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → sem saída: não há nota de fecho. `sed -n 22,23p docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → linha vazia e `---`, o ponto onde a nota entra.
- [ ] `git tag --list` → sem saída; `git status --short -- docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → `?? docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md`. É leitura do estado (P7), não pré-requisito.
- [ ] `ls docs/work/done/PLAN_PF_CAMADA_DE_TRABALHO.md` → inexistente; `ls docs/work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/ | wc -l` → 7.
- [ ] Links do PLAN, contados com `grep -o "<padrão>" docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md | wc -l`: `](anexos/` → 9; `](\.\./architecture/` → 8; `](\.\./process/` → 3; `](\.\./\.\./scripts/` → 2; `](\.\./\.\./test/` → 1; `](https://` → 1. São 23 links relativos e um externo.
- [ ] Links que apontam para o PLAN: `grep -rn "](\.\./\.\./PLAN_PF_CAMADA_DE_TRABALHO\.md)" docs/work/anexos/` → `README.md:3` e `05-requisitos-do-operador-e-diagnostico.md:17`; `grep -n "](\.\./PLAN_PF_CAMADA_DE_TRABALHO\.md)" docs/work/done/PROMPT_TPL_ACORDO_DE_ENTREGA.md` → linha 3, o link do Ref, e linha 643, texto em crase que não muda. O outro é o `docs/INDEX.md`, gerado.
- [ ] `grep -n "DT-TPL-ADR-REJEITADA-SEM-GUARDA" docs/debt/DIVIDAS_PENDENTES.md docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md` → `DIVIDAS_PENDENTES.md:25` e `DIVIDA_TECNICA_CONSOLIDADA.md:52`: a DT segue aberta, e esta frente só a cita.
- [ ] Acordo registrado como 1.9.0 nas cópias: `grep -n "tpl:docs/process/ACORDO_DE_ENTREGA.md" docs/process/ORIGEM.md` em `pf`, `ctx-shell` e `ctx` → uma linha terminada em `| 1.9.0 |` em cada. O acordo e o `TEMPLATE_PLAN_COORDENACAO.md` não mudam nesta frente.
- [ ] `head -c 5 TEMPLATE_VERSION` → `1.9.0`; `grep -n "^## 1.9.0" docs/process/CHANGELOG.md` → `9:## 1.9.0 (2026-10-01)`.
- [ ] Índice do portfólio antes do fecho: `pf: node scripts/gen-indice.js --stdout` → `` ### `tpl` mav-cap-template — 1 vivo(s), 0 em docs/work/done `` e, na coordenação de `pf`, `` | `tpl` | `PLAN_PF_CAMADA_DE_TRABALHO` | Planejado | ``.
- Parte do estado acima já corrigida: aquela parte sai da frente e vira finding. Outra divergência: **ABORTAR** — a premissa do PLAN caiu.

### 0.3 Alterações preexistentes nos arquivos que a frente toca (P9)

- [ ] `git status --short -- docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md docs/work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/README.md docs/work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/05-requisitos-do-operador-e-diagnostico.md docs/work/done/PROMPT_TPL_ACORDO_DE_ENTREGA.md docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md docs/INDEX.md docs/process/CHANGELOG.md` → ` M` no `docs/INDEX.md`, no `docs/process/CHANGELOG.md` e na RESOLVIDA; `??` nos outros quatro. É a 1.9.0 sem commit, por decisão do operador: cada edição desta frente é pontual e preserva esse conteúdo, sem `reset`, `clean`, `stash`, `checkout` ou `restore`.
- [ ] Linha de base para a revisão do diff: a cópia do repositório tirada antes desta execução, na pasta de rascunho da sessão. `cmp` de cada arquivo acima contra ela → idênticos.

**Runtime:** n/a (only static) — etapa de leitura/verificação; nenhum caminho de produção é exercitado.

---

## ETAPA 1 — Checklist §7 reexecutado e marcado (Complexidade: Baixa)

**Arquivos:** `docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md`, só as linhas 379 a 388

Reexecute os itens do checklist §7 e marque cada um com o resultado ao lado. Esta ETAPA vem antes da 2 porque a nota de fecho, inserida no topo, desloca as linhas do checklist.

### 1.1 Reexecutar

Cada item roda com cwd na raiz do repositório do prefixo, e a saída vai para a pasta de rascunho. Antes do primeiro e depois do último comando em `pf`, `ctx-shell` e `ctx`, `git status --porcelain` de cada um → a mesma saída (Diretiva 8).

- [ ] Itens 1, 2, 4, 6, 8 e 9 (linhas 379, 380, 382, 384, 386 e 387): rode o comando como está escrito na linha, no repositório do prefixo; o esperado é o da própria linha.
- [ ] Item 3 (linha 381): o mesmo `grep -c` em `tpl`, `ctx-shell` e `ctx` → 0 nos três.
- [ ] Item 5 (linha 383): não roda aqui. A execução única do fim (P5) é a da ETAPA 5, que marca este item.
- [ ] Item 7 (linha 385): `pf: node scripts/gen-indice.js --stdout` no lugar de `node scripts/gen-indice.js`, que grava o `INDICE.md` (D5) → exit 0, com as seções `` ### `tpl` ``, `` ### `ctx` ``, `` ### `ctx-shell` ``, `` ### `crux` `` e `` ### `site` ``. Depois, `pf: node test/lib/test-gen-indice.js` → `Resultado: 17 passed, 0 failed`; a suíte grava só numa pasta temporária, que apaga no fim.
- [ ] Item 10 (linha 388): `ctx: ls docs/process/ACORDO_DE_ENTREGA.md docs/process/ORIGEM.md` → 2 arquivos; `ctx: npm run lint:docs` → exit 0, só como conferência (Diretiva 8).
- Item com resultado diferente do esperado: **PARE** (PROMPT_GUIDE §10.2, item 1, premissa caída). O PLAN não fecha com item vermelho, e a correção seria em outro repositório.

### 1.2 Marcar

Em cada linha de 379 a 388, menos a 383, troque `- [ ]` por `- [x]` e acrescente ao fim um espaço e o texto abaixo, com os valores observados no lugar dos `<>`. O texto do item não muda.

```text
379: — reexecutado em 2026-10-04: os 2 arquivos listados.
380: — reexecutado em 2026-10-04: 1, 1 e <n>.
381: — reexecutado em 2026-10-04: 0 no `tpl`, 0 no `ctx-shell` e 0 no `ctx`.
382: — reexecutado em 2026-10-04: 1, e `archived/ADR-0006-apps-ui5-no-repositorio-do-produto.md` listado.
384: — reexecutado em 2026-10-04: exit 0, os 7 caminhos existem.
385: — reexecutado em 2026-10-04 com `--stdout`, sem gravar o `INDICE.md` (D5 de `pf:docs/work/PLAN_PF_CONSOLIDACAO_CAMADA_DE_TRABALHO.md`): exit 0, com as cinco seções; `test-gen-indice` com `Resultado: <n> passed, 0 failed`.
386: — reexecutado em 2026-10-04: sem saída.
387: — reexecutado em 2026-10-04: exit 0, os 5 caminhos existem.
388: — reexecutado em 2026-10-04: os 2 arquivos; `npm run lint:docs` com exit 0, como conferência.
```

### Validação da Etapa 1

**Estática** (sintaxe + tipos + paridade textual — não prova comportamento):

- [ ] `grep -c "^- \[x\] ." docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → 9; `grep -n "^- \[ \] ." docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → só a linha 383
- [ ] `grep -c "reexecutado em 2026-10-04" docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → 9
- [ ] `diff <linha de base>/docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md | grep -c "^>"` → 9: só as nove linhas marcadas mudaram
- [ ] `git status --porcelain` de `pf`, `ctx-shell` e `ctx` → igual ao de antes (Diretiva 8)

**Runtime:** n/a (only static) — a marcação é texto; os comandos de 1.1 reexecutam o checklist do PLAN fechado e não exercitam mudança desta frente. A prova de máquina da frente roda na ETAPA 3.

**Após concluir:** documentar findings.

---

## ETAPA 2 — Status, tabela Frentes e nota de fecho (Complexidade: Baixa)

**Arquivos:** `docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md`, linhas 4 e 18 a 21, e a nota nova entre as linhas 22 e 23

Cada par abaixo é uma substituição exata: o trecho ANTES aparece uma vez no arquivo.

### 2.1 Status, linha 4

```text
ANTES:
**Status:** Planejado *(aprovado pelo operador em 2026-10-01)*

DEPOIS:
**Status:** Executado *(2026-10-04; aprovado pelo operador em 2026-10-01; frentes #1 a #4 executadas em 2026-10-01)*
```

### 2.2 Tabela Frentes, linhas 18 a 21

Mudam só as colunas Estado e Versão aceita.

```text
ANTES:
| `tpl` mav-cap-template | #1 `PROMPT_TPL_ACORDO_DE_ENTREGA`, nesta pasta | PROMPT gerado | — |
| `pf` mav-portfolio | #2 `PROMPT_PF_REPOSITORIO_DE_PLANEJAMENTO`; #5 sob gatilho | PROMPT gerado (pasta criada só com ele) | — |
| `ctx-shell` mav-context-engine-shell | #3 `PROMPT_CTXSHELL_ADOCAO_DO_ACORDO` | PROMPT gerado | — |
| `ctx` mav-context-engine | #4 `PROMPT_CTX_ADOCAO_DO_ACORDO` (Proposta); #6 e #7 sob gatilho | PROMPT gerado, aguarda revisão do operador | — |

DEPOIS:
| `tpl` mav-cap-template | #1 `PROMPT_TPL_ACORDO_DE_ENTREGA`, nesta pasta | executado (`docs/work/done`) | pendente: commit do operador ao fim do incremento |
| `pf` mav-portfolio | #2 `PROMPT_PF_REPOSITORIO_DE_PLANEJAMENTO`; #5 sob gatilho | #2 executado (`docs/work/done`); #5 sob gatilho | #2 pendente: commit do operador ao fim do incremento |
| `ctx-shell` mav-context-engine-shell | #3 `PROMPT_CTXSHELL_ADOCAO_DO_ACORDO` | executado (`docs/work/done`) | pendente: commit do operador ao fim do incremento |
| `ctx` mav-context-engine | #4 `PROMPT_CTX_ADOCAO_DO_ACORDO` (Proposta); #6 e #7 sob gatilho | #4 executado (`docs/work/done`); #6 e #7 sob gatilho | #4 pendente: commit do operador ao fim do incremento |
```

### 2.3 Nota de fecho, entre a linha 22, vazia, e a 23, `---`

Insira o bloco abaixo depois da linha vazia que segue a tabela Frentes, seguido de uma linha vazia, de modo que o `---` continue separando o cabeçalho do §0. É a forma do PLAN_GUIDE §7, logo após o cabeçalho.

```markdown
> ## ✅ EXECUTADO E VALIDADO EM RUNTIME — 2026-10-04 (nota de fecho)
>
> **Entregue e provado:** as quatro frentes do primeiro incremento foram executadas em 2026-10-01, cada uma só no seu repositório, e arquivadas com as três portas e a revisão consolidada, nas linhas R de cada PROMPT.
>
> - **#1 `tpl`**, `docs/work/done/PROMPT_TPL_ACORDO_DE_ENTREGA.md`: template 1.9.0 com o acordo de entrega, versão 1, e o template de PLAN de coordenação; `Responsável`, `Coordenação` e a seção 11, *Contrato da frente*, no TEMPLATE_PLAN; PROMPT_GUIDE §3 sem caminho entre repositórios; receita de adoção e de atualização de cópias com `docs/process/ORIGEM.md`; ADR-0004 aceita e ADR-0006 arquivada como `Rejeitada`. Prova: a cópia literal de um item do acordo no PLAN_GUIDE reprovou no `lint-regra-uma-sede`, com Jaccard 1.00 e o hash restaurado; `npm test` com `6 suíte(s): 5 pass, 0 fail, 1 skip`.
> - **#2 `pf`**, `pf:docs/work/done/PROMPT_PF_REPOSITORIO_DE_PLANEJAMENTO.md`: `mav-portfolio` com manifesto de 13 repositórios, pastas de trabalho, análises e decisões, cópias registradas em `docs/process/ORIGEM.md` e o índice gerado por `scripts/gen-indice.js`. Prova: `Resultado: 17 passed, 0 failed` na suíte do índice, com as 10 mutações reprovando.
> - **#3 `ctx-shell`**, `ctx-shell:docs/work/done/PROMPT_CTXSHELL_ADOCAO_DO_ACORDO.md`: o shell se lê sozinho, com `AGENTS.md`, acordo, guias, normas de UI e de teste, contrato de erro e `docs/debt` próprios. Prova: `arquivos=36 links=189 fora=0 quebrados=0` e `npm run lint` com exit 0.
> - **#4 `ctx`**, `ctx:docs/work/done/PROMPT_CTX_ADOCAO_DO_ACORDO.md`, com o aceite do operador: acordo idêntico ao do template, `docs/process/ORIGEM.md` com 45 cópias do template em 1.7.0 e o acordo em 1.9.0, PROMPT_GUIDE §3 sem caminho entre repositórios e `AGENTS.md` apontando o acordo. Prova: `npm run lint:docs` com exit 0 e `npm test` com `81 suíte(s): 80 pass, 0 fail, 1 skip`.
>
> O checklist §7 foi reexecutado em 2026-10-04, fora deste repositório só em modo sem escrita, com o resultado ao lado de cada item. O fecho e o arquivamento são da frente `tpl` de `pf:docs/work/PLAN_PF_CONSOLIDACAO_CAMADA_DE_TRABALHO.md`, executada pelo `PROMPT_TPL_FECHO_CAMADA_DE_TRABALHO`.
>
> **O que a execução ensinou sobre ESTE PLAN:**
> 1. Adotar o acordo inclui adotar o gerador de PLAN que o aplica. O #3 e o #4 copiaram o acordo e a correção da linha 71 do PROMPT_GUIDE, mas o template de PLAN, o PLAN_GUIDE e as skills locais seguiram sem `Responsável`, `Coordenação` e o contrato da frente (`ctx` R4; `ctx-shell:DT-CTXSHELL-CABECALHO-DO-ACORDO`).
> 2. O template guarda o próprio trabalho e a própria dívida, e a cópia dos registros levaria a um projeto a dívida do template (`ctx-shell` F1; `tpl` R1). Regra que ficou: o projeto não herda o trabalho do template, e os registros de dívida entram vazios (README e DT_GUIDE §2).
> 3. A frente que recebe só o PROMPT, do acordo §4, não tinha caminho no fluxo do template até a revisão (`tpl` R3). Regra que ficou: a variante "só o PROMPT" no PLAN_GUIDE, no PROMPT_GUIDE §7.2, no TEMPLATE_PROMPT, no `docs/work/README.md` e nas skills `new-prompt` e `run-prompt`, com a nota de fecho escrita por quem coordena.
> 4. Um comando de leitura regravou o índice do portfólio, porque opção desconhecida caía na ação padrão, que grava (`pf` R2). Regra que ficou: `--help` e opção desconhecida não gravam, e a inspeção feita fora da frente que grava usa `--stdout` ou `--check` (D5 da consolidação).
> 5. Este PLAN de coordenação nasceu e fechou no template, que pode ir a terceiro, porque o repositório de planejamento ainda não existia (`tpl` R5). As coordenações seguintes nascem em `pf`.
>
> **Limitações que ficaram:**
> - Versionamento pendente: nada da 1.9.0 está commitado nem tem tag. A Versão aceita das quatro frentes aguarda o commit do operador ao fim do incremento (P7 da consolidação), e a tag `v1.9.0` é ato do operador (P9).
> - `DT-TPL-ADR-REJEITADA-SEM-GUARDA` aberta neste repositório, na §1 de `docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md`: o `[lint:adr-archived]` não reprova ADR `Rejeitada` esquecida no diretório ativo.
> - Adoção parcial no CTX e no shell: geradores de PLAN sem o cabeçalho e o contrato da frente, skills do CTX sem a frente que recebe só o PROMPT, contas da dívida do CTX que não fecham, a ETAPA do IA-F2c que edita o shell e o shell seguindo instruções do backend. A cargo de `pf:docs/work/PLAN_PF_CONSOLIDACAO_CAMADA_DE_TRABALHO.md`.
>
> **Sucessor:** `pf:docs/work/PLAN_PF_CONSOLIDACAO_CAMADA_DE_TRABALHO.md`, imediato. Sob gatilho, pelo §8.1: #5 `PLAN_PF_FRENTE_AZURE`, com a Q6 respondida; #6 `PLAN_CTX_IA_REUSO`, quando o #5 definir o consumidor, com o aceite do operador; #7 `PLAN_CTX_CONTRATO_API`, na primeira quebra de contrato que chegue ao DEV sem aviso ou com terceiro no shell, com o aceite do operador.
```

### Validação da Etapa 2

**Estática:**

- [ ] `grep -c "^\*\*Status:\*\* Executado" docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → 1
- [ ] `grep -c "executado (.docs/work/done.)" docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → 4; `grep -c "pendente: commit do operador ao fim do incremento" docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → 4
- [ ] `grep -c "^> ## ✅ EXECUTADO E VALIDADO EM RUNTIME — 2026-10-04 (nota de fecho)$" docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → 1; `grep -cE "^> \*\*(Entregue e provado|O que a execução ensinou sobre ESTE PLAN|Limitações que ficaram|Sucessor):\*\*" docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → 4
- [ ] `grep -c "^>.*](" docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → 0: a nota não tem link; `node scripts/lint-doc-links.js` → `[lint:doc-links] OK`
- [ ] O cabeçalho continua legível por quem o consome: `pf: node scripts/gen-indice.js --stdout` → `` | `tpl` | `PLAN_PF_CAMADA_DE_TRABALHO` | Executado | `` e, na coordenação do PLAN, as quatro frentes em `executado (docs/work/done)`

**Runtime:** n/a (only static) — texto do PLAN; a prova de máquina da frente roda na ETAPA 3.

**Após concluir:** documentar findings.

---

## ETAPA 3 — Arquivamento do PLAN (Complexidade: Baixa)

**Arquivos:** `docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md`, que vai para `docs/work/done/`; `docs/work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/README.md` e `docs/work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/05-requisitos-do-operador-e-diagnostico.md`, um link cada; `docs/work/done/PROMPT_TPL_ACORDO_DE_ENTREGA.md`, o link do Ref; `docs/INDEX.md`, gerado.

### 3.1 Mover

`mv docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md docs/work/done/`

### 3.2 Os links do PLAN movido ganham um nível

Cada um dos 23 links relativos medidos na ETAPA 0.2 ganha `../` no início do alvo, como nos PLANs arquivados do `ctx`: `](anexos/` vira `](../anexos/`; `](../architecture/`, `](../../architecture/`; `](../process/`, `](../../process/`; `](../../scripts/`, `](../../../scripts/`; `](../../test/`, `](../../../test/`. O link `https://` e o resto do texto não mudam. Faça a troca por script em arquivo na pasta de rascunho, que lê os alvos como o `scripts/lint-doc-links.js` (fora de bloco de código e de crase), confere 23 antes de gravar e 23 trocas depois.

### 3.3 Os links para o PLAN

```text
docs/work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/README.md, linha 3, e
docs/work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/05-requisitos-do-operador-e-diagnostico.md, linha 17:
ANTES:  ](../../PLAN_PF_CAMADA_DE_TRABALHO.md)
DEPOIS: ](../../done/PLAN_PF_CAMADA_DE_TRABALHO.md)

docs/work/done/PROMPT_TPL_ACORDO_DE_ENTREGA.md, linha 3, só o caminho do link do Ref:
ANTES:  [PLAN_PF_CAMADA_DE_TRABALHO.md](../PLAN_PF_CAMADA_DE_TRABALHO.md)
DEPOIS: [PLAN_PF_CAMADA_DE_TRABALHO.md](PLAN_PF_CAMADA_DE_TRABALHO.md)
```

A linha 643 desse PROMPT cita o mesmo caminho em crase, como instrução da época, e não muda. Os anexos ficam em `docs/work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/`, e nada mais muda neles.

### 3.4 Índice

`npm run gen:index` — a ETAPA move um arquivo listado no índice gerado e o regenera nela mesma.

### Validação da Etapa 3

**Estática:**

- [ ] `ls docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → inexistente; `ls docs/work/done/PLAN_PF_CAMADA_DE_TRABALHO.md` → existe
- [ ] `grep -o "<padrão>" docs/work/done/PLAN_PF_CAMADA_DE_TRABALHO.md | wc -l`: `](\.\./anexos/PLAN_PF_CAMADA_DE_TRABALHO/` → 9; `](\.\./\.\./architecture/` → 8; `](\.\./\.\./process/` → 3; `](\.\./\.\./\.\./scripts/` → 2; `](\.\./\.\./\.\./test/` → 1
- [ ] `grep -c "](\.\./\.\./done/PLAN_PF_CAMADA_DE_TRABALHO\.md)"` em `docs/work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/README.md` e em `docs/work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/05-requisitos-do-operador-e-diagnostico.md` → 1 em cada
- [ ] `grep -c "^\*\*Ref:\*\* \[PLAN_PF_CAMADA_DE_TRABALHO.md\](PLAN_PF_CAMADA_DE_TRABALHO.md)" docs/work/done/PROMPT_TPL_ACORDO_DE_ENTREGA.md` → 1
- [ ] `diff` contra a linha de base: no PROMPT da frente #1 e nos dois anexos, uma linha trocada em cada (`grep -c "^>"` → 1)
- [ ] `node scripts/lint-doc-links.js` → `[lint:doc-links] OK`; `node scripts/gen-index.js --check` → `[gen-index] OK — docs/INDEX.md em dia (43 documento(s) + 3 em work/done/).`

**Runtime:**

*Prova de máquina — o agente executa e cola o output:*
- [ ] `pf: node scripts/gen-indice.js --stdout`, sem gravar (D5) → `` ### `tpl` mav-cap-template — 0 vivo(s), 1 em docs/work/done ``; na coordenação de `pf`, `` | `tpl` | `PLAN_PF_CAMADA_DE_TRABALHO` | arquivado (docs/work/done) | `` e `` | `tpl` | `PROMPT_TPL_FECHO_CAMADA_DE_TRABALHO` | em aberto (docs/work) | ``; a coordenação `### Camada de trabalho: planejamento entre projetos, execução local e reaproveitamento` sai da seção Coordenações, que lista só PLAN vivo. Antes do fecho, a ETAPA 0.2 leu `1 vivo(s), 0 em docs/work/done` e `Planejado`.

**Após concluir:** documentar findings.

---

## ETAPA 4 — Correção genérica no template, só se a execução revelar uma (Complexidade: Baixa)

**Arquivos:** nenhum, ou um guia ou uma skill do template e a seção `## 1.9.0` de `docs/process/CHANGELOG.md`

O PLAN desta frente admite correção de guia ou de skill só se for necessária, pontual e registrada no CHANGELOG 1.9.0 (§3.1, item 4). As frentes `ctx` e `ctx-shell` absorvem o template no estado em que esta frente o deixar (D3).

- [ ] Liste, dos findings das ETAPAs 0 a 3, o que a execução revelou sobre guias e skills do template.
- [ ] Uma correção entra só se valem as três condições. **Necessária:** sem ela, a próxima frente que segue o guia ou a skill, em especial as frentes `ctx` e `ctx-shell` desta coordenação, para ou segue instrução errada que nenhuma guarda existente pega. **Pontual:** uma frase ou uma linha num guia ou numa skill. **Fora do acordo:** `docs/process/ACORDO_DE_ENTREGA.md` e `docs/process/templates/TEMPLATE_PLAN_COORDENACAO.md` não mudam.
- [ ] Com correção: aplique-a, acrescente um item à seção `## 1.9.0` do CHANGELOG, antes de `**Como adotar:**`, e registre arquivo e trecho num finding, porque as frentes `ctx` e `ctx-shell` absorvem dela. Sem correção: registre um finding com "nenhuma" e o motivo de cada candidata.

### Validação da Etapa 4

**Estática:**

- [ ] Sem correção: `diff -rq <linha de base>/docs/process docs/process` e `diff -rq <linha de base>/.claude .claude` → sem saída
- [ ] Com correção: `grep -c "<trecho novo>" <arquivo>` → 1; o item novo na seção `## 1.9.0` do CHANGELOG; `node scripts/lint-regra-uma-sede.js` → OK; os mesmos `diff -rq` mostram só os arquivos corrigidos

**Runtime:** n/a (only static) — texto normativo, ou nenhuma mudança.

**Após concluir:** documentar findings.

---

## ETAPA 5 — Validação consolidada e revisão do próprio diff (Complexidade: Baixa)

**Arquivos:** somente execução, mais o item 5 do checklist em `docs/work/done/PLAN_PF_CAMADA_DE_TRABALHO.md`

Registrar o baseline do HEAD **antes** de atribuir qualquer falha a esta entrega — só contam regressões introduzidas aqui. A referência é a do PLAN desta frente, `6 suíte(s): 5 pass, 0 fail, 1 skip`; havendo falha, a mesma suíte roda na cópia da linha de base antes de atribuí-la. Lints e suíte rodam uma vez, aqui (P5), com `TEMP` e `TMP` na pasta de rascunho.

**Runtime (obrigatória):**

- [ ] `npm run lint:docs` → exit 0, com `[lint:doc-links] OK` e `[gen-index] OK`
- [ ] `npm test` → `6 suíte(s): 5 pass, 0 fail, 1 skip` e `OK — nenhuma suíte falhou.`, exit 0; o skip é o da suíte de integração, `SKIP: @sap/cds não está instalado`, o mesmo da linha de base; anotar as contagens na tabela de findings
- [ ] Comando impossível no ambiente do executor → `DT-VALIDATION-RUNTIME-PENDING-<SUFIXO>-<NN>` (comando + output esperado + bloqueador de arquivamento) (bloqueio de plataforma é parada, não pendência)

**Aceite do PLAN desta frente**, `pf:docs/work/PLAN_PF_CONSOLIDACAO_CAMADA_DE_TRABALHO.md` §3.1, verbatim:

- [ ] `grep -c "^\*\*Status:\*\* Executado" docs/work/done/PLAN_PF_CAMADA_DE_TRABALHO.md` → 1
- [ ] `ls docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md` → inexistente
- [ ] `npm run lint:docs` → exit 0
- [ ] `npm test` → `6 suíte(s): 5 pass, 0 fail, 1 skip` ou melhor

**Item 5 do checklist:** com os dois verdes, troque `- [ ]` por `- [x]` na linha do item `` `tpl: npm run lint:docs && npm test` → verdes `` de `docs/work/done/PLAN_PF_CAMADA_DE_TRABALHO.md` e acrescente ao fim um espaço e `` — reexecutado em 2026-10-04: `npm run lint:docs` com exit 0; `npm test` com `<contagens>`. ``. Depois, `grep -c "^- \[x\] ." docs/work/done/PLAN_PF_CAMADA_DE_TRABALHO.md` → 10 e `grep -c "^- \[ \]" docs/work/done/PLAN_PF_CAMADA_DE_TRABALHO.md` → 0.

**Revisão do próprio diff (P5), antes da última ETAPA:**

- [ ] `diff -u <linha de base>/<arquivo> <arquivo>` para cada arquivo tocado, com o PLAN comparado no caminho novo. No PLAN, só o Status, as colunas Estado e Versão aceita das linhas 18 a 21, a nota de fecho, a marcação e o resultado dos dez itens do checklist e os 23 alvos de link; nos dois anexos e no PROMPT da frente #1, só a linha do link; no `docs/INDEX.md`, só as linhas do gerador. Desvio: corrigir e registrar finding.
- [ ] Varredura dos arquivos tocados e deste PROMPT, por script em arquivo: nenhum caractere de U+200B a U+200F, nenhum U+FEFF fora do início do arquivo e nenhum mojibake de UTF-8 lido como Latin-1, que é U+00C3 seguido de U+00A7, U+00A3 ou U+00A9, ou U+00E2 seguido de U+20AC.

**Após concluir:** documentar findings.

---

## ETAPA 6 — Sincronização de registries de dívida e arquivamento do PROMPT (Complexidade: Trivial)

**Arquivos:** `docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md`, este PROMPT, `docs/INDEX.md` (gerado); `docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md` e `docs/debt/DIVIDAS_PENDENTES.md` só se a execução abrir dívida.

> Última etapa, sempre. Git nunca é etapa: o PROMPT termina aqui, com registries sincronizados e checklist verde.

### 6.0 Inventário de `PENDENTE-CONSUMIDOR` — nada é herdado (invariante 8)

- [ ] `grep -rn "PENDENTE-CONSUMIDOR" db/ srv/ app/ mta.yaml` → sem saída, como na linha de base: esta entrega não cria código.

### 6.1 Dívidas resolvidas/descartadas por este PROMPT

- [ ] Nenhuma. A `DT-TPL-ADR-REJEITADA-SEM-GUARDA` segue aberta, fora do escopo do PLAN desta frente.
- [ ] `docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md`: linha nova no índice, depois da linha do §1, e seção dedicada a este PROMPT, depois da §1, com o marco de execução e as contagens da ETAPA 5:

```markdown
| [§2](#2--prompt_tpl_fecho_camada_de_trabalho) | [PROMPT_TPL_FECHO_CAMADA_DE_TRABALHO](PROMPT_TPL_FECHO_CAMADA_DE_TRABALHO.md) | nenhuma resolvida; marco de execução |
```

```markdown
## §2 — PROMPT_TPL_FECHO_CAMADA_DE_TRABALHO

**Marco de execução, 2026-10-04.** Frente `tpl` de `pf:docs/work/PLAN_PF_CONSOLIDACAO_CAMADA_DE_TRABALHO.md`: o [PLAN_PF_CAMADA_DE_TRABALHO](PLAN_PF_CAMADA_DE_TRABALHO.md) fechou como `Executado`, com o checklist §7 reexecutado e a nota de fecho, e está arquivado nesta pasta; os anexos ficam em `docs/work/anexos/PLAN_PF_CAMADA_DE_TRABALHO/`. ETAPA 5: `npm run lint:docs` com exit 0; `npm test` com <contagens>. Nenhuma DT resolvida nem criada; a `DT-TPL-ADR-REJEITADA-SEM-GUARDA` segue aberta.
```

### 6.2 Dívidas novas residuais criadas por este PROMPT

- [ ] DT aberta na execução: entrada em `docs/debt/DIVIDA_TECNICA_CONSOLIDADA.md`, em seção dedicada, com PROMPT de origem, arquivo afetado, gatilho e prioridade, e a linha em `docs/debt/DIVIDAS_PENDENTES.md`, no mesmo ato. Sem DT nova, nada muda em `docs/debt/`.

### 6.3 Arquivamento do PROMPT (somente com as 3 portas do DoD atravessadas — checklist verde, suíte verde, runtime executado sem `DT-VALIDATION-RUNTIME-PENDING` ativa — e registries sincronizados)

- [ ] `mv docs/work/PROMPT_TPL_FECHO_CAMADA_DE_TRABALHO.md docs/work/done/`. Este PROMPT não tem link relativo, só caminhos em crase (Diretiva 9), e o texto não muda com a pasta.
- [ ] Frente que recebe só o PROMPT: não há PLAN par neste repositório; move-se só o PROMPT, e o PLAN de coordenação fica com quem coordena, em `pf` (acordo de entrega §4). O `docs/work/done/PLAN_PF_CAMADA_DE_TRABALHO.md` é o objeto desta frente, arquivado na ETAPA 3.
- [ ] `npm run gen:index`; `grep -rln "work/PROMPT_TPL_FECHO_CAMADA_DE_TRABALHO" docs/ | grep -v "/done/"` → sem saída.
- [ ] DoD parcial (fase adiada, validação operacional pendente, dívida crítica bloqueando)? **NÃO mover** — nota no cabeçalho: `**Status (2026-10-04):** parcial — <o que falta>. Move para done/ após <gatilho>.`

### Validação da Etapa 6

- [ ] `grep -rn "PENDENTE-CONSUMIDOR" db/ srv/ app/ mta.yaml` → sem saída
- [ ] `grep -rn "DT-TPL-ADR-REJEITADA-SEM-GUARDA" docs/debt/ | wc -l` → 2, as mesmas linhas da ETAPA 0.2
- [ ] `grep -c "PROMPT_TPL_FECHO_CAMADA_DE_TRABALHO" docs/work/done/DIVIDA_TECNICA_RESOLVIDA.md` → 2: a linha do índice e o título da seção
- [ ] `ls docs/work/PROMPT_TPL_FECHO_CAMADA_DE_TRABALHO.md` → não existe; `ls docs/work/done/PLAN_PF_CAMADA_DE_TRABALHO.md docs/work/done/PROMPT_TPL_FECHO_CAMADA_DE_TRABALHO.md` → os 2, como pede o primeiro item do checklist da coordenação
- [ ] `node scripts/gen-index.js --check` → `[gen-index] OK — docs/INDEX.md em dia (42 documento(s) + 4 em work/done/).`; `npm run lint:docs` → exit 0
- [ ] `pf: node scripts/gen-indice.js --stdout` → `` | `tpl` | `PROMPT_TPL_FECHO_CAMADA_DE_TRABALHO` | executado (docs/work/done) | ``

**Runtime:** n/a (only static) — sincronização de registries e arquivamento; nenhum caminho de código.

---

## Resumo de Etapas

| Etapa | Descrição | Complexidade | Arquivos |
|---|---|---|---|
| 0 | Re-validação de premissas (bloqueador) | Baixa | somente leitura |
| 1 | Checklist §7 reexecutado e marcado | Baixa | PLAN, linhas 379 a 388 |
| 2 | Status, tabela Frentes e nota de fecho | Baixa | PLAN, linhas 4 e 18 a 21 e nota nova |
| 3 | Arquivamento do PLAN | Baixa | PLAN movido, 2 anexos, PROMPT da frente #1, `docs/INDEX.md` |
| 4 | Correção genérica, só se revelada | Baixa | nenhum, ou guia ou skill e CHANGELOG |
| 5 | Validação consolidada e revisão do diff | Baixa | somente execução; item 5 do checklist |
| 6 | Registries e arquivamento do PROMPT | Trivial | RESOLVIDA, este PROMPT, `docs/INDEX.md` |

**Ordem:** 0 → 1 → 2 → 3 → 4 → 5 → 6. A 1 vem antes da 2 porque a nota de fecho, inserida no topo, desloca as linhas do checklist; a 3 vem depois da 2 porque o PLAN muda de pasta já fechado; a 4 depende do que as ETAPAs 0 a 3 revelarem.

## FINDINGS E DÍVIDA TÉCNICA

### Findings

| # | Etapa | Severidade | Descrição | Impacto | Correção |
|---|---|---|---|---|---|
| F1 | 0 | Info | `pf` não tem `.git` (P7): o `git status --porcelain` da Diretiva 8 sai com `fatal: not a git repository` ali. | Sem a conferência, uma escrita em `pf` passaria despercebida. | Em `pf`, a prova de que nada foi gravado é o inventário sha256 dos 19 arquivos antes e depois, tirado na pasta de rascunho. O hash só prova a não escrita; não é versão. Em `ctx-shell` e `ctx`, `git status --porcelain` como escrito: 27 e 78 linhas antes. |
| F2 | 0 | Info | O `cmp` da ETAPA 0.3 acusou o `docs/INDEX.md` diferente da linha de base. O `diff` mostra só a entrada deste PROMPT e a contagem `43` → `44`, gravadas pelo `npm run gen:index` da derivação, passo 5 da `new-prompt`. | Nenhum. | Nenhuma: os outros seis arquivos estão idênticos à linha de base. |
| F3 | 3 | Baixa | A receita de links cruzados do PROMPT_GUIDE §7.2(c) e do TEMPLATE_PROMPT N+1.3, que procura `work/PLAN_<NOME>` e `work/PROMPT_<NOME>` em `docs/`, `srv/` e `test/` fora de `done/`, aplicada a este PLAN devolve o `docs/INDEX.md`, que é gerado, e o anexo 03, que só cita o caminho em texto com número de linha. Ela não acha nenhum dos três links reais: os dois `](../../PLAN_PF_CAMADA_DE_TRABALHO.md)` dos anexos não contêm `work/`, e o `](../PLAN_PF_CAMADA_DE_TRABALHO.md)` do PROMPT da frente #1 está em `done/`, que o `grep -v` exclui. A receita também não cobre os 23 links do próprio arquivo movido. | Quem segue só a receita deixa links quebrados e edita texto histórico que não é link. | A lista desta frente veio da medição da ETAPA 0.2, e o `lint-doc-links` pega link quebrado com `arquivo:linha`: `[lint:doc-links] OK — 656 link(s)` depois da troca. Candidata da ETAPA 4. |
| F4 | 3 | Baixa | Fora deste repositório, seis citações em crase ficam com o caminho de antes do arquivamento, `tpl:docs/work/PLAN_PF_CAMADA_DE_TRABALHO.md`: `pf:docs/work/PLAN_PF_CONSOLIDACAO_CAMADA_DE_TRABALHO.md:6` (Dependências) e `:36` (§1, estado medido em 2026-10-01); `pf:INDICE.md:20`, gerado; e o Ref dos três PROMPTs arquivados, `pf:docs/work/done/PROMPT_PF_REPOSITORIO_DE_PLANEJAMENTO.md:3`, `ctx-shell:docs/work/done/PROMPT_CTXSHELL_ADOCAO_DO_ACORDO.md:3` e `ctx:docs/work/done/PROMPT_CTX_ADOCAO_DO_ACORDO.md:3`. Citação em crase não passa por lint. | Quem segue a linha 6 da coordenação procura o PLAN em `docs/work/` e não o acha. | Nenhuma aqui: outro repositório só é lido (Diretiva 8). Para o fecho em `pf`: a linha 6 da coordenação passa a `tpl:docs/work/done/PLAN_PF_CAMADA_DE_TRABALHO.md`, e o `INDICE.md` sai certo do `npm run gen:indice`. A §1 e os Ref dos PROMPTs arquivados são registro datado. |
| F5 | 4 | Info | Correção genérica no template: nenhuma. Três candidatas, nenhuma necessária e pontual ao mesmo tempo. (1) A receita de F3: o `lint-doc-links` pega o link quebrado, e as frentes `ctx` e `ctx-shell` absorvem do §7.2(c) e do N+1.3 só a nota da frente que recebe só o PROMPT, que serviu a esta execução sem ajuste. (2) `docs/process/templates/TEMPLATE_PROMPT.md:70` oferece registrar `DT-GIT-PREREQ-<NOME>` quando o pré-requisito não está commitado, e `docs/process/PROMPT_GUIDE.md:398` diz que commit nunca aparece em dívida; com o versionamento ao fim do incremento, a conferência por git do §5.3 nunca passa entre frentes do mesmo incremento. Esta frente conferiu por presença e conteúdo, pela P7 da coordenação; decidir quando um pré-requisito conta como integrado é regra de método, não uma frase. (3) `docs/process/PROMPT_GUIDE.md:72` e a pré-condição 1 da `new-prompt` pedem a versão do PLAN de coordenação na Ref, e `pf` não tem versionamento; a D1 da coordenação decidiu "sem SHA", e afrouxar a regra mexeria no que o acordo §4 pede. | As frentes `ctx` e `ctx-shell` absorvem o template sem mudança desta frente. | Nenhuma: (2) e (3) ficam como proposta ao operador, junto com a de F3, que é trocar a receita pelo `node scripts/lint-doc-links.js` depois da mudança de pasta. `diff -rq` de `docs/process` e de `.claude` contra a linha de base → sem saída. |
| F6 | 5 | Info | Execução única do fim (P5): `npm run lint:docs` com exit 0, `[lint:doc-links] OK — 656 link(s) relativo(s) válidos em 63 arquivo(s) .md`, `[lint:regra-uma-sede] OK — 625 regra(s) em 22 documento(s)` e `[gen-index] OK — docs/INDEX.md em dia (43 documento(s) + 3 em work/done/)`; `npm test` com `6 suíte(s): 5 pass, 0 fail, 1 skip` e `OK — nenhuma suíte falhou.`, o skip sendo o da suíte de integração sem `@sap/cds`, como na linha de base. Aceite: `Status Executado` 1, o PLAN fora de `docs/work/`, os dois comandos verdes. Revisão do diff: `diff -rq` da árvore contra a linha de base mostra só o PLAN movido, os dois anexos, o PROMPT da frente #1, o `docs/INDEX.md` e este PROMPT; no PLAN, só Status, Frentes, nota, checklist e os 23 alvos de link. Varredura: 6 arquivos limpos. | Nenhum. | Nenhuma. |

### Dívida Técnica

| # | Etapa | Descrição | Prioridade | Justificativa |
|---|---|---|---|---|
| — | — | Nenhuma dívida aberta. As propostas de F3 e F5 são do operador, e a pendência de F4 é do fecho em `pf`, fora deste repositório. | — | — |
