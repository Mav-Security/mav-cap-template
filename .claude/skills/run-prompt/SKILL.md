---
name: run-prompt
description: Executa um PROMPT de docs/work/ sob o protocolo de execução do PROMPT_GUIDE §10 — ETAPAs em sequência com TodoWrite, paradas somente nas condições legítimas e RELATÓRIO FINAL com as 3 portas. Use quando o operador pedir para implementar, executar ou rodar um PROMPT.
---

# /run-prompt — executar um PROMPT sob o protocolo do §10

Executa `docs/work/PROMPT_<NOME>.md` etapa a etapa conforme o [PROMPT_GUIDE.md](../../../docs/process/PROMPT_GUIDE.md) §10: o PROMPT executa, não re-decide; a validação verde de cada etapa autoriza a seguinte; paradas só pela lista fechada do §10.2.

## Entrada exigida

- Nome (ou termo inequívoco) do PROMPT em `docs/work/`. Dois ou mais candidatos → perguntar qual antes de qualquer coisa.

## FASE 1 — Localizar e habilitar (abortar se qualquer uma falhar)

1. `ls docs/work/PROMPT_<NOME>.md` → existe. Existindo apenas em `docs/work/done/` → **abortar**: entrega concluída; reabrir é decisão do operador.
2. PLAN par aprovado: `grep -n "Status:" docs/work/PLAN_<NOME>.md` → `Planejado`. `Planejamento` → abortar (não aprovado — [PLAN_GUIDE.md](../../../docs/process/PLAN_GUIDE.md) §7); `Executado` → abortar (entrega já fechada). PLAN ausente do par: se a **Ref** cita um PLAN de coordenação, a frente recebe só o PROMPT ([acordo de entrega](../../../docs/process/ACORDO_DE_ENTREGA.md) §4) e o Status é lido nele, com a mesma regra; senão, perguntar ao operador.
3. Ler o PROMPT **inteiro** antes da primeira edição. Redação há >7 dias → a ETAPA 0 re-roda todos os greps e aborta/atualiza em divergência (PROMPT_GUIDE §5.3).
4. Cabeçalho com `**Status (…):** parcial`? Retomar da primeira ETAPA não concluída; re-rodar a validação da última etapa dada como concluída para ancorar o estado real — re-medir, nunca herdar checklist antigo.

## FASE 2 — TodoWrite de todas as ETAPAs

1. Antes da primeira edição: criar 1 todo por ETAPA (0 → N+1), na ordem do `Resumo de Etapas` do PROMPT.
2. `in_progress` ao iniciar cada etapa; `completed` somente quando o bloco `Validação da ETAPA N` passou.

## FASE 3 — Executar sob o protocolo (§10)

1. **Sequência** — nunca pular etapa nem antecipar etapa dependente; a ordem é a do `Resumo de Etapas`.
2. **Read antes de Edit no MESMO turno** — os snippets antes/depois do PROMPT são instrução, não dispensa de leitura.
3. Ao fechar cada etapa: rodar o bloco `Validação da ETAPA N` inteiro e reportar **1-2 linhas** com o resultado-chave verbatim (grep/exit code/contagens); marcar o todo `completed`; seguir imediatamente para a próxima.
4. **PARE somente** nas condições do §10.2 (premissa caída, âncora morta, contrato divergente, falha não trivial, ambiguidade sem caminho conservador claro, invenção necessária, finding crítico, dúvida de fronteira). **NÃO pare** para confirmar etapa verde nem para re-perguntar o que o PROMPT decide (§10.3).
5. Findings e DTs novas entram na tabela `FINDINGS E DÍVIDA TÉCNICA` **durante** a execução (Diretiva 5), não no fim.
6. **Porta de runtime em ciclo:** buildar, deployar e provar são atos do executor, em todo repositório do produto — build → prova → ajuste até a ETAPA fechar, última volta contra o deployado ([PROMPT_GUIDE.md](../../../docs/process/PROMPT_GUIDE.md) §5.4). Bloqueio de plataforma (login, instância parada, entitlement) → PARE (§10.2). Só item de **juízo do operador** ou ambiente genuinamente indisponível vira `DT-VALIDATION-RUNTIME-PENDING-<SUFIXO>-<NN>`, com os itens nomeados ([DT_GUIDE.md](../../../docs/process/DT_GUIDE.md) §6.5). Git nunca é pendência.
7. **Com credencial de usuário temporário de DEV na conversa — informada agora ou antes —, invocar [`/sessao-dev`](../sessao-dev/SKILL.md) depois de deployar e exercitar o artefato no ar, sem perguntar.** Com `tools/navegador/` no shell, rodar a sonda do roteiro da ETAPA; sem ele, vale a cláusula de transição do §5.4 (itens de comportamento marcados `aguarda degrau 4`).
8. **ETAPA de avaliação de capacidade de IA ([PROMPT_GUIDE.md](../../../docs/process/PROMPT_GUIDE.md) §5.6):** a suíte com dublê e a suíte com modelo real são prova de máquina do executor — rodar pela [`/run-evals`](../run-evals/SKILL.md). A leitura de transcrições é item de juízo do operador. Estado da ficha e snapshot só mudam com a Porta 3 inteira atravessada: sem credencial de modelo ou com o teto do ambiente estourado, a avaliação com modelo real vira pendência com comando e output esperado; com transcrições por ler, a ETAPA fica aberta no juízo. Nos dois casos a ficha fica no estado em que estava (capacidade nova em `Construção`; capacidade no ar no snapshot anterior). Capacidade nova: a primeira ETAPA de código muda a ficha de `Desenho` para `Construção` como primeiro item.

## FASE 4 — Fecho: última etapa, DTs e arquivamento

1. Executar a última ETAPA do PROMPT (sincronização de registries + arquivamento — PROMPT_GUIDE §7.2) como qualquer outra etapa.
2. DT pré-existente nos registries que esta execução resolveu → fechar via **/close-dt** (o portão DoD e a dança RESOLVIDA → remoções vivem lá; não redigitar aqui). DTs novas nascem nos dois registries no mesmo ato (§7.2-b).
3. Arquivar o par em `docs/work/done/` **somente** com as 3 portas atravessadas e nenhuma `DT-VALIDATION-RUNTIME-PENDING-*` ativa; caso contrário — e só por itens de juízo ou `aguarda degrau 4`, nunca por build, deploy ou git — nota `**Status (AAAA-MM-DD):** parcial — <os itens>. Move para done/ após <gatilho>.`
4. Se algum `.md` de `docs/` nasceu/moveu/renomeou: `npm run gen:index`; sempre: `npm run lint:docs` → exit 0.

## FASE 5 — RELATÓRIO FINAL (formato do §10.4)

Uma única mensagem: linha-resumo (`ETAPAs 0–N+1 concluídas · F findings · D DTs novas · R resolvidas`); arquivos tocados (caminho + linhas); confirmação da tabela de findings preenchida NO PROMPT; as 3 portas com evidência real (greps verdes, suíte com exit code + contagens, runtime com comando + output observado ou a DT pendente completa); estado do par (arquivado ou parcial + gatilho); nenhuma operação git executada nem proposta.

## O que esta skill NÃO faz

- Não redige nem re-desenha o PROMPT — isso é `/new-prompt`; ambiguidade de desenho volta ao operador (§10.2).
- Não fecha DT avulsa — handoff para `/close-dt`.
- Não executa operações git — commit/branch/push/PR/merge são atos exclusivos do operador humano (§7.2).
- Não deixa build, deploy ou sonda para o operador — são passos da FASE 3, item 6.
- Não arquiva par com `DT-VALIDATION-RUNTIME-PENDING` ativa (§7).
