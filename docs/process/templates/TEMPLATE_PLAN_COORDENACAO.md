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
