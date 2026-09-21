# TEMPLATE_ADR — Esqueleto copiável de ADR

Esqueleto copiável de ADR: copie tudo abaixo da linha horizontal para `ADR-NNNN-<slug>.md` neste diretório e preencha os marcadores.

Instruções rápidas (não copiar para o ADR novo):

1. `NNNN` = próximo número livre da sequência — confira o índice em [README.md](README.md).
2. Slug em kebab-case, curto e estável (ex.: `ADR-0004-fila-de-eventos.md`).
3. Substitua todos os `<marcadores>`; as orientações entre parênteses devem ser apagadas no ADR final.
4. Adicione a linha do ADR novo ao índice do `README.md` deste diretório.
5. A skill `/new-adr` automatiza os passos 1–4.

---

# ADR-NNNN — <Título curto da decisão>

<Resumo da decisão em 1 frase, máx. 160 caracteres — o índice de docs é gerado a partir desta linha.>

## Contexto

<As FORÇAS em tensão, como princípios — a natureza do problema e as propriedades que a decisão precisa conciliar. 2–4 parágrafos, lógica e não circunstância: NADA de estado atual do projeto, evento temporal, medição datada, infraestrutura viva ou arquivo:linha (isso é matéria do PLAN que materializa a ADR — invariante de agente "ADR é princípio"). Quem ler só esta seção deve entender por que uma decisão era necessária — hoje ou daqui a 5 anos.>

## Decisão

<A decisão em voz ativa e afirmativa: "Adotamos X para Y." Inclua o escopo — onde a decisão vale e onde NÃO vale — e os parâmetros concretos (versões, nomes, limites numéricos) quando existirem. Se a decisão impõe regras operacionais, liste-as numeradas.>

## Alternativas rejeitadas

### <Alternativa A>

- **Descrição:** <o que seria feito>
- **Motivo da rejeição:** <por que perdeu — critério objetivo sempre que possível>

### <Alternativa B>

- **Descrição:** <o que seria feito>
- **Motivo da rejeição:** <por que perdeu>

<(Mínimo de 2 alternativas. Se "não havia alternativa", provavelmente a decisão não precisa de ADR.)>

## Consequências

### Positivas

- <benefício concreto e observável>

### Negativas e custos aceitos

- <custo, risco ou limitação assumidos conscientemente — obrigatório ao menos 1>

## Status

<Proposta | Aceita | Substituída por ADR-NNNN> — <AAAA-MM-DD>.

<(Se Substituída: inclua link para o ADR sucessor. Se Aceita: a partir desta data o corpo é inalterável — adendos datados só na seção final `## Observações`, criada no primeiro adendo; regras no `README.md` deste diretório.)>
