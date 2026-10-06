# ADRs — Registro de Decisões de Arquitetura

Regras do registro de decisões: numeração sequencial, formato fixo, corpo inalterável após aceite (adendos só na seção Observações) e substituição por ADR novo com arquivamento em `archived/`.

## 1. O que é um ADR

Um ADR (Architecture Decision Record) é um documento curto que registra UMA decisão de arquitetura: o contexto que a motivou, a decisão em si, as alternativas rejeitadas (com motivo) e as consequências — inclusive os custos aceitos. O conjunto de ADRs é a memória de longo prazo do projeto: responde "por que fizemos assim?" sem depender de quem estava presente.

## 2. Quando escrever um ADR

Escreva um ADR quando a decisão for **estrutural**: difícil de reverter, afeta mais de um módulo ou repositório, ou define contrato entre partes (banco de dados, topologia de repositórios, framework, modelo de tenancy, contrato de API/erro). Sinal prático: se alguém vai perguntar "por que fizemos assim?" daqui a 6 meses, é ADR.

Regra-mãe da metodologia: **PLAN referencia ADR, nunca contém a decisão estrutural**. Se durante a escrita de um PLAN surgir uma decisão estrutural, escreva o ADR primeiro (status `Proposta`), aceite-o e então referencie-o no PLAN — ver [PLAN_GUIDE.md](../../process/PLAN_GUIDE.md).

## 3. Como criar (numeração sequencial)

1. Copie o esqueleto de [TEMPLATE_ADR.md](TEMPLATE_ADR.md) — ou use a skill `/new-adr`, que copia e numera por você.
2. Nome do arquivo: `ADR-NNNN-<slug-em-kebab-case>.md`, neste diretório.
3. `NNNN` tem 4 dígitos, começa em `0001` e é sempre **o próximo número livre** da sequência — a varredura inclui `archived/`, porque número de ADR arquivada continua ocupado para sempre. Um número nunca é reutilizado. O número identifica a decisão para sempre: PLANs, código e docs referenciam "ADR-0003" e essa referência não pode mudar de significado — nem quando o arquivo vai para `archived/` (§4).
4. Adicione a linha correspondente no índice da §5 abaixo.

## 4. Estados, inalterabilidade e arquivamento

| Estado | Significado | Onde vive o arquivo | Pode editar? |
|---|---|---|---|
| `Proposta` | Em discussão; ainda não vigora. | `adr/` | Sim, livremente. |
| `Aceita` | Decisão vigente no projeto. | `adr/` | **Corpo, não** — inalterável, exceto: apendar entradas na seção **Observações** ao final (regras abaixo), trocar a linha de Status e corrigir typo que não altera sentido. |
| `Substituída por ADR-NNNN` | Deixou de vigorar; um ADR mais novo a substitui. | **`adr/archived/`** | Só a atualização de Status descrita abaixo. |
| `Rejeitada` | Proposta que não foi aceita; o registro preserva a alternativa e o motivo. | **`adr/archived/`** | Só a linha de Status, com a data; os links internos ganham o nível a mais do arquivamento. |

**Inalterabilidade do corpo + Observações** *(metodologia 1.2.0)*: o **corpo** de um ADR aceito (Contexto, Decisão, Alternativas, Consequências) não se edita. O que PODE ser feito é apendar uma seção final **`## Observações`** (criada no primeiro adendo; o TEMPLATE não a traz), com entradas **aditivas e datadas**, no formato `- **AAAA-MM-DD** — texto`, para:

1. **Adendo de regra** — registrar que um ADR posterior restringe/afeta a leitura deste, com link para o ADR que manda.
2. **Correção factual descoberta depois** — premissa do Contexto que se provou incorreta, sem reescrever o texto original.
3. **Esclarecimento de leitura** — ambiguidade que causou interpretação errada em execução.

Limite: observação **nunca muda a decisão**. Se o adendo que você quer escrever inverte ou substitui a Decisão, o caminho é substituição: ADR **novo** com a decisão nova + arquivamento do antigo, abaixo. O corpo antigo permanece intacto como registro histórico. **ADR nunca é apagado.**

**Normalização editorial (forma, nunca conteúdo)** *(metodologia 1.4.0)*: quando a norma de FORMA muda — como o endurecimento de "ADR é princípio" —, o corpo de um ADR aceito pode ser reescrito para se conformar a ela, sob três condições cumulativas: (1) **autorização explícita do operador** para a rodada de normalização; (2) **nenhuma definição funcional muda** — decisão, numeração de regras, parâmetros, limites, alternativas e consequências permanecem os mesmos, e só a redação que carregava data, estado, âncora de código ou artefato de processo é reescrita; (3) **registro datado no Status**, no formato de bullet datado, dizendo o que saiu e afirmando que a decisão não mudou. Isto **não** é exceção à inalterabilidade da decisão: é a distinção entre o que o ADR decide (imutável) e como o ADR está escrito (conformável à norma vigente). Mudança de decisão continua exigindo ADR novo + substituição.

**Arquivamento — no MESMO ato da substituição** *(metodologia 1.3.0)*: marcar o Status e **mover o arquivo para `archived/`** são um passo só. O diretório ativo `adr/` contém **apenas o que vigora**; misturar decisão viva e decisão morta no mesmo lugar obriga cada leitor (humano ou IA) a conferir o Status de todo arquivo antes de confiar nele. Os quatro atos:

1. Status do ADR antigo → `Substituída por [ADR-NNNN](../ADR-NNNN-<slug>.md)` + data do arquivamento (o link sobe um nível: o sucessor fica em `adr/`).
2. `mkdir -p docs/architecture/adr/archived && mv docs/architecture/adr/ADR-MMMM-<slug>.md docs/architecture/adr/archived/` — conteúdo intacto; só os caminhos dos links internos ganham o nível a mais (`../../` → `../../../`), senão o `npm run lint:docs` reprova.
3. Índice da §5: a linha sai da tabela principal e entra na tabela **Arquivadas**.
4. **Relink:** documento **ativo** que citava o ADR antigo passa a citar o **sucessor**, com a frase ajustada quando ela descrevia o modelo antigo — citar o número velho num doc vivo é catalogar o que deixou de ser. Só três lugares continuam apontando para o arquivado: o **Contexto do sucessor** (que explica o que mudou e por quê), a tabela **Arquivadas** da §5 e os pares PLAN/PROMPT já em `docs/work/done/` (histórico congelado — neles muda **só o caminho** do link, nunca o texto).

O sucessor resume no Contexto o que a decisão antiga dizia e o que exatamente mudou — quem lê só o vigente não precisa abrir o arquivado para entender o presente. O passo 2 é verificado por lint: `npm run lint:docs` **quebra o build** se um ADR com Status `Substituída por` continuar no diretório ativo (`[lint:adr-archived]`).

Uma ADR `Rejeitada` vai para `archived/` como a substituída (passos 2 e 3), mas não tem sucessor nem relink: fora da tabela **Arquivadas** e dos pares em `docs/work/done/`, só a ADR ou o PLAN que a rejeitou a cita, e é lá que mora o motivo, apontado na coluna da tabela Arquivadas.

## 5. Índice dos ADRs deste repositório

Só o que vigora. As substituídas e as rejeitadas ficam logo abaixo, em **Arquivadas**.

| Nº | Título | Status |
|---|---|---|
| [0001](ADR-0001-metodologia-plan-prompt-dt.md) | Metodologia PLAN/PROMPT/DT | Aceita |
| [0002](ADR-0002-apps-ui5-em-shell-separado.md) | Apps UI5 em shell separado | Aceita |
| [0003](ADR-0003-postgresql-como-banco.md) | PostgreSQL como banco de dados | Aceita |
| [0004](ADR-0004-metodologia-como-template-e-acordo-de-entrega.md) | Metodologia como template adaptável, com um acordo de entrega comum | Aceita |
| [0005](ADR-0005-banco-e-multitenancy-como-opcoes-do-template.md) | Banco de dados e multitenancy como opções do template | Proposta (substituirá a 0003 quando aceita) |

> Ao criar um ADR, adicione a linha aqui (a skill `/new-adr` já faz isso). O [docs/INDEX.md](../../INDEX.md) geral é gerado por script e também lista os ADRs.

### Arquivadas (`archived/`)

Decisões que deixaram de vigorar ou que, rejeitadas, nunca vigoraram. Ficam fora do índice principal e fora do diretório ativo — o conteúdo permanece intacto, para responder "por que fizemos assim antes?".

| Nº | Título | Substituída por, ou rejeitada |
|---|---|---|
| [0006](archived/ADR-0006-apps-ui5-no-repositorio-do-produto.md) | Apps UI5 no repositório do produto, em diretório próprio | Rejeitada (proposta não aceita; motivo na [ADR-0004](ADR-0004-metodologia-como-template-e-acordo-de-entrega.md), alternativa "Um repositório por produto juntando frentes com acessos distintos"; a 0002 segue vigente) |

## 6. Checklist de qualidade de um ADR

- [ ] Título no formato `# ADR-NNNN — <decisão em poucas palavras>` e resumo de 1 frase na linha seguinte.
- [ ] Seções na ordem fixa: Contexto → Decisão → Alternativas rejeitadas → Consequências → Status.
- [ ] Ao menos 2 alternativas rejeitadas, cada uma com motivo objetivo.
- [ ] Consequências negativas/custos aceitos explícitos — decisão sem custo declarado é decisão mal analisada.
- [ ] Status e data preenchidos.
- [ ] Linha adicionada ao índice da §5.
- [ ] PLANs relacionados referenciam o ADR em vez de repetir a decisão.
- [ ] O documento pode ser lido isoladamente por uma IA.
- [ ] **A ADR inteira é princípio — "cravada na pedra"** (AGENTS.md invariante 7b): NENHUMA seção (Contexto incluso) menciona evento temporal, estado atual do projeto, medição datada, infraestrutura viva, arquivo:linha ou artefato de processo (PLAN/levantamento). O Contexto descreve as forças como princípios; a Decisão declara regras autossuficientes; Alternativas se rejeitam por argumento lógico; Consequências são propriedades. Medições e estado vivem no PLAN que materializa a ADR. Permitido: referenciar outra ADR e a data do Status. Teste: o documento inteiro continua verdadeiro daqui a 5 anos sem editar uma linha. **Executável**: `npm run lint:docs` reprova violação (`scripts/lint-adr-principle.js` — detectores de data, âncora arquivo:linha, artefato de processo, linguagem temporal e ambiente; allowlist congelada nos números pré-norma).

## Anti-padrões (não faça)

- Editar o **corpo** de ADR aceito para "mantê-lo atualizado" — adendo vai na seção **Observações** (§4); mudança de decisão exige ADR novo com o antigo marcado como substituído.
- Usar uma Observação para **reverter ou reescrever** a Decisão — observação registra efeito de decisão posterior, correção factual ou esclarecimento; nunca decide.
- Decisão estrutural enterrada dentro de um PLAN, sem ADR.
- ADR sem alternativas rejeitadas — vira descrição, não decisão.
- ADR guarda-chuva com várias decisões independentes — um ADR por decisão.
- Reutilizar ou renumerar um número de ADR (nem o de um que foi para `archived/`).
- **Manter ADR substituída no diretório ativo** — quem lê `adr/` tem de poder confiar em tudo que está lá sem conferir Status arquivo por arquivo; o lint `[lint:adr-archived]` reprova.
- **Apagar ADR em vez de arquivar em `archived/`** — o "por quê" da decisão anterior é justamente o que o registro existe para preservar.
- Deixar documento vivo citando o número da ADR arquivada (fora do Contexto do sucessor, da tabela Arquivadas e dos pares em `docs/work/done/`; a rejeitada, também fora da ADR ou do PLAN que a rejeitou).

## Fontes normativas

- [TEMPLATE_ADR.md](TEMPLATE_ADR.md) — esqueleto copiável
- [PLAN_GUIDE.md](../../process/PLAN_GUIDE.md) — quando um PLAN exige ADR
- [OVERVIEW.md](../OVERVIEW.md) — visão geral que referencia os ADRs
