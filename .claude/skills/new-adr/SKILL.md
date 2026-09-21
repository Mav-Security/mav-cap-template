---
name: new-adr
description: Cria um ADR novo com numeração sequencial, copiando o TEMPLATE_ADR.md e atualizando o índice do README de ADRs.
---

# /new-adr — registrar uma decisão de arquitetura

Copia o esqueleto de `docs/architecture/adr/TEMPLATE_ADR.md` para `ADR-NNNN-<slug>.md` com o próximo número livre da sequência e adiciona a linha ao índice do [README.md dos ADRs](../../../docs/architecture/adr/README.md).

## Quando usar

Decisão **estrutural**: difícil de reverter, afeta mais de um módulo/repositório ou define contrato entre partes (banco, topologia de repositórios, framework, tenancy, contrato de API/erro) — critérios no README dos ADRs §2. Regra-mãe: **PLAN referencia ADR, nunca contém a decisão estrutural**.

> **Pedido de "atualizar" um ADR aceito:** o **corpo** de ADR aceito é inalterável (README §4, metodologia 1.2.0). Antes de criar ADR novo, distinga o pedido:
>
> - **Adendo/esclarecimento/correção factual** (a decisão continua a mesma): NÃO cria ADR — apenda entrada datada na seção **`## Observações`** ao final do ADR aceito (criada no primeiro adendo), formato `- **AAAA-MM-DD** — texto`, com link para o ADR que motivou quando for adendo de regra. Regras na §4 do README.
> - **Mudança de decisão**: aí sim, criar um ADR **novo** com esta skill e **arquivar** o antigo — os quatro atos do README §4, num só passo, nunca só o primeiro:
>
> 1. Status do antigo → `Substituída por [ADR-NNNN](../ADR-NNNN-<slug>.md) — arquivada em AAAA-MM-DD` (o link sobe um nível: o sucessor fica em `adr/`).
> 2. `mkdir -p docs/architecture/adr/archived && mv docs/architecture/adr/ADR-MMMM-<slug>.md docs/architecture/adr/archived/` — conteúdo intacto; os links internos do arquivo movido ganham um nível (`../../` → `../../../`), senão `npm run lint:docs` reprova.
> 3. Índice do README: a linha sai da tabela da §5 e entra na tabela **Arquivadas**.
> 4. **Relink:** todo documento **ativo** que citava o número antigo passa a citar o sucessor, com a frase ajustada quando ela descrevia o modelo antigo. Continuam apontando para o arquivado apenas: o Contexto do sucessor, a tabela Arquivadas e os pares em `docs/work/done/` (nestes muda **só o caminho** do link, nunca o texto).
>
> Nunca reutilizar número (nem o de um ADR que foi para `archived/`), nunca apagar ADR. O passo 2 tem call site executável: `[lint:adr-archived]` derruba o build se o ADR substituído continuar no diretório ativo.

## Passos

1. **Calcular o próximo número livre** (NNNN, 4 dígitos — README §3). A varredura inclui `archived/`: número de ADR arquivada continua ocupado para sempre, e olhar só o diretório ativo o devolveria como "livre" no dia seguinte ao arquivamento.

   ```bash
   node -e "const fs=require('fs');const dirs=['docs/architecture/adr','docs/architecture/adr/archived'];const ns=dirs.filter(d=>fs.existsSync(d)).flatMap(d=>fs.readdirSync(d)).map(f=>(/^ADR-(\d{4})-/.exec(f)||[])[1]).filter(Boolean).map(Number);console.log('ADR-'+String((ns.length?Math.max(...ns):0)+1).padStart(4,'0'))"
   ```

   Conferir contra o índice da §5 do README (tabela principal **e** tabela Arquivadas) — divergência entre arquivos e índice é defeito a corrigir antes de prosseguir.
2. **Definir o slug** em kebab-case, curto e estável (ex. do template: `ADR-0004-fila-de-eventos.md`).
3. **Copiar o esqueleto:** tudo **abaixo da linha horizontal** de `docs/architecture/adr/TEMPLATE_ADR.md` para `docs/architecture/adr/ADR-NNNN-<slug>.md`. Não copiar as "Instruções rápidas" do topo do template.
4. **Preencher os marcadores, na ordem fixa das seções** (apagar as orientações entre parênteses):
   - Título `# ADR-NNNN — <decisão em poucas palavras>` + **resumo de 1 frase (≤160 caracteres) na linha seguinte** — o índice de docs é gerado a partir desta linha.
   - `## Contexto` — fatos, não opinião; quem lê só esta seção entende por que uma decisão era necessária.
   - `## Decisão` — voz ativa ("Adotamos X para Y"), escopo (onde vale e onde NÃO vale), parâmetros concretos.
   - `## Alternativas rejeitadas` — **mínimo 2**, cada uma com motivo objetivo; "não havia alternativa" = provavelmente não precisa de ADR.
   - `## Consequências` — Positivas + **Negativas e custos aceitos (obrigatório ao menos 1)**.
   - `## Status` — nasce `Proposta — AAAA-MM-DD`; só o operador humano promove a `Aceita` (e a partir daí o corpo é inalterável — adendos só na seção `## Observações`, README §4).
5. **Adicionar a linha ao índice:** tabela da seção "## 5. Índice dos ADRs deste repositório" do README dos ADRs — mesma forma das linhas existentes: número NNNN como link markdown para o arquivo novo, título e status `Proposta`.
6. **Validações finais (todas devem passar):**
   - Autorrevisão pelo "## 6. Checklist de qualidade de um ADR" do README dos ADRs.
   - `node scripts/lint-adr-principle.js` → exit 0 — **a ADR inteira é princípio** (nada de data, âncora arquivo:linha, artefato de processo, linguagem temporal/medição ou ambiente fora de Status/Observações); em hit, MOVER o texto para o PLAN, nunca afrouxar o detector.
   - `ls docs/architecture/adr/ADR-NNNN-<slug>.md` → existe; número não colide com nenhum arquivo existente.
   - `grep -c "ADR-NNNN" docs/architecture/adr/README.md` → ≥1 (linha do índice adicionada).
   - `grep -c "Alternativa" docs/architecture/adr/ADR-NNNN-<slug>.md` → ≥2 alternativas rejeitadas.
   - `npm run gen:index` e depois `npm run lint:docs` → exit 0.

## O que esta skill NÃO faz

- Não aceita o ADR — a promoção `Proposta → Aceita` é decisão do operador humano.
- Não edita o **corpo** de ADRs aceitos — as exceções são a seção `## Observações` apendada (adendos datados, README §4), a linha de Status e o arquivamento completo (Status + `mv` para `archived/` + índice + relink dos ativos, sempre os quatro juntos).
- Não executa operações git.
