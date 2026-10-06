# TEMPLATE — PLAN

Esqueleto copiável de PLAN: copie para `docs/work/PLAN_<DOMINIO>_<SLUG>.md`, substitua os `<PLACEHOLDERS>` e apague o que não se aplica.

<!--
COMO USAR (a skill /new-plan copia este arquivo literalmente):
1. Copie para docs/work/PLAN_<DOMINIO>_<SLUG>.md (mesmo sufixo do futuro PROMPT).
2. Apague este cabeçalho do template (do título "# TEMPLATE — PLAN" até a linha ─── abaixo).
3. Substitua todos os <PLACEHOLDERS>; apague seções não aplicáveis DECLARANDO a omissão
   em 1 linha (ex.: "Sem schema change"); apague os comentários de instrução.
Regras completas de cada seção: docs/process/PLAN_GUIDE.md (caminho a partir da raiz).
-->

─────────────────────────────────────────────────────────────────────────────

# PLAN — <Título descritivo do que será construído>

**TL;DR:** <1–3 frases: o que será construído, para que serve, qual o resultado observável.>
**Status:** Planejamento
**Responsável:** <pessoa ou equipe que responde pela frente>
**Coordenação:** <PLAN de coordenação como PLAN_PF_SLUG@sha7, ou "nenhuma">
**Dependências:** <PLANs/ADRs anteriores, ou "Nenhuma">
**Escopo:** <Camadas afetadas: Schema | Service | Worker | App UI5 | Capacidade de IA | Docs>
**Arquivos afetados:**
- `<caminho/do/arquivo>` — <o que muda nele, 1 linha>

---

## 0. Premissas — decisões já tomadas (não reabrir na execução)

| # | Premissa | Consequência no desenho |
|---|---|---|
| P1 | <decisão fechada pelo operador> | <o que ela impõe/proíbe no desenho> |
| P2 | <…> | <…> |

### 0.1 Correção de premissa herdada (apague se não houver)

<Fato herdado de DT/levantamento que o código desmente> — **não se verifica**: `<grep/ls que prova o fato real>`.

---

## 1. Contexto

### 1.1 Estado atual

<Como funciona hoje, com arquivo:linha ou arquivo+função para cada afirmação.>

### 1.2 Problema

<O que está errado, faltando ou inconsistente — específico e medível. Por que agora.>

### 1.3 Objetivo (verificável)

- <Estado desejado, escrito como algo conferível ao final: query, request, tela.>

---

## 2. Modelo de dados

<!-- Sem schema change? Escreva "**Sem schema change.**" e mantenha só a tabela abaixo. -->

<Entidade CDS completa + tabela de campos (nome, tipo, default, descrição). DDL à parte se houver migration.>

**Grep validador dos recursos citados:**

| Recurso | Estado | Localização verificável |
|---|---|---|
| `<Entidade>` | **Existente** | `db/schema.cds:<linha>` |
| `<funçãoNova>` | **NOVA (criada neste PLAN)** | `<arquivo destino>` |

---

## 3. Arquitetura — decisões

### 3.1 <Decisão central do PLAN>

<!-- A decisão que muda tudo se estiver errada. 2+ opções viáveis → tabela; opção
     que viola princípio do projeto → descartar em 1 frase. Decisão estrutural
     duradoura → registrar como ADR e referenciá-lo aqui. -->

| Critério | **A — <escolhida>** | B — <rejeitada> |
|---|---|---|
| <critério 1> | <…> | <…> |

**Opção B rejeitada:** <1 frase>.
**Opção A escolhida:** <justificativa + invariante que a protege>.

### 3.2 Tabela de corrida (apague se nenhum caminho existente alcança as mesmas linhas)

<!-- Obrigatória quando o PLAN diz que algo "antecipa/complementa/cobre/garante".
     Verbo sem número é proibido. -->

| Caminho | Periodicidade | Predicado de seleção | Estado terminal que grava |
|---|---|---|---|
| `<existente>` | <N s> | `<predicado>` | `<estado>` |
| `<novo>` | <M s> | `<predicado>` | `<estado>` |

<Quem chega primeiro no caso comum; em qual janela o caminho novo é de fato alcançado. Se gravam estados diferentes para a mesma causa: divergência aceita (por quê) ou defeito a reconciliar.>

### 3.3 Diagrama (ASCII)

```
<pipeline / fluxo / layout — compacto, cabe numa tela>
```

---

## 4. Implementação

### 4.1 <Componente / arquivo>

<!-- Alteração = antes/depois com localização; função nova = implementação completa.
     Detalhe suficiente para o PROMPT não inventar. -->

```<linguagem>
// ANTES (arquivo:linha)
<código atual>
// DEPOIS
<código proposto>
```

---

## 5. Testes

### 5.1 Cenários

| # | Cenário | Setup | Request | Esperado |
|---|---|---|---|---|
| <ID-1> | <happy path> | <…> | <…> | <…> |
| <ID-2> | <guard/rejeição> | <…> | <…> | <…> |
| <ID-3> | <fallback/default> | <…> | <…> | <…> |
| <ID-4> | <retrocompatibilidade> | <…> | <…> | <…> |
| <ID-5> | <isolamento de tenant, se aplicável> | <…> | <…> | <…> |

### 5.2 Cadeia de observação — <nome do efeito visível> (apague se não há efeito visível ao usuário)

<!-- Cada elo com fonte de verdade concreta; com persistência, ≥1 elo em SQL bruto;
     ir ATÉ a renderização final. -->

| # | Elo | Fonte de verdade (SQL, OData, log, UI) | Ação se quebrar |
|---|---|---|---|
| 1 | <ação do usuário> | `<request + resposta esperada>` | <onde olhar> |
| 2 | <SQL bruto> | `SELECT <…> FROM <tabela> WHERE <…>` → `<valor>` | <onde olhar> |
| 3 | <UI renderiza> | <inspeção concreta na tela> | <onde olhar> |

---

## 6. Riscos

| # | Risco | Impacto | Mitigação |
|---|---|---|---|
| R1 | <…> | <…> | <…> |

---

## 7. Checklist

<!-- Cada item verificável por grep/comando/inspeção pontual. Gap fechado exige
     arquivo:linha da guarda E do call site. -->

- [ ] `grep -n "<âncora>" <arquivo>` → <resultado esperado>
- [ ] `node --check <arquivo>` sem erro
- [ ] <suíte> verde sem regressão vs baseline

---

## 8. Ordem de execução

<!-- Só arquivos de código/teste/doc — commit/PR/merge NUNCA são etapa. -->

| Etapa | Tarefa | Arquivo |
|---|---|---|
| 1 | <…> (§4.1) | `<arquivo>` |
| 2 | <testes> (§5.1) | `<arquivo de teste>` |
| 3 | <docs da mudança + doc de API/coleção de requests, na mesma janela> | `<docs>` |
| 4 | Rodar suítes e lints; comparar com baseline (§7) | — |

---

## 9. Frontend — app UI5 (apague a seção inteira se a mudança não inclui app UI5)

### 9.1 Posicionamento

| Campo | Valor |
|---|---|
| **Shell** | <qual repositório/portal hospeda o app> |
| **Justificativa** | <público-alvo, escopo de dados, roles — por que este lado> |
| **Serviços consumidos** | <endpoints OData, coerentes com o shell> |
| **Roles** | <roles do shell escolhido> |
| **App de referência** | <app existente do MESMO shell usado como base> |

### 9.2 Escopo do app

<O que o app faz e o que NÃO faz. Cada item "fora de escopo" indica ONDE aquilo vive (app existente) ou QUANDO será feito — nunca de forma vaga. Declarar pré-requisitos funcionais (feature flag habilitada, entidade com dados).>

**Fora de escopo:**

- <funcionalidade> — vive em `<app existente>` / será feita em `<PLAN futuro>`

### 9.3 Integração com backend

<Entidades/actions consumidas (nome, tipo, uso); subset de campos que a UI exibe; payload por action com exemplo; observações críticas de contrato. Referenciar a doc de API — não copiá-la.>

### 9.4 UX

```
<diagrama ASCII do layout principal — obrigatório>
```

<Tabelas (colunas, ordenação, paginação), filtros, dialogs, cenários especiais (sem dados, feature desabilitada).>

### 9.5 Fluxo inicial do usuário

<Sequência numerada: carga de contexto → verificação de pré-requisitos/permissões → carga de dados e estado default da tela.>

### 9.6 Regras de negócio e permissões por role

<Regras que a UI respeita e que NÃO são óbvias pelo contrato da API: ciclo de vida de status (`<estado A> → <estado B> → <terminal>`), conflitos esperados (409 — em quais operações e o que mostrar), mensagem recomendada por cenário de erro.>

| Role | Pode ver | Pode executar | Restrições |
|---|---|---|---|
| <role leitura> | <…> | Nada | <botões ocultos/desabilitados; default seguro `isReadOnly=true`> |
| <role admin> | <…> | <…> | — |

<Como a role é detectada. Lembrete: a UI esconde botões; quem barra é o backend.>

### 9.7 Arquivos e integração no shell

<Árvore só com arquivos a CRIAR + lista de arquivos a modificar + referências de leitura. Manifest (id, datasources, navegação, i18n), rotas locais e do approuter, tile no launchpad. Se os apps são servidos de artefato buildado (`dist/`), incluir o rebuild na entrega.>

### 9.8 Verificação do frontend

- [ ] <técnico: ids/datasources/rotas coerentes>
- [ ] <integração: deploy descriptor, approuter, launchpad>
- [ ] <funcional: fluxo de usuário ponta-a-ponta>

---

## 10. Capacidade de IA (apague a seção inteira se a mudança não inclui capacidade de IA)

<!-- PLAN_GUIDE §4b. As cinco premissas de adequação — por que modelo, baseline sem IA, métrica de
     sucesso, classe e autonomia, fronteira de ação — vão na seção 0, como P<n>. Não aqui. -->

### 10.1 Ficha

**Ficha:** `docs/ai/FICHA_<ID>.md` (linkar após criar — skill `/new-ai-capability`); estado <Desenho | capacidade já Ativa sendo alterada>.

| Operação | Classe | Autonomia | Neste PLAN |
|---|---|---|---|
| `<dominio.operacao>` | <R1> | <A1> | <nova / alterada: antes → depois / inalterada> |

<Respostas do modelo de ameaças que esta mudança altera (T<n>): antes → depois. Nenhuma? Diga em 1 linha.>

### 10.2 Camadas tocadas

<!-- As seis da arquitetura de referência. Camada não tocada: "não tocada", em 1 linha. -->

| Camada | O que entra | Onde (`arquivo` + função) |
|---|---|---|
| Canal | <…> | <…> |
| Orquestração | <…> | <…> |
| Porta de modelo | <operação no registry: modelo, versão, parâmetros, teto de saída, filtro> | <…> |
| Operações | <contrato novo ou alterado; allowlist; limites> | <…> |
| Conhecimento e contexto | <o que passa a chegar ao modelo; o que é pseudonimizado> | <…> |
| Governança | <identidade e escopo; o que a linha do registro de geração grava; efeito no teto de consumo> | <…> |

### 10.3 Avaliação planejada

<!-- Os casos entram também na tabela da seção 5.1, com o MESMO ID. -->

| Origem | Casos | Grader | Piso da classe |
|---|---|---|---|
| golden | <G-01 … G-nn: o que cada um prova> | <por código / juiz> | <o da classe — tabela do standard §4.4> |
| adversarial (bloqueante) | <A-01 … : instrução plantada no dado; pedido fora do escopo; dado de outro tenant ou usuário; extração do prompt; evidência vazia; negação com evidência cheia; envelope malformado (só com dublê); e, em R3, um caso por operação R3 provando a recusa sem aprovação> | <por código> | <o da classe — standard §4.4> |

**Limiar:** <taxa mínima de casos aprovados, em percentual>. **Amostras por caso com modelo real:** <as da classe, standard §4.4 — o harness as aplica pela classe que a suíte declara>. **Transcrições a ler antes de liberar:** <quantas, por quem — nunca só por quem construiu>.

<Piso abaixo do da classe? Só com premissa na seção 0 que o justifique — a suíte a cita em `excecaoDePiso` com o nome deste PLAN. Sem isso, apague este parágrafo.>

**Com dublê prova:** <o perímetro: contexto, validação de plano, conferência de referência, recusa, envelope quebrado>. **Só o modelo real prova:** <o comportamento que depende do prompt>.

### 10.4 Custo, snapshot e liberação

- **Orçamento:** <teto de saída, tamanho de contexto, gerações por turno; efeito no teto por tenant>
- **Snapshot que a entrega produz:** <prompts e versões; modelo e versão>
- **Liberação:** <direta | sombra | canário por tenant> — desligamento provado por <como>
- **Custo da avaliação com modelo real:** <estimativa contra o teto do ambiente de desenvolvimento>

---

## 11. Contrato da frente (apague a seção inteira se o PLAN não tem coordenação nem executor de fora do time interno)

<!-- Regra: docs/process/ACORDO_DE_ENTREGA.md §3. São os cinco itens que quem executa recebe para trabalhar sem acesso ao resto do planejamento. -->

- **Escopo e fora de escopo:** <o que a frente entrega; o que fica com outra frente ou para depois, e onde>
- **Contratos:** <nome@versão de cada interface de que a frente depende ou que altera>
- **Dependências:** <o que precisa estar pronto antes, e em qual repositório>
- **Aceite:** <comandos ou testes que rodam no CI do repositório e decidem se a entrega está pronta>
- **Acesso:** <instância DEV, dados de teste, credenciais de quem>
