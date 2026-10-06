# TEMPLATE — Ficha de capacidade de IA

Esqueleto copiável da ficha de uma capacidade de IA: copie para `docs/ai/FICHA_<ID>.md`, substitua os `<PLACEHOLDERS>` e avance o campo Estado conforme a capacidade atravessa os portões.

<!--
COMO USAR (a skill /new-ai-capability copia este arquivo literalmente):
1. Copie para docs/ai/FICHA_<ID>.md — <ID> em CAIXA_ALTA, o mesmo do campo **ID**.
2. Apague este cabeçalho do template (do título "# TEMPLATE — Ficha de capacidade de IA" até a linha ─── abaixo).
3. Em Desenho e Construção a guarda cobra o DESENHO COMPLETO: cabeçalho válido, seção 2 (operações
   dentro da matriz), seção 7 (as doze ameaças respondidas) e seção 4 (modelo escolhido); preencha
   também 1 e 6, que são do PLAN. Os demais <PLACEHOLDERS> caem quando a capacidade vai ao ar
   (Sombra em diante) — aí não pode restar nenhum, nem dentro de crase.
4. NÃO renumere seções, NÃO renomeie campos do cabeçalho nem colunas de tabela: a guarda
   scripts/check-ai-capacidades.js acha as seções pelo número, e campos e colunas pelo nome.
   Acrescente linhas, não colunas — e uma tabela só por seção.
5. Depois de criar ou alterar a ficha: npm run gen:ai (regenera o inventário), npm run gen:index
   (se o arquivo é novo) e npm run lint:docs.
Regras completas: docs/standards/ai-capabilities.md e docs/ai/README.md (caminhos a partir da raiz).
-->

─────────────────────────────────────────────────────────────────────────────

# Ficha de capacidade de IA — <Nome da capacidade>

<Resumo em 1 frase: o que a capacidade entrega e a quem.>

**ID:** <ID_EM_CAIXA_ALTA>
**Estado:** Desenho
**Dono:** <pessoa ou papel que responde pela capacidade>
**Classe de risco:** <R1 | R2 | R3 — a maior entre as operações da seção 2>
**Autonomia máxima:** <A0 | A1 | A2 | A3 — a maior entre as operações da seção 2>
**Segundo plano:** não
**Canais:** <tela do produto | copiloto | job | agente externo | MCP>
**Snapshot vigente:** nenhum
**Suíte de avaliação:** `test/evals/test-eval-<id>.js`
**Última avaliação:** nenhuma
**PLAN de origem:** <link relativo para o PLAN que criou a capacidade>

<!-- Estado: Desenho → Construção → (Sombra → Canário, obrigatórios em R3) → Ativa, conforme a classe — docs/ai/README.md §3;
     Desligada quando o desligamento está acionado. Capacidade no ar que recebe mudança fica no estado em que está.
     Segundo plano: "sim — <quota>, <prazo de validade>, <como desliga>" quando alguma operação é A3.
     Suíte de avaliação: o nome sai do ID — minúsculas, hífen no lugar do sublinhado; a irmã
     test-eval-<id>-modelo.js também tem de existir.
     Última avaliação: cole, sem alterar, a linha que a suíte de modelo real imprime ("Linha para a ficha"). -->

---

## 1. Propósito e limites

**Resultado que entrega:** <o que o usuário ou processo recebe>
**Métrica de sucesso:** <medida observável e o valor que conta como sucesso>
**Baseline sem IA:** <como o mesmo resultado é obtido sem modelo, e quanto custa>
**Por que modelo:** <o que o degrau mais simples — código determinístico — não resolve>
**O que não faz:** <limites explícitos; cada um diz onde aquilo vive ou que é proibido>
**Fronteira de ação:** <sistemas em que age | sistemas que só lê — e onde a leitura-somente é garantida>

---

## 2. Operações

<!-- Uma linha por operação do registry. Classe e autonomia conforme ai-capabilities §4;
     operação R3 só admite A0 ou A2. O identificador é o mesmo do código. -->

| Operação | O que faz | Classe | Autonomia | Reversão | Idempotência | Identidade e escopo |
|---|---|---|---|---|---|---|
| `<dominio.operacao>` | <entrada → saída, em 1 frase> | <R1> | <A1> | <n/a — só leitura / como se desfaz> | <chave e o que é conferido no retry> | <escopo do usuário do turno / identidade técnica e dono> |

---

## 3. Contexto e dados

### 3.1 O que chega ao modelo

<Por fonte: quais campos entram (allowlist), o que é pseudonimizado antes, o teto de tamanho e o critério de corte. O que NÃO é pseudonimizado fica dito aqui.>

### 3.2 O que a capacidade persiste

<!-- Toda capacidade persiste ao menos o registro de geração. "Dado pessoal": "sim — <anotação aplicada>"
     ou "não — <motivo>". -->

| Entidade | Conteúdo | Dado pessoal | Retenção | Isolamento |
|---|---|---|---|---|
| `<Entidade>` | <o que guarda> | <sim — anotação de dado pessoal aplicada e provada em runtime> | <prazo e quem executa a limpeza> | <por tenant: como> |

### 3.3 Provedor

**Onde a inferência roda:** <serviço, região>
**Guarda e uso dos dados pelo provedor:** <o que o contrato diz — conferido em <AAAA-MM-DD>>

---

## 4. Modelo

<!-- Espelha o registry do código. Versão pinada; parâmetro que fica no default do provedor é declarado como tal. -->

| Operação | Modelo | Versão | Parâmetros | Teto de saída | Filtro de conteúdo | Motivo da escolha |
|---|---|---|---|---|---|---|
| `<dominio.operacao>` | <modelo> | <versão pinada> | <temperatura e demais; "default do provedor — motivo"> | <tokens> | <perfil / desligado — motivo> | <por que este modelo para esta tarefa> |

**Revisão do modelo prevista para:** <AAAA-MM-DD — ou o evento que a dispara>
**Fallback:** <modelo alternativo por operação, ou "nenhum — motivo">

---

## 5. Prompts

<!-- Um arquivo por par (id, versão) em srv/ai/prompts/<id-do-prompt>.v<N>.md. Publicado não muda: texto novo
     é versão nova. Uma versão por linha — a que está em uso; versão antiga sai da tabela quando sai do call site. -->

| Prompt | Versão | Operação |
|---|---|---|
| `<id-do-prompt>` | v1 | `<dominio.operacao>` |

---

## 6. Avaliação

**Casos:** `test/evals/casos/<id>.jsonl` — <n> golden, <n> adversariais, <n> de produção
**Graders:** <os que conferem por código; juiz por modelo, se houver, com a concordância mínima>
**Limiar:** <taxa mínima de casos aprovados, em percentual — ex.: 90%; adversariais são bloqueantes>
**Amostras por caso com modelo real:** <o número da classe, tabela §4.4 do standard — ou o maior que a suíte declara>
**Transcrições lidas antes de liberar:** <quantas, por quem — nunca só por quem construiu>

---

## 7. Modelo de ameaças

<!-- Doze perguntas, todas respondidas. "Aplica": sim ou não. "Resposta": com "sim", a mitigação e a
     evidência (arquivo, caso de suíte); com "não", o motivo. T1–T10 seguem o OWASP Top 10 for Agentic
     Applications; T11 e T12 vêm do OWASP Top 10 for LLM Applications. -->

| # | Ameaça | Aplica | Resposta |
|---|---|---|---|
| T1 | Sequestro de objetivo por conteúdo: texto de usuário, registro, documento ou resposta de ferramenta que muda o que a capacidade faz | <sim> | <o que delimita o dado; caso adversarial que prova> |
| T2 | Uso indevido de operação ou ferramenta: argumento hostil ou encadeamento que produz dano | <sim> | <onde o argumento é validado; allowlist; limites> |
| T3 | Abuso de identidade e privilégio: a capacidade alcança mais do que o usuário do turno alcançaria | <sim> | <identidade de cada operação; teste de escopo> |
| T4 | Cadeia de suprimentos: modelo, biblioteca, servidor de ferramentas ou base de terceiro | <sim> | <o que entra, em que versão, e como é atualizado> |
| T5 | Execução inesperada e saída tratada como confiável: saída que vira consulta, comando, marcação ou código | <sim> | <destinos da saída e a validação ou o escape em cada um> |
| T6 | Envenenamento de memória, contexto ou base de recuperação | <sim> | <quem escreve no que a capacidade lê depois, e com que controle> |
| T7 | Comunicação insegura entre agentes e canais: chamador não autenticado, mensagem de outro agente tratada como instrução | <não> | <motivo — ou autenticação do canal e tratamento da mensagem como dado> |
| T8 | Falha em cascata e consumo sem limite | <sim> | <limites por chamada, turno, execução e tenant; comportamento com a porta de modelo fora> |
| T9 | Confiança indevida do humano e desinformação | <sim> | <o que a interface mostra para conferir: fontes, truncamento, base ausente> |
| T10 | Ação fora de controle: capacidade que segue agindo sem quem a detenha | <sim> | <desligamento, registro de cada ação, reversão> |
| T11 | Vazamento de dado sensível, entre tenants ou entre usuários | <sim> | <filtro de escopo em contexto, cache, recuperação e registro; caso que prova> |
| T12 | Vazamento do prompt de sistema | <sim> | <o prompt não contém segredo nem regra sigilosa; caso de extração> |

---

## 8. Operação

**Desligamento:** <configuração que desliga, sem deploy, e como foi provado — é o ato de emergência>
**Reversão:** <como voltar ao conteúdo de um snapshot anterior — entra no histórico como snapshot novo, avaliado>
**Orçamento:** <teto por tenant e por operação; alerta antes do teto; o que degrada e como>
**Painel:** <onde ler volume, latência, erro e bloqueio, consumo, intervenção humana e qualidade amostrada>
**Amostra humana:** <cadência da classe, quem anota, onde as reprovações viram caso>
**Revisão periódica:** <data da última e da próxima; achados, se houve>

---

## 9. Conformidade

| Referência | Pergunta | Resposta |
|---|---|---|
| LGPD | Dados pessoais tratados, base legal e transferência internacional pelo provedor | <resposta> |
| LGPD | Como o titular exerce acesso e eliminação sobre conversas e registros de geração | <resposta> |
| LGPD | Há decisão unicamente automatizada que afete o titular? | <não — a capacidade é R1 / sim — como se pede revisão humana> |
| Regulação europeia de IA | O uso cai em categoria de alto risco? Como a transparência ao usuário é atendida? | <resposta> |
| ISO/IEC 42001 | Exigido por algum cliente? | <não aplicável / controle correspondente> |

---

## 10. Histórico de snapshots

<!-- Uma linha por liberação. Mudou prompt, modelo, parâmetro, contrato de operação ou conhecimento: snapshot
     novo, com avaliação nova. A última linha é o snapshot vigente do cabeçalho, e a guarda confere que ela
     cita cada prompt da seção 5 (id.vN) e o modelo com a versão da seção 4. -->

| Snapshot | Data | Prompts | Modelo | Operações e conhecimento | Avaliação que liberou | Motivo |
|---|---|---|---|---|---|---|
| <S1> | <AAAA-MM-DD> | <id.vN, …> | <modelo e versão> | <versão dos contratos; identidade da base recuperável> | <N/M casos (P%) com modelo real> | <primeira liberação / o que mudou> |
