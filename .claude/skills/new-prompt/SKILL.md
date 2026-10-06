---
name: new-prompt
description: Deriva o PROMPT de execução de um PLAN aprovado, copiando o TEMPLATE_PROMPT.md (Formato B) ou seguindo o esqueleto do §4 do PROMPT_GUIDE (Formato A).
---

# /new-prompt — derivar o PROMPT de um PLAN aprovado

Cria `docs/work/PROMPT_<DOMINIO>_<SLUG>.md` (mesmo sufixo do PLAN; na frente que recebe só o PROMPT, o sufixo da frente — pré-condição 1) transformando as decisões do PLAN em instruções executáveis, conforme o [PROMPT_GUIDE.md](../../../docs/process/PROMPT_GUIDE.md) — o PROMPT executa, não re-decide.

## Pré-condições (abortar se qualquer uma falhar)

1. O PLAN de origem existe: `ls docs/work/PLAN_<DOMINIO>_<SLUG>.md`. Frente de uma coordenação que recebe só o PROMPT tem como PLAN o de coordenação, lido no repositório de planejamento e citado na **Ref** por `<id>:caminho` com a versão ([acordo de entrega](../../../docs/process/ACORDO_DE_ENTREGA.md) §4); o sufixo do PROMPT é o da frente.
2. O PLAN está aprovado: `grep -n "Status:" docs/work/PLAN_<DOMINIO>_<SLUG>.md` → `Planejado`; na frente que recebe só o PROMPT, o Status é o do PLAN de coordenação. PLAN em `Planejamento` não gera PROMPT (PLAN_GUIDE §7); em dúvida, devolver ao operador.
3. Não existe PROMPT com o mesmo sufixo em `docs/work/` nem em `docs/work/done/`.
4. Antes de criar um PROMPT-filho/sucessor: se o PROMPT-pai ainda está em `docs/work/` (parcial), **anexar nova ETAPA ao pai** em vez de criar arquivo novo (PROMPT_GUIDE §2.3).

## Passos

1. **Escolher o formato** pela tabela do PROMPT_GUIDE §2 (e §2.1 para escalar A→B):
   - **Formato B (dominante):** arquivos já existem (correção/adequação) OU a entrega cria 2+ componentes / toca 3+ camadas OU há premissa externa a validar antes de codar.
   - **Formato A (texto corrido):** criação do zero com escopo coeso (1 app, 1 serviço, 1 módulo).
   - **Um formato por PROMPT** — nunca misturar os dois no mesmo arquivo.
2. **Formato B — copiar o template:** copiar **tudo a partir da linha horizontal** de `docs/process/templates/TEMPLATE_PROMPT.md` para `docs/work/PROMPT_<DOMINIO>_<SLUG>.md`, substituir os `<placeholders>`, apagar as instruções em citação (`> ...`) e as etapas não aplicáveis, **renumerando** (instrução "Como usar" do próprio template). Proibido redigitar o esqueleto de memória.
3. **Formato A — seguir o esqueleto do PROMPT_GUIDE §4:** frase de abertura → referências → arquivos → `IMPORTANTE` (só invariantes não-óbvios) → grupos numerados em MAIÚSCULAS → `VERIFICAÇÃO FINAL` → `RELATÓRIO FINAL`. Se o PROMPT for alimentado direto a um modelo de IA, embrulhar o conteúdo em bloco ` ```text ` (nota do §4.2).
4. **Preencher transformando decisões do PLAN em instruções imperativas** (sem repetir análises/justificativas — PROMPT_GUIDE §1.1). Para o Formato B, conferir presença e conteúdo de cada bloco do template:
   - Cabeçalho `**Ref:** / **Pré-requisito:** / **Resultado:**` (§3) — Resultado é comportamento observável, não atividade.
   - Seção `## Diretivas de Implementação` com as **7 Diretivas fixas intactas** (§5.1); preencher a Diretiva 7 com o trecho do source da lib externa cujo retorno controla fluxo, ou escrever "Nenhum contrato de lib externa controla fluxo nesta entrega".
   - Seção `## Protocolo de execução` copiada **intacta** do template (bullets 1–8 + referência ao §10) — contrato do executor; não se adapta por entrega.
   - `## ETAPA 0 — Re-validação de premissas` **bloqueadora** (§5.3): grep/ls/cat para **cada** recurso citado; pré-requisito de entrega anterior verificado como **integrado** (`git log`/`git blame`), não só presente.
   - Cada ETAPA com `**Arquivos:**`, sub-passos e `### Validação da Etapa N` dividida em **Estática** e **Runtime** (§5.4). Pelo menos 1 ETAPA declara Runtime com comando concreto + output esperado concreto; etapa sem efeito observável leva `**Runtime:** n/a (only static)` + justificativa de 1 frase.
   - Guarda nova → teste discriminador que falha com a guarda removida; guarda crítica → prova por mutação (§6.7).
   - Endpoint/action/parâmetro **introduzido por este PROMPT** → etapa de doc de API + coleção de requests na mesma entrega, nunca dívida diferida (§6.3); env var nova/alterada → etapa de registro de parâmetros (§6.2).
   - PLAN com a seção de capacidade de IA → manter a ETAPA `Avaliação e snapshot da capacidade de IA` do template (§5.6): casos com os IDs do PLAN, trava conferida, `npm run lint:ai`, suíte com dublê, suíte com modelo real e o bloco de juízo com as transcrições. Prompt novo nasce na ETAPA de código que o consome (arquivo de versão nova, call site, `npm run gen:ai`); capacidade nova tem a mudança de `Desenho` para `Construção` como primeiro item da primeira ETAPA de código; capacidade no ar não muda de estado até a ETAPA de avaliação. Sem capacidade de IA, apagar a etapa e renumerar.
   - `## Resumo de Etapas`, `## FINDINGS E DÍVIDA TÉCNICA` e a última etapa `Sincronização de registries de dívida e arquivamento do par` (§7.2) presentes.
   - Seção `## ATALHO DE VALIDAÇÃO PROFUNDA`: manter **somente** em entrega crítica (persistência transacional, workers, máquina de estados, isolamento de tenant, contrato entre serviços); senão remover (nota do template).
   - Caminhos relativos à raiz deste repositório; nenhuma ETAPA edita outro repositório ([acordo de entrega](../../../docs/process/ACORDO_DE_ENTREGA.md) §5).
5. **Validações finais (todas devem passar):**
   - Formato B: `grep -c "Diretivas de Implementação" <arquivo>` → `1`; `grep -c "ETAPA 0" <arquivo>` → ≥1; `grep -c "FINDINGS E DÍVIDA TÉCNICA" <arquivo>` → ≥1.
   - Formato B: `grep -c "## Protocolo de execução" <arquivo>` → `1`.
   - `grep -n "Runtime" <arquivo>` → pelo menos 1 bloco Runtime com comando + output concretos (nunca só "sem erros").
   - `grep -niE "\b(commit|push|merge|pull request)\b" <arquivo>` — nenhuma etapa/checklist prescreve git (§5.2 e §7.2: git é do operador humano).
   - Autorrevisão pelo "## 9. Checklist de revisão antes de executar" do PROMPT_GUIDE.
   - `npm run gen:index` e depois `npm run lint:docs` → exit 0.

## O que esta skill NÃO faz

- Não executa o PROMPT — ela o redige; a execução é o fluxo da `/run-prompt` (protocolo do PROMPT_GUIDE §10).
- Não fecha dívidas nem arquiva o par — isso é a última etapa do próprio PROMPT (ver `/close-dt` para fechamento avulso de DT).
- Não executa operações git.
