# Contrato de Erro

Envelope de erro padronizado e transversal a todos os serviços do backend: estrutura do payload, códigos estáveis, resolução de idioma e exemplos.

> Documento transversal: os documentos de API por domínio (`docs/api/NN_<Dominio>.md`) **referenciam esta página** em vez de repetir o contrato. Como implementar as validações que emitem esses erros: [../standards/cap-backend.md](../standards/cap-backend.md) §5–§6.

## 1. Formato da resposta de erro

Toda rejeição de handler retorna o payload de erro OData padrão do CAP:

```json
{
  "error": {
    "code": "entity_not_found_by_id",
    "message": "Pedido '2eb83189-b9f1-4d1b-8fca-9e07532cd0b2' não encontrado",
    "target": "ID",
    "@Common.numericSeverity": 4
  }
}
```

*(payload de exemplo — a entidade `Pedido` é fictícia)*

| Campo | Semântica | Estável? |
|---|---|---|
| `error.code` | **Chave i18n** da mensagem (snake_case). Identifica a condição de erro. | **Sim** — use para lógica de cliente |
| `error.message` | Texto para leitura humana, resolvido no idioma do request. | **Não** — muda por idioma e pode ser reescrito |
| `error.target` | Campo/parâmetro que causou o erro (quando aplicável). | Sim, quando presente |
| Status HTTP | `400/403/404/409/422/500` conforme a condição (§3). | Sim |

O envelope é montado **sempre** pelo builder central [`srv/lib/errors.js`](../../srv/lib/errors.js), que produz `{ code, status, message }` — handlers nunca montam o payload à mão. `error.target` é acréscimo opcional do call site (o `req.error`/`req.reject` do CAP o aceita) quando a condição aponta um campo específico. O builder não tem dependências externas e é coberto pela suíte unit (ver [../standards/testing.md](../standards/testing.md)).

### 1.1 Regra do cliente: match por `code`, nunca por `message`

Clientes que precisam distinguir condições **casam `error.code`** (e/ou o status HTTP). Fazer match em `error.message` quebra em silêncio na primeira tradução ou reescrita do texto: o cliente cai no tratamento genérico sem nenhum erro visível.

## 2. Códigos: convenção de nomenclatura

- Formato: `snake_case`, padrão `<contexto>_<condicao>` (ex.: `field_required`, `entity_not_found`).
- Cada código identifica **uma condição**, não um endpoint — o mesmo código é reutilizado por todos os handlers que rejeitam pela mesma razão.
- Código novo só nasce se nenhuma família existente (§5) cobre a condição; a chave entra em **todos** os bundles de idioma no mesmo commit (§4).
- O código **não** carrega o status HTTP (o status vai no próprio HTTP da resposta). Não usar `"404"` como code.

## 3. Status HTTP por condição

| Status | Condição | Exemplos de código |
|---|---|---|
| `400` | Payload/contrato inválido: campo ausente, tipo errado, valor fora do domínio, campo imutável no UPDATE, divergência URL × payload | `field_required`, `field_invalid_value`, `payload_invalid_fields` |
| `403` | Autorização/escopo: papel insuficiente ou recurso fora do escopo do contexto (geralmente emitido pelo próprio CAP ou pelo guard de tenant) | `entity_not_owned_by_tenant` |
| `404` | Recurso não encontrado | `entity_not_found`, `entity_not_found_by_id` |
| `409` | Conflito de estado: duplicidade, filhos bloqueando remoção, concorrência otimista | `entity_duplicate_key`, `entity_has_children`, `entity_state_changed` |
| `422` | Regra de negócio violada com payload sintaticamente válido (usar com parcimônia; na dúvida, `400`) | — |
| `500` | Falha interna não mapeada — nunca usada para erro de validação | — |

## 4. Resolução de idioma

O idioma vem do header `Accept-Language` do request; o CAP normaliza a variante regional antes de o handler rodar (`cds.context.locale`).

| `Accept-Language` | Locale resolvido | Idioma da `message` |
|---|---|---|
| `pt-BR`, `pt-PT`, `pt` | `pt` | Português |
| `en-US`, `en-GB`, `en` | `en` | Inglês |
| locale não suportado (ex.: `ja-JP`) | — | **Português** (fallback) |
| *(header ausente)* | — | **Português** (fallback) |

Regras:

1. **O fallback para o idioma padrão do projeto (pt) é decisão explícita**, implementada com uma allowlist de locales suportados no helper de mensagens — nunca delegada ao `default_language` do framework. Sem o guard, clientes de locale não suportado mudariam de idioma silenciosamente em um upgrade de configuração. O comportamento é protegido por teste de integração dedicado.
2. Adicionar um idioma = criar `_i18n/messages_<xx>.properties` completo + incluir o locale na allowlist do helper. Nenhum handler muda.
3. Se o cliente recebe o idioma errado apesar do header, verifique a **propagação do header** pela cadeia (roteador/proxy pode filtrar `Accept-Language`) antes de suspeitar do backend.

## 5. Onde vivem as mensagens

| Arquivo | Conteúdo |
|---|---|
| `_i18n/messages.properties` | Fallback base (idioma padrão do projeto) |
| `_i18n/messages_pt.properties` | Português |
| `_i18n/messages_en.properties` | Inglês |
| `srv/lib/` (helper de mensagens) | `msg(key, params, localeOverride)` — resolve chave + interpolação + locale |

Regras:

1. Todos os bundles têm o **mesmo conjunto de chaves** — a paridade é verificada por teste (chave adicionada em um arquivo e esquecida em outro = suíte vermelha).
2. **Interpolação:** placeholders são `{nome}`, resolvidos pelo helper:

   ```text
   entity_not_found_by_id={entity} '{id}' não encontrado(a)
   → msg('entity_not_found_by_id', { entity: 'Pedido', id: '2eb83189-…' })
   ```

3. Placeholder sem valor correspondente **permanece literal** (`{id}`) de propósito: denuncia o defeito de call site em vez de virar `undefined` no meio da frase, que passaria por texto legítimo.
4. Se a chave não existe no bundle, a `message` sai com a **chave crua** — também deliberado: torna o esquecimento visível em qualquer teste manual.
5. Funções auxiliares de validação retornam `{ code, params }` para o handler rejeitar via builder — nunca texto pronto (texto pronto congela o idioma no ponto errado da cadeia).

## 6. Famílias de chave genéricas

As famílias abaixo cobrem a maior parte das validações — **reutilize antes de criar chave nova**:

| Chave | Uso | Status | Placeholders |
|---|---|---|---|
| `field_required` | Campo obrigatório ausente | 400 | `{field}` |
| `field_cannot_be_empty` | String vazia | 400 | `{field}` |
| `field_must_be_uuid` | Formato UUID inválido | 400 | `{field}` |
| `field_must_be_boolean` | Tipo boolean esperado | 400 | `{field}` |
| `field_must_be_integer` | Tipo inteiro esperado | 400 | `{field}` |
| `field_max_length` | Tamanho máximo excedido | 400 | `{field}`, `{max}` |
| `field_invalid_value` | Valor fora do domínio aceito (enum/allowlist) | 400 | `{field}`, `{value}`, `{accepted}` |
| `field_immutable_on_update` | Campo não alterável em UPDATE | 400 | `{field}` |
| `field_url_payload_mismatch` | Chave da URL diverge da chave no payload | 400 | `{field}` |
| `payload_property_unknown` | Propriedade **inexistente no modelo** | 400 | `{property}`, `{entity}` |
| `payload_invalid_fields` | Campos que existem no modelo mas **não são graváveis** na operação | 400 | `{entity}`, `{fields}` |
| `entity_not_found` | Registro ausente | 404 | `{entity}` |
| `entity_not_found_by_id` | Registro ausente, com identificador | 404 | `{entity}`, `{id}` |
| `entity_not_owned_by_tenant` | Registro fora do escopo do contexto | 403 | `{entity}` |
| `entity_duplicate_key` | Chave natural já existe | 409 | `{entity}`, `{key}` |
| `entity_has_children` | Remoção/alteração bloqueada por registros filhos | 409 | `{entity}`, `{children}`, `{count}` |
| `entity_state_changed` | Guard otimista de concorrência (§6.1) | 409 | `{status}` |

### 6.1 `entity_state_changed` vs precondição de estado

Dois `409` de estado com semânticas distintas — não confundir:

- **`entity_state_changed`** — o UPDATE levou o estado esperado no `WHERE` e **nenhuma linha foi afetada**: outro ator mudou o estado entre a validação e a gravação. Nada foi gravado. O `{status}` informado é **relido dentro da mesma transação** (estado real corrente, não o que a validação tinha lido). Tratamento do cliente: recarregar e decidir a partir do estado real — nunca repetir a chamada às cegas.
- **Precondição do pedido** (ex.: cancelar algo já concluído) — rejeitada **antes** de tentar gravar, por regra do próprio pedido. Use uma chave específica da condição, não `entity_state_changed`.

### 6.2 `payload_property_unknown` vs `payload_invalid_fields`

- `payload_property_unknown`: a propriedade **não existe** no modelo (typo, campo aninhado indevido). Emitida pelo guard transversal de payload.
- `payload_invalid_fields`: a propriedade **existe** no modelo, mas não é gravável naquela operação (campo de sistema, projeção read-only). Emitida pelo guard do handler.

## 7. Exemplos de payload

*(todos os exemplos abaixo usam a entidade fictícia `Pedidos`)*

**400 — campo obrigatório ausente:**

```json
{
  "error": {
    "code": "field_required",
    "message": "O campo 'titulo' é obrigatório",
    "target": "titulo",
    "@Common.numericSeverity": 4
  }
}
```

**400 — valor fora do enum (validação server-side de allowlist):**

```json
{
  "error": {
    "code": "field_invalid_value",
    "message": "Valor 'FINALIZADO' inválido para o campo 'status'. Aceitos: ABERTO, EM_ANDAMENTO, CONCLUIDO",
    "target": "status",
    "@Common.numericSeverity": 4
  }
}
```

**404 — registro não encontrado:**

```json
{
  "error": {
    "code": "entity_not_found_by_id",
    "message": "Pedido '2eb83189-b9f1-4d1b-8fca-9e07532cd0b2' não encontrado",
    "@Common.numericSeverity": 4
  }
}
```

**409 — concorrência otimista:**

```json
{
  "error": {
    "code": "entity_state_changed",
    "message": "O estado do registro mudou para 'CONCLUIDO' durante a operação. Recarregue e tente novamente",
    "@Common.numericSeverity": 4
  }
}
```

## 8. Como adicionar uma condição de erro nova

- [ ] Confirmar que nenhuma família existente (§6) cobre a condição.
- [ ] Definir a chave `snake_case` no padrão `<contexto>_<condicao>` e o status HTTP (§3).
- [ ] Adicionar a chave em **todos** os bundles `_i18n/messages*.properties` no mesmo commit.
- [ ] Emitir o erro no handler via builder de [`srv/lib/errors.js`](../../srv/lib/errors.js) + helper `msg(key, params)` — nunca texto hardcoded.
- [ ] Passar `target` quando a condição aponta um campo/parâmetro específico.
- [ ] Cobrir com teste: a condição dispara, o `code` é o esperado, o status é o esperado (ver [../standards/testing.md](../standards/testing.md)).
- [ ] Documentar a condição na página de API do domínio (`docs/api/`), referenciando esta página para o envelope.

## 9. Erros e troubleshooting

| Sintoma | Causa provável | Ação |
|---|---|---|
| `message` mostra a chave crua (`field_required`) | Chave ausente no bundle, ou typo no call site | Adicionar a chave em **todos** os bundles |
| `message` contém `{field}` literal | `msg()` chamado sem o `params` correspondente | Passar o objeto de params no call site |
| Cliente recebe o idioma padrão mesmo com `Accept-Language` válido | Header não chega (roteador/proxy filtra) ou locale mal formado | Conferir `cds.context.locale` no handler e a propagação do header |
| Idioma do framework "vazou" para locale não suportado | Allowlist de locales removida do helper | Restaurar o guard; manter o teste discriminador |
| Cliente trata condição errada | Match feito em `error.message` | Migrar o cliente para `error.code` |

## 10. Anti-padrões (não faça)

- Fazer match em `error.message` no cliente (quebra na primeira tradução).
- Usar o status HTTP como `error.code` (`"404"`) — o code é chave semântica.
- Texto de erro hardcoded no handler ou retornado pronto por função auxiliar.
- Chave adicionada em um bundle e esquecida nos demais (a paridade é testada — mas não conte com o teste para lembrar).
- Criar chave nova quando uma família genérica (§6) já cobre a condição.
- Mensagem que não nomeia o campo/parâmetro técnico nem explica por que falhou.
- Reutilizar `entity_state_changed` para precondição de estado rejeitada antes da gravação (§6.1).
- Montar o payload de erro à mão em vez de usar o builder central.

## 11. Checklist de qualidade

Ao alterar este contrato (código novo, idioma novo, mudança de envelope):

- [ ] A tabela de famílias de chave (§6) reflete os bundles `_i18n/messages*.properties` reais.
- [ ] Os exemplos de payload (§7) são JSON válido e usam apenas entidades fictícias marcadas como exemplo.
- [ ] Toda mudança de comportamento do envelope está datada e explicada (o `code` é contrato público).
- [ ] Os documentos de API por domínio continuam referenciando esta página em vez de repetir o contrato.
- [ ] O documento pode ser lido isoladamente por uma IA.

## 12. Fontes normativas

- [../standards/cap-backend.md](../standards/cap-backend.md) — garantias obrigatórias do handler que emitem estes erros (§5) e resumo operacional do contrato (§6).
- [../standards/testing.md](../standards/testing.md) — como cobrir condições de erro e paridade de bundles com testes.
- [../standards/pitfalls.md](../standards/pitfalls.md) — armadilhas de runtime relacionadas (contrato de retorno de DML, colunas minúsculas em SQL cru).
- [guide.md](guide.md) — contrato editorial dos documentos de API por domínio.
- [`srv/lib/errors.js`](../../srv/lib/errors.js) — builder do envelope (implementação de referência).
