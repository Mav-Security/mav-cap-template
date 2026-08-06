// ══════════════════════════════════════════════════════════════════
// srv/service.cds — definição do serviço principal.
// Projeta entidades de db/schema.cds (fonte única do modelo) e declara
// as actions. A implementação (validações, handlers) vive em
// srv/service.js — mesmo basename, convenção do CAP.
// ══════════════════════════════════════════════════════════════════
using { mav.novoprojeto as db } from '../db/schema';

// AJUSTE: ao ativar XSUAA em produção, restrinja o acesso, ex.:
//   service MainService @(requires: 'authenticated-user') { ... }
// e mapeie roles do domínio via @restrict nas entidades.
@path: '/main'
service MainService {

  entity Items as projection on db.Items;

  /**
   * Exemplo de action com validação server-side completa:
   * ID obrigatório, enum validado contra o modelo, 404 com envelope
   * de erro padronizado quando o Item não existe (srv/service.js).
   */
  action setItemStatus(ID : UUID, status : String) returns Items;
}
