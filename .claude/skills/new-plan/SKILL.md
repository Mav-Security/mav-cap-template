---
name: new-plan
description: Cria um PLAN novo em docs/work/ copiando literalmente o TEMPLATE_PLAN.md e guiando o preenchimento pelas seções do PLAN_GUIDE.md.
---

# /new-plan — criar um PLAN a partir do template

Copia `docs/process/templates/TEMPLATE_PLAN.md` para `docs/work/PLAN_<DOMINIO>_<SLUG>.md` e conduz o preenchimento seção a seção conforme o [PLAN_GUIDE.md](../../../docs/process/PLAN_GUIDE.md) — nunca recrie a estrutura de memória.

## Entradas exigidas

Peça ao operador (ou extraia do pedido) antes de criar qualquer arquivo:

1. `<DOMINIO>` — módulo/área da mudança, em CAIXA_ALTA; `<SLUG>` — escopo curto, em CAIXA_ALTA_COM_UNDERSCORES. Nomenclatura do par: [docs/work/README.md](../../../docs/work/README.md) §2 — o sufixo `<DOMINIO>_<SLUG>` será idêntico no futuro PROMPT.
2. O problema e o objetivo em 1–3 frases (viram o TL;DR).

## Passos

1. **Confirmar que um PLAN é cabível** — critérios do PLAN_GUIDE §2 ("Quando criar (e quando não)"). Mudança trivial e localizada não gera PLAN. Se houver decisão **estrutural** (banco, topologia de repositórios, contrato duradouro), crie primeiro o ADR com `/new-adr` — o PLAN referencia o ADR, nunca contém a decisão (PLAN_GUIDE §2).
2. **Decidir onde o PLAN mora** — pelo [acordo de entrega](../../../docs/process/ACORDO_DE_ENTREGA.md) §1: trabalho de uma frente fica neste repositório, com `TEMPLATE_PLAN.md`; trabalho com mais de uma frente vira PLAN de coordenação no repositório de planejamento, com `TEMPLATE_PLAN_COORDENACAO.md`, e cada frente recebe o seu PLAN ou só o PROMPT (acordo §4).
3. **Verificar colisão de nome:**

   ```bash
   ls docs/work/PLAN_<DOMINIO>_<SLUG>.md
   ls docs/work/done/PLAN_<DOMINIO>_<SLUG>.md
   ```

   Os dois comandos devem **falhar** (arquivo inexistente). Qualquer um existente → abortar e alinhar outro sufixo com o operador.
4. **Copiar o template literalmente** — `docs/process/templates/TEMPLATE_PLAN.md` → `docs/work/PLAN_<DOMINIO>_<SLUG>.md`. Proibido redigitar o esqueleto de memória: a cópia garante que nenhuma seção obrigatória se perde.
5. **Aparar o cabeçalho do template:** apagar do título `# TEMPLATE — PLAN` até a linha `─────` (instrução "COMO USAR" do próprio template) e apagar os comentários `<!-- ... -->` de instrução conforme for preenchendo.
6. **Preencher na ordem, aplicando a regra de cada seção:**

   | Seção do arquivo novo | Regra normativa (PLAN_GUIDE) |
   |---|---|
   | Cabeçalho (`TL;DR`, `Status`, `Responsável`, `Coordenação`, `Dependências`, `Escopo`, `Arquivos afetados`) | §3.1 — todos os campos obrigatórios; nasce com `Status: Planejamento`; `Responsável` e `Coordenação` pelo acordo §2 |
   | `## 0. Premissas — decisões já tomadas` | §3.2 — P1..Pn fechadas; premissa herdada errada → subseção 0.1 com a evidência (`grep`/`ls`) |
   | `## 1. Contexto` | §3.3 — estado atual com arquivo:linha → problema específico → objetivo **verificável** |
   | `## 2. Modelo de dados` | §3.4 — cada recurso marcado **EXISTENTE** ou **NOVA (criada neste PLAN)**; sem schema change → declarar "**Sem schema change.**" |
   | `## 3. Arquitetura — decisões` | §3.5 — opções rejeitadas com justificativa; §3.9 — tabela de corrida obrigatória se um caminho novo alcança linhas de caminho existente ("verbo sem número é proibido") |
   | `## 4. Implementação` | §3.6 — antes/depois com localização; função nova completa |
   | `## 5. Testes` | §3.7 — tabela com IDs estáveis (happy/guard/fallback/retrocompat); §3.8 — cadeia de observação com ≥1 elo SQL bruto quando há efeito visível com persistência |
   | `## 6. Riscos` | §3.10 — todo risco com mitigação |
   | `## 7. Checklist` | §3.11 — cada item verificável por grep/comando; gap fechado exige arquivo:linha da guarda **E** do call site |
   | `## 8. Ordem de execução` | §3.12 — só arquivos de código/teste/doc; commit/PR/merge nunca são etapa |
   | `## 9. Frontend — app UI5` | §4 — manter só se a mudança inclui app UI5 (posicionamento, integração, UX com ASCII, roles); senão apagar a seção inteira |
   | `## 10. Capacidade de IA` | §4b — manter só se a mudança cria ou altera capacidade de IA (prompt, modelo, parâmetro, operação, contexto, canal); as cinco premissas de adequação vão na seção 0; ficha de capacidade nova nasce com `/new-ai-capability`, ficha de capacidade existente é editada diretamente; senão apagar a seção inteira |
   | `## 11. Contrato da frente` | Acordo §3 — manter só com coordenação ou executor de fora do time interno; senão apagar a seção inteira |

   Seção não aplicável: apagar **declarando a omissão em 1 linha** (ex.: "Sem schema change") — nunca em silêncio (PLAN_GUIDE §3).
7. **Rodar o grep validador** (PLAN_GUIDE §3.4): para cada entidade citada, `grep -n "entity <Nome>" db/schema.cds`. Zero matches sem a marca **NOVA (criada neste PLAN)** = corrigir o PLAN antes de seguir.
8. **Autorrevisão:** percorrer item a item o "## 9. Checklist de revisão do PLAN" do PLAN_GUIDE. Estimativa acima do alvo de 300–700 linhas de código → decidir portfólio pelo §6 e documentar a decisão no PLAN master (§6.4).
9. **Validações finais (todas devem passar):**
   - `grep -c "TEMPLATE — PLAN" docs/work/PLAN_<DOMINIO>_<SLUG>.md` → `0` (cabeçalho do template removido).
   - `grep -n "Status:" docs/work/PLAN_<DOMINIO>_<SLUG>.md` → contém `Planejamento`.
   - `grep -niE "\b(commit|push|merge|pull request)\b" docs/work/PLAN_<DOMINIO>_<SLUG>.md` — revisar cada hit: referência **prescritiva** a git é proibida (PLAN_GUIDE §5.4); descritiva é tolerada.
   - PLAN com a seção de capacidade de IA: `ls docs/ai/FICHA_<ID>.md` → existe, e o PLAN a referencia por link.
   - `npm run gen:index` e depois `npm run lint:docs` → exit 0 (o INDEX é gerado, nunca editado à mão).
10. **Entregar para revisão humana.** O `Status` só muda para `Planejado` por decisão do revisor humano; o PROMPT é derivado depois com `/new-prompt` (PLAN_GUIDE §7).

## O que esta skill NÃO faz

- Não cria o PROMPT — use `/new-prompt` após o PLAN ser aprovado.
- Não executa operações git — commit/branch/PR são atos exclusivos do operador humano, fora de PLAN/PROMPT.
