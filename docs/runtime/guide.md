# Guia editorial — docs/runtime

Contrato editorial para documentar componentes de execução em background: workers standalone, schedulers in-process e afins.

## 1. Escopo da pasta

A pasta `docs/runtime` documenta **componentes de execução em background** — qualquer código que processa trabalho fora do ciclo request/response do CAP. Duas categorias básicas:

| Categoria | O que é | Característica-chave |
|---|---|---|
| **A — Worker standalone** | Processo Node.js próprio, com módulo dedicado no `mta.yaml`, executado via `node srv/<dominio>/<dominio>-worker.js` | Comando de execução próprio, fila/cursor persistido, lease, health endpoint |
| **B — Scheduler in-process** | Módulo executado dentro do servidor CAP, com loop temporizado próprio (`setInterval` ou similar) | Sem módulo de deploy próprio; ciclo de vida atrelado ao servidor; kill-switch por variável de ambiente |

Fontes principais por categoria:

- **A:** o `.js` do worker + o bloco do módulo no `mta.yaml`
- **B:** o `.js` do scheduler + o ponto de bootstrap no servidor CAP (ex.: `srv/service.js` ou hook de boot)
- Em ambas: entidades de fila/estado em `db/schema.cds` e libs de suporte em `srv/lib/`

Topologias compostas (ex.: um orquestrador que spawna N threads de trabalho) recebem **um documento por componente**, com cross-links explícitos entre eles — nunca um arquivo único agrupando dois módulos de deploy distintos.

Esta pasta **não** contém: documentação de serviços CAP (vai para [docs/api](../api/guide.md)) nem procedimentos de operação (vão para [runbooks](../operations/runbooks/README.md)). Lib pura de `srv/lib/` (sem loop próprio, apenas funções importadas por outros) não ganha documento aqui: documente-a como seção do componente que a consome, com cross-link quando houver mais de um consumidor.

## 2. Público-alvo

Cada documento deve ser legível, ao mesmo tempo, por:

- desenvolvedores que vão alterar o pipeline, ajustar concorrência ou retry;
- operação/SRE que precisa entender comportamento em runtime, escala e recovery;
- IAs que vão analisar impacto, propor extensões ou diagnosticar incidentes;
- revisores técnicos que validam locking, idempotência, ordenação e dedup.

## 3. Princípios obrigatórios

1. Documentar primeiro o comportamento atual implementado no código.
2. Não inventar variável de ambiente, etapa de pipeline, status de fila ou efeito que não exista no código.
3. Separar claramente: comportamento atual, limitações conhecidas, dívida técnica e planos futuros.
4. Incluir um diagrama macro do pipeline **antes** de detalhar etapas.
5. Listar **todas** as variáveis lidas via `process.env` no código, com os defaults reais do código (não os do `mta.yaml` — divergências entre os dois viram dívida técnica).
6. Documentar o SQL de claim quando o componente disputa fila com outras instâncias.
7. Explicitar locking, lease, renovação e recuperação de trabalho órfão.
8. Indicar dependências externas (libs, serviços BTP, APIs).
9. Snippets de SQL e código só quando expressam decisão crítica (claim atômico, dedup, ordenação); código trivial é referenciado por nome, não copiado.
10. Quando dois componentes compartilham comportamento, referenciar o outro documento em vez de copiar.

## 4. Mapa esperado de documentos

- Um documento por componente de background, com nome de arquivo casando com o `.js` documentado (ex.: `exemplo-worker.md` para `srv/exemplo/exemplo-worker.js`).
- Componente auxiliar consumido por exatamente **um** worker: seção do documento do worker dono, sem documento próprio.
- Topologia composta: um documento por componente + cross-links (ver §1).

Manter neste guia (ou no topo da pasta) uma tabela-índice quando houver mais de um componente:

| Documento | Componente | Fonte principal | Categoria | Status |
|---|---|---|---|---|

## 5. Distinção entre worker, serviço e lib

Antes de criar um documento aqui, confirme a natureza do código:

| Critério | A. Worker standalone | B. Scheduler in-process |
|---|---|---|
| Comando próprio no `mta.yaml` | Sim | Não |
| Health endpoint próprio | Sim | Não (observabilidade via logs do servidor) |
| Loop temporizado próprio | Sim | Sim |
| Claim de trabalho persistido | Sim (fila/cursor) | Sim (fila/cursor/lease) |
| Bootstrap dentro do servidor CAP | Não | Sim |

Regras de exclusão:

- Handler CAP (`srv.on('READ', ...)`, actions/functions) → [docs/api](../api/guide.md).
- Lib pura importada por outros, sem loop nem bootstrap dedicado → seção do consumidor (ver §1).

## 6. Estrutura obrigatória de cada documento

Seções numeradas (`## 1)`, `## 2)`, ...) — os números fazem parte do padrão para navegação e referência cruzada.

### 6.1 Cabeçalho

```md
# Especificação Técnica — <Nome do Componente>

**Arquivo:** `srv/<dominio>/<arquivo>.js`
**Deploy:** `<nome-do-modulo>` (processo standalone) — ou "in-process, bootstrap em `<caminho>`"
**Comando:** `node srv/<dominio>/<arquivo>.js` — ou "sem comando próprio"

---
```

### 6.2 Seções para worker standalone (categoria A)

1. **Visão geral** — o que faz, de onde vem o trabalho, para onde vai o resultado, isolamento; seguido do **diagrama macro** em ASCII (claim → processamento → finalização).
2. **Configuração** — tabela `Variável | Default | Descrição` com unidades explícitas (ms, s, dias); parâmetros lidos do banco com entidade e chave corretas.
3. **Ciclo de vida do processo** — ordem de boot, recovery de startup, comportamento com flag de desabilitação, handlers de `uncaughtException`/`unhandledRejection`, política de SIGTERM/graceful shutdown (ou a ausência dela).
4. **Health check** — paths aceitos, exemplo de resposta, estados possíveis.
5. **Aquisição de trabalho (claim)** — seção crítica: pré-checks de concorrência, SQL atômico (`FOR UPDATE SKIP LOCKED` + `RETURNING`), parâmetros bindados com legenda (`$1 = ...`), guards de agenda/lease, granularidade do claim. Sem fila persistida, descrever a estratégia equivalente (cursor, advisory lock) na mesma posição.
6. **Processamento** — janela/range, resolução de configuração, renovação de lease, fetch externo, loop por item, persistência; indicar em qual função/lib cada lógica vive.
7. **Finalização** — marcação de sucesso/falha, backoff e limite de tentativas, encadeamento do próximo trabalho, limpeza/retenção.
8. **Recovery de trabalho órfão** — frequência, critério de órfão (`leaseUntil < NOW()` etc.), política retry × falha definitiva.
9. **Concorrência e locking** — resumo consolidado: claim, limites por dimensão, lease, guards contra enfileiramento duplicado.
10. **Dependências externas** — tabela `Módulo | Caminho | Função`.
11. **Tratamento de erros** — tabela `Cenário | Comportamento`, cobrindo no mínimo: falha de conexão no boot, falha de claim, falha de processamento, falha de chamada externa, falha de renovação de lease.
12. **Deploy** — bloco real do `mta.yaml`, observações de runtime (memória, health-check-type), mapeamento variáveis do deploy → `process.env`, segurança de escala horizontal.
13. **Dívida técnica e planos** — seção final obrigatória (mesmo bloco de 4 sub-seções prescrito em [docs/api/guide.md §5.10](../api/guide.md); usar `_Sem itens registrados._` quando vazio).

### 6.3 Seções para scheduler in-process (categoria B)

Estrutura mais leve — sem "Health check" e sem "Deploy":

1. **Visão geral** — o que faz e **por que é in-process** em vez de worker dedicado (custo, frequência, acoplamento); diagrama macro `intervalo → claim → processamento → release`.
2. **Configuração** — tabela de variáveis (intervalo, batch, lease, kill-switch).
3. **Ciclo de vida** — quando inicia (bootstrap do CAP, condições), quando para, idempotência de start/stop, comportamento em ambiente de teste.
4. **Aquisição de trabalho (claim)** — mesmo formato do §6.2 item 5.
5. **Processamento** — fluxo por item, erro que continua × erro que aborta o lote.
6. **Concorrência** — segurança multi-instância (`FOR UPDATE SKIP LOCKED`, lease ou advisory lock), proteção contra reentrada local.
7. **Dependências externas** e **Tratamento de erros** — mesmos formatos do §6.2.
8. **Dívida técnica e planos** — seção final obrigatória.

## 7. Nomenclatura

- Nome do `.md` casa com o nome do `.js` documentado (ex.: `exemplo-worker.md`, `exemplo-scheduler.md`).
- Sem prefixo numérico, espaços ou acentos.
- Um documento por componente; topologias compostas seguem §1.

## 8. Padrões de conteúdo

- **Diagramas macro:** ASCII, lendo de cima para baixo, com setas verticais e bifurcações simples.
- **SQL:** bloco ```` ```sql ````, placeholders bindados (`$1`, `$2`) com legenda; mostrar `RETURNING` quando relevante; usar o nome físico da tabela dentro do SQL.
- **Variáveis de ambiente:** sempre em tabela, defaults entre backticks, unidades explícitas.
- **Status de fila:** sempre em backticks (`'QUEUED'`, `'RUNNING'`, `'COMPLETED'`, `'FAILED'`).
- **Cuidados com SQL cru** (contrato de retorno, caixa das colunas): ver [docs/standards/pitfalls.md](../standards/pitfalls.md) — referenciar, não repetir.

## 9. Como atualizar um documento existente

1. Ler o `.js` do componente por completo.
2. Localizar todos os `process.env.*` lidos.
3. Conferir o SQL de claim e os UPDATEs direto no código (não confiar no documento atual).
4. Conferir o bloco do módulo no `mta.yaml` (categoria A) ou o ponto de bootstrap (categoria B).
5. Verificar libs importadas e funções consumidas.
6. Atualizar primeiro o comportamento implementado; mover divergências para "Dívida técnica e planos".

## 10. Anti-padrões (não faça)

| Anti-padrão | Por que evitar | Alternativa |
|---|---|---|
| Copiar defaults do `mta.yaml` como se fossem os do código | Os dois divergem em silêncio | Defaults do código na tabela; divergência registrada como dívida |
| Descrever concorrência com verbo sem número ("roda periodicamente") | Impossível raciocinar sobre corrida | Periodicidade e predicado explícitos de cada lado |
| Agrupar dois módulos de deploy num documento | Ciclos de vida e leitores distintos | Um documento por componente + cross-links |
| Duplicar o schema de mensagens/contratos em dois documentos | Divergência inevitável | Contrato vive no documento canônico; o outro referencia |

## 11. Checklist de qualidade

- [ ] Cabeçalho contém arquivo, módulo de deploy (ou bootstrap) e comando.
- [ ] Diagrama macro do pipeline presente e atualizado.
- [ ] Todas as variáveis de ambiente lidas no código estão na tabela, com defaults do código.
- [ ] SQL de claim atômico documentado, com binds explicados (quando há fila).
- [ ] Lease, renovação e recovery de órfãos explicitados (quando aplicáveis).
- [ ] Concorrência multi-instância explicada com mecanismo concreto.
- [ ] Tratamento de erros cobre boot, claim, processamento e chamadas externas.
- [ ] Dívida técnica não foi misturada com comportamento atual.
- [ ] Planos futuros estão marcados como planos.
- [ ] Links relativos para código e docs relacionados resolvem.
- [ ] O documento pode ser lido isoladamente por uma IA.

## 12. Prompt base para gerar ou revisar um documento

```text
Você está trabalhando no projeto <PROJETO>.

Objetivo:
Gerar ou revisar a especificação técnica do componente de background <NOME>, seguindo o contrato editorial em docs/runtime/guide.md.

Escopo:
- Documentar o funcionamento atual implementado no código.
- Cobrir: visão geral com diagrama macro, configuração, ciclo de vida, claim, processamento, finalização, recovery, concorrência, dependências, tratamento de erros e deploy (quando standalone).
- Separar claramente comportamento atual de limitações, dívida técnica e planos.
- Não inventar comportamento que não exista no código.

Fontes obrigatórias:
- o .js do componente em srv/
- mta.yaml (bloco do módulo) ou o ponto de bootstrap no servidor CAP
- libs importadas em srv/lib/
- entidades de fila/estado em db/schema.cds
- testes relacionados, quando existirem

Regras:
1. Comece pela leitura completa do .js para listar os process.env usados.
2. Confirme o SQL de claim direto no código, não na documentação anterior.
3. Confirme defaults no código, não no mta.yaml; registre divergências.
4. Inclua diagrama macro do pipeline.
5. Registre divergências e melhorias em "Dívida técnica e planos".
6. Use as seções numeradas prescritas no guia, na ordem.
7. Inclua links relativos para outros docs e arquivos-fonte.

Entrega esperada:
- Arquivo Markdown com cabeçalho (arquivo, deploy, comando) e "Dívida técnica e planos" no final.
- Sem promessas ou planos misturados ao comportamento atual.
```

## 13. Fontes normativas

- [`../api/guide.md`](../api/guide.md) — contrato editorial dos serviços CAP
- [`../operations/runbooks/README.md`](../operations/runbooks/README.md) — contrato editorial dos runbooks
- [`../standards/cap-backend.md`](../standards/cap-backend.md) — normas de código do backend
- [`../standards/pitfalls.md`](../standards/pitfalls.md) — armadilhas conhecidas de CAP/BTP/SQL cru
- [`../standards/testing.md`](../standards/testing.md) — padrões de teste das suítes
