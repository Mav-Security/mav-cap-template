---
name: new-adr
description: Cria um ADR novo com numeração sequencial, copiando o TEMPLATE_ADR.md e atualizando o índice do README de ADRs.
---

# /new-adr — registrar uma decisão de arquitetura

Copia o esqueleto de `docs/architecture/adr/TEMPLATE_ADR.md` para `ADR-NNNN-<slug>.md` com o próximo número livre da sequência e adiciona a linha ao índice do [README.md dos ADRs](../../../docs/architecture/adr/README.md).

## Quando usar

Decisão **estrutural**: difícil de reverter, afeta mais de um módulo/repositório ou define contrato entre partes (banco, topologia de repositórios, framework, tenancy, contrato de API/erro) — critérios no README dos ADRs §2. Regra-mãe: **PLAN referencia ADR, nunca contém a decisão estrutural**.

> **Pedido de "atualizar" um ADR aceito:** ADR aceito é **imutável** (README §4). O caminho correto é criar um ADR **novo** com esta skill e, no antigo, fazer a única alteração permitida: trocar a seção `## Status` para `Substituída por ADR-NNNN` com link para o sucessor. Nunca reutilizar número, nunca apagar ADR.

## Passos

1. **Calcular o próximo número livre** (NNNN, 4 dígitos — README §3):

   ```bash
   node -e "const fs=require('fs');const ns=fs.readdirSync('docs/architecture/adr').map(f=>(/^ADR-(\d{4})-/.exec(f)||[])[1]).filter(Boolean).map(Number);console.log('ADR-'+String((ns.length?Math.max(...ns):0)+1).padStart(4,'0'))"
   ```

   Conferir contra o índice da §5 do README — divergência entre arquivos e índice é defeito a corrigir antes de prosseguir.
2. **Definir o slug** em kebab-case, curto e estável (ex. do template: `ADR-0004-fila-de-eventos.md`).
3. **Copiar o esqueleto:** tudo **abaixo da linha horizontal** de `docs/architecture/adr/TEMPLATE_ADR.md` para `docs/architecture/adr/ADR-NNNN-<slug>.md`. Não copiar as "Instruções rápidas" do topo do template.
4. **Preencher os marcadores, na ordem fixa das seções** (apagar as orientações entre parênteses):
   - Título `# ADR-NNNN — <decisão em poucas palavras>` + **resumo de 1 frase (≤160 caracteres) na linha seguinte** — o índice de docs é gerado a partir desta linha.
   - `## Contexto` — fatos, não opinião; quem lê só esta seção entende por que uma decisão era necessária.
   - `## Decisão` — voz ativa ("Adotamos X para Y"), escopo (onde vale e onde NÃO vale), parâmetros concretos.
   - `## Alternativas rejeitadas` — **mínimo 2**, cada uma com motivo objetivo; "não havia alternativa" = provavelmente não precisa de ADR.
   - `## Consequências` — Positivas + **Negativas e custos aceitos (obrigatório ao menos 1)**.
   - `## Status` — nasce `Proposta — AAAA-MM-DD`; só o operador humano promove a `Aceita` (e a partir daí o conteúdo é imutável).
5. **Adicionar a linha ao índice:** tabela da seção "## 5. Índice dos ADRs deste repositório" do README dos ADRs — mesma forma das linhas existentes: número NNNN como link markdown para o arquivo novo, título e status `Proposta`.
6. **Validações finais (todas devem passar):**
   - Autorrevisão pelo "## 6. Checklist de qualidade de um ADR" do README dos ADRs.
   - `ls docs/architecture/adr/ADR-NNNN-<slug>.md` → existe; número não colide com nenhum arquivo existente.
   - `grep -c "ADR-NNNN" docs/architecture/adr/README.md` → ≥1 (linha do índice adicionada).
   - `grep -c "Alternativa" docs/architecture/adr/ADR-NNNN-<slug>.md` → ≥2 alternativas rejeitadas.
   - `npm run gen:index` e depois `npm run lint:docs` → exit 0.

## O que esta skill NÃO faz

- Não aceita o ADR — a promoção `Proposta → Aceita` é decisão do operador humano.
- Não edita ADRs aceitos (imutáveis) além da troca de Status para `Substituída por ADR-NNNN`.
- Não executa operações git.
