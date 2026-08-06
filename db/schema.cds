// ══════════════════════════════════════════════════════════════════
// db/schema.cds — fonte ÚNICA do modelo de dados do projeto.
// Todo serviço em srv/ projeta entidades daqui; nenhuma entidade é
// declarada fora deste arquivo (ver docs/standards/cap-backend.md).
// ══════════════════════════════════════════════════════════════════
namespace mav.novoprojeto;

using { cuid, managed } from '@sap/cds/common';

/**
 * Status de um Item — exemplo de enum CDS tipado.
 *
 * ATENÇÃO (armadilha conhecida): o runtime CAP NÃO valida enums
 * server-side por padrão — um CREATE com status fora da lista seria
 * persistido em silêncio. A validação obrigatória vive em
 * srv/service.js (ver docs/standards/pitfalls.md).
 */
type ItemStatus : String(20) enum {
  ACTIVE   = 'ACTIVE';
  INACTIVE = 'INACTIVE';
}

/**
 * Entidade EXEMPLO do template — substitua pelo modelo real do projeto.
 *
 * Padrões a preservar ao modelar entidades novas:
 *  - aspect `cuid`    → chave técnica UUID gerada pelo CAP;
 *  - aspect `managed` → createdAt/createdBy/modifiedAt/modifiedBy automáticos;
 *  - `not null` explícito nos campos obrigatórios;
 *  - enums referenciam um `type` nomeado (nunca inline) para permitir
 *    validação server-side a partir do modelo compilado.
 */
@description: 'Entidade exemplo do template (item genérico com ciclo de vida ACTIVE/INACTIVE)'
entity Items : cuid, managed {
  name        : String(200) not null;
  description : String(2000);
  status      : ItemStatus default 'ACTIVE';
}
