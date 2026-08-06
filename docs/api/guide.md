# Guia editorial — docs/api

Contrato editorial para criar, revisar e manter a documentação dos serviços expostos pelo backend CAP do projeto.

## 1. Escopo da pasta

A pasta `docs/api` documenta os serviços expostos pelo backend CAP em `srv/`: entidades, actions/functions, autorização, parâmetros, fluxos principais e erros — sempre a partir do comportamento implementado no código.

Fontes principais de cada documento:

- o `.cds` do serviço (contrato exposto) — ex.: `srv/service.cds`
- o `.js` do serviço (comportamento dos handlers) — ex.: `srv/service.js`
- utilitários aplicados ao serviço em `srv/lib/`
- `db/schema.cds` — entidades, chaves, associações e campos persistidos

Esta pasta **não** contém: procedimentos de operação (vão para [runbooks](../operations/runbooks/README.md)), documentação de componentes de background (vai para [docs/runtime](../runtime/guide.md)) nem normas de código (vão para [docs/standards](../standards/cap-backend.md)). Quando esses assuntos ajudarem a entender uma API, referencie-os por link — não copie.

## 2. Público-alvo

Cada documento deve ser legível, ao mesmo tempo, por:

- desenvolvedores que vão alterar handlers, entidades, actions ou regras de autorização;
- IAs que vão analisar impacto, propor alterações ou gerar novos documentos;
- operação/suporte que precisa entender contratos, parâmetros e erros comuns;
- revisores técnicos em busca de lacunas, dívida técnica e riscos.

## 3. Princípios obrigatórios

1. Documentar primeiro o comportamento atual implementado no código.
2. Não inventar endpoint, parâmetro, status ou regra que não exista no código.
3. Separar claramente: comportamento atual, limitações conhecidas, dívida técnica e planos futuros.
4. Explicar o serviço antes de listar endpoints.
5. Relacionar entidades, actions e parâmetros aos arquivos-fonte.
6. Manter seções estáveis e pesquisáveis; preferir Markdown textual, versionável e fácil de comparar em diff.
7. Não duplicar conteúdo: quando uma API reutiliza comportamento de outra (ou o contrato transversal de erro), referenciar em vez de copiar.
8. Marcar todo exemplo como **exemplo real**, **exemplo mínimo** ou **exemplo ilustrativo**.

## 4. Mapa esperado de documentos

| Documento | Cobre | Fonte principal |
|---|---|---|
| [`00_Contrato_de_Erro.md`](00_Contrato_de_Erro.md) | transversal — envelope de erro, códigos e i18n de todos os serviços | `srv/lib/errors.js` |
| `NN_<Dominio>.md` | um serviço CAP exposto (um path OData) | `.cds` + `.js` do serviço |

Regras do mapa:

- Um documento por serviço exposto. Serviços muito pequenos do mesmo domínio podem compartilhar documento — registre a decisão no cabeçalho.
- O contrato de erro é documentado **uma vez** em `00_Contrato_de_Erro.md`; os documentos de domínio o referenciam e listam apenas os erros específicos do próprio serviço.

## 5. Estrutura obrigatória de cada documento

Ordem fixa de seções. Os títulos podem ser adaptados ao domínio; a ordem e o conteúdo mínimo, não.

### 5.1 Status (cabeçalho)

Tabela inicial com: serviço CAP, path HTTP/OData, fonte CDS, handler e status da documentação.

```md
## Status

| Campo | Valor |
|---|---|
| Serviço CAP | `NomeDoServico` |
| Path | `/caminho` |
| Fonte CDS | `srv/service.cds` |
| Handler | `srv/service.js` |
| Status | Atual / Parcial / Legado |
```

### 5.2 Resumo do serviço

Em linguagem direta: o que o serviço faz, quem o usa, em qual contexto roda e o que ele **não** faz.

### 5.3 Autenticação e autorização

Mecanismo de autenticação, roles/scopes exigidos por operação e, quando o projeto for multitenant, como o tenant é resolvido e isolado.

### 5.4 Entidades expostas

Para cada entidade: nome exposto, projeção/entidade de banco, chave primária, campos que afetam contrato ou validação, permissões de leitura/escrita e regras de validação em create/update/delete. Não copiar o schema inteiro — priorizar o que afeta contrato, validação ou integração.

### 5.5 Actions e functions

Para cada action/function: nome, parâmetros, retorno, autorização, efeitos colaterais, validações, erros comuns e idempotência (quando relevante).

### 5.6 Parâmetros e configurações

Separar parâmetros de request, query options relevantes, variáveis de ambiente, parâmetros persistidos em banco e feature flags. Tabela padrão:

| Parâmetro | Origem | Tipo | Default | Obrigatório | Uso | Fonte |
|---|---|---|---|---|---|---|

### 5.7 Fluxos principais

Os fluxos mais importantes como passos numerados, cada um indicando: ator → chamada → entidades afetadas → resultado esperado → falhas conhecidas.

### 5.8 Exemplos

Pequenos e verificáveis: request, response, erro comum, filtro OData útil. Cargas grandes ficam em fixture ou teste — aponte o caminho.

### 5.9 Erros e troubleshooting

Tabela recomendada:

| Sintoma/Erro | Causa provável | Onde verificar | Ação sugerida |
|---|---|---|---|

O **formato** do payload de erro é transversal e vive em [`00_Contrato_de_Erro.md`](00_Contrato_de_Erro.md) — referencie e liste apenas os erros específicos do serviço.

### 5.10 Dívida técnica e planos

Seção final obrigatória, mesmo quando vazia (usar `_Sem itens registrados._` em cada bloco):

```md
## Dívida técnica e planos

### Dívida técnica atual

- [ ] Item com impacto, origem e arquivo relacionado.

### Limitações conhecidas

- Comportamento que existe hoje e limita uso/escala/segurança.

### Planos futuros

- Evolução desejada, sem apresentar como comportamento já existente.

### Fora do escopo deste documento

- Assuntos relacionados que vivem em outra pasta.
```

## 6. Nomenclatura

- `NN_<Dominio>.md` — prefixo numérico indica ordem de leitura (ex.: `01_Cadastro.md`).
- Sem espaços nem acentos no nome do arquivo.
- Não versionar documentação técnica em formatos binários (`.docx` etc.).

## 7. Como atualizar um documento existente

1. Ler o `.cds` do serviço.
2. Ler o `.js` do serviço e os handlers em `srv/lib/`.
3. Conferir as entidades correspondentes em `db/schema.cds`.
4. Comparar com a documentação atual.
5. Atualizar primeiro o comportamento implementado.
6. Mover divergências para "Dívida técnica e planos".

## 8. Anti-padrões (não faça)

| Anti-padrão | Por que evitar | Alternativa |
|---|---|---|
| Documentar comportamento planejado como atual | Leitor (humano ou IA) age sobre algo que não existe | Registrar em "Planos futuros" |
| Copiar o schema inteiro para o documento | Duplica fonte de verdade e apodrece em silêncio | Listar só campos que afetam contrato/validação, com link para `db/schema.cds` |
| Repetir o contrato de erro em cada documento | Divergência inevitável entre cópias | Referenciar `00_Contrato_de_Erro.md` |
| Misturar procedimento operacional com contrato de API | Público e ciclo de atualização diferentes | Criar runbook e linkar |

## 9. Checklist de qualidade

- [ ] O path do serviço e o nome do serviço CAP estão corretos.
- [ ] Todas as entidades e actions/functions expostas no `.cds` foram citadas.
- [ ] Roles/scopes foram conferidos no código.
- [ ] Parâmetros relevantes foram documentados com origem e default.
- [ ] Fluxos principais estão descritos com resultado esperado.
- [ ] Erros comuns têm causa e ação sugerida.
- [ ] Dívida técnica não foi misturada com comportamento atual.
- [ ] Planos futuros estão marcados como planos.
- [ ] Links para código e docs relacionados são relativos e resolvem.
- [ ] O documento pode ser lido isoladamente por uma IA.

## 10. Prompt base para gerar ou revisar um documento

Use este prompt ao solicitar a um agente a criação ou revisão de um documento desta pasta:

```text
Você está trabalhando no projeto <PROJETO>.

Objetivo:
Gerar ou revisar a documentação de API do serviço <NOME_DO_SERVICO>, seguindo o contrato editorial em docs/api/guide.md.

Escopo:
- Documentar o funcionamento atual implementado no código.
- Cobrir: status, resumo do serviço, autenticação/autorização, entidades, actions/functions, parâmetros, fluxos principais, exemplos, erros e dívida técnica.
- Separar claramente comportamento atual de limitações, dívida técnica e planos.
- Não inventar comportamento que não exista no código.

Fontes obrigatórias:
- o .cds do serviço em srv/
- o .js do serviço e handlers em srv/lib/
- db/schema.cds
- docs/api/00_Contrato_de_Erro.md (contrato transversal de erro — referenciar, não copiar)
- componentes de background relacionados (docs/runtime/), se houver

Regras:
1. Comece pelo contrato CDS.
2. Confirme o comportamento no handler JS.
3. Confirme campos e chaves no schema.
4. Liste divergências entre código e documentação atual.
5. Atualize a documentação para refletir o estado atual.
6. Registre divergências e melhorias em "Dívida técnica e planos".
7. Use as seções obrigatórias do guia, na ordem prescrita.
8. Inclua links relativos para arquivos-fonte e docs relacionados.

Entrega esperada:
- Arquivo Markdown com seção "Status" no início e "Dívida técnica e planos" no final.
- Sem planos ou promessas misturados ao comportamento atual.
```

## 11. Fontes normativas

- [`00_Contrato_de_Erro.md`](00_Contrato_de_Erro.md) — contrato transversal de erro
- [`../standards/cap-backend.md`](../standards/cap-backend.md) — normas de código do backend CAP
- [`../standards/pitfalls.md`](../standards/pitfalls.md) — armadilhas conhecidas de CAP/BTP
- [`../runtime/guide.md`](../runtime/guide.md) — contrato editorial dos componentes de background
- [`../process/templates/TEMPLATE_GUIDE.md`](../process/templates/TEMPLATE_GUIDE.md) — esqueleto para guias-receita
