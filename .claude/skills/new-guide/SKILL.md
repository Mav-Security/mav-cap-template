---
name: new-guide
description: Cria um guia-receita novo na pasta do domínio copiando o esqueleto do TEMPLATE_GUIDE.md e respeitando o contrato editorial da pasta.
---

# /new-guide — criar um guia-receita a partir do template

Copia o esqueleto de `docs/process/templates/TEMPLATE_GUIDE.md` para `docs/<pasta-do-domínio>/GUIDE_<TEMA>.md` e conduz o preenchimento das seções fixas — guia-receita é **referência reutilizável** para um ponto de extensão previsto, não plano de execução.

## Entradas exigidas

1. **Pasta do domínio** onde o guia vai viver (ex.: `docs/runtime/`, `docs/api/`, `docs/operations/`).
2. **Tema** da receita (ex. fictício: adicionar novo provedor de integração) → nome do arquivo `GUIDE_<TEMA>.md` em SCREAMING_SNAKE_CASE (instrução "Como usar" do próprio template).

## Passos

1. **Confirmar que é um guia-receita, não um PLAN:** se o pedido é uma implementação concreta e datada, o artefato correto é o par PLAN/PROMPT (`/new-plan`) — o guia-receita é insumo dele ([TEMPLATE_GUIDE.md](../../../docs/process/templates/TEMPLATE_GUIDE.md), "Como usar", item 3).
2. **Ler o contrato editorial da pasta de destino**, se existir (`docs/api/guide.md`, `docs/runtime/guide.md`): estrutura obrigatória, nomenclatura e checklist de qualidade dos docs-filhos valem para o guia novo. Conflito entre o contrato da pasta e o esqueleto genérico → o contrato da pasta vence.
3. **Verificar colisão de nome:** `ls docs/<pasta>/GUIDE_<TEMA>.md` deve falhar (arquivo inexistente).
4. **Copiar o esqueleto:** tudo entre os marcadores `INÍCIO DO ESQUELETO` e `FIM DO ESQUELETO` de `docs/process/templates/TEMPLATE_GUIDE.md` para `docs/<pasta>/GUIDE_<TEMA>.md`. Substituir os `<PLACEHOLDERS>` e apagar os comentários `<!-- ... -->` de instrução. Proibido redigitar a estrutura de memória.
5. **Preencher as seções fixas do esqueleto:**

   | Seção | O que exige |
   |---|---|
   | Cabeçalho (`# GUIDE — <Título>` + Tipo/Audiência/Última revisão) | Título + campos preenchidos; `Última revisão` = data de hoje (AAAA-MM-DD) |
   | `## 0. Sobre este documento` | 2–4 frases: o que a receita permite, qual ponto de extensão usa, quais documentos alimenta |
   | `## 1. O que muda e o que NÃO muda` | Tabela de camadas com intervenção `Nenhuma`/`Extensão`/`Novo arquivo` — "Nenhuma" delimita o ponto de extensão; violá-la exige ADR |
   | `## 2. Contrato` | Assinatura/interface que TODA implementação respeita, em bloco de código comentado |
   | `## 3. Receita de implementação` | Etapas numeradas com `**Arquivos:**` e validação por etapa; a etapa de documentar é obrigatória |
   | `## 4. Checklist de validação` | Itens verificáveis, **sempre ≥1 item de runtime com comando e output esperado**; último item é sempre `- [ ] O documento pode ser lido isoladamente por uma IA.` |
   | `## 5. Anti-padrões (não faça)` | Tabela anti-padrão → consequência → alternativa |
   | `## 6. Fontes normativas` | Links relativos para guia editorial da pasta, ADR/arquitetura e arquivos-fonte canônicos |

6. **Aplicar as convenções de escrita do repositório:** título `#` + parágrafo-resumo de 1 frase logo abaixo (o `docs/INDEX.md` é gerado disso); links markdown relativos e resolvíveis; nenhum conteúdo específico de outro projeto.
7. **Validações finais (todas devem passar):**
   - `grep -c "INÍCIO DO ESQUELETO\|FIM DO ESQUELETO" docs/<pasta>/GUIDE_<TEMA>.md` → `0` (marcadores do template não vieram junto).
   - `grep -c "<PLACEHOLDER\|<Título\|<caminho" docs/<pasta>/GUIDE_<TEMA>.md` → `0` (sem placeholder residual).
   - Checklist da §4 do guia novo contém ≥1 item de runtime com comando + output esperado e termina com `- [ ] O documento pode ser lido isoladamente por uma IA.`.
   - `npm run gen:index` e depois `npm run lint:docs` → exit 0.

## O que esta skill NÃO faz

- Não implementa a receita — implementação concreta nasce como par PLAN/PROMPT que usa o guia como insumo.
- Não altera camadas marcadas "Nenhuma" em guias existentes — isso é decisão arquitetural (ADR).
- Não executa operações git.
