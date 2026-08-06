'use strict';

/**
 * errors.js — builder do envelope de erro padronizado.
 *
 * Contrato completo em docs/api/00_Contrato_de_Erro.md. Resumo:
 *  - `code`    → chave semântica em snake_case. ESTÁVEL — clientes roteiam
 *                lógica por ela (nunca pelo texto da mensagem).
 *  - `status`  → HTTP status (400/403/404/409/422/500) conforme a condição.
 *  - `message` → texto para leitura humana. NÃO estável — pode ser reescrito
 *                ou traduzido sem aviso.
 *
 * Este módulo NÃO tem dependências (nem @sap/cds): é carregável com
 * `require` direto em teste unitário, sem `npm install`. A resolução i18n
 * das mensagens (bundle _i18n/messages*.properties via CAP) é camada
 * OPCIONAL por cima deste builder — ver docs/standards/cap-backend.md.
 *
 * Uso típico em handler:
 *   const { fieldRequired } = require('./lib/errors');
 *   if (!req.data.name) return req.reject(fieldRequired('name'));
 */

/** Status HTTP usado quando o chamador não informa um. */
const DEFAULT_STATUS = 400;

/**
 * Templates default (pt-BR) por chave de erro.
 * Placeholders no formato {nome} — resolvidos por interpolate().
 * Chave nova aqui exige entrada correspondente na tabela de famílias de
 * chave do contrato (docs/api/00_Contrato_de_Erro.md).
 */
const MESSAGES = {
  field_required: "O campo '{field}' é obrigatório.",
  field_invalid_value: "Valor '{value}' inválido para o campo '{field}'. Valores aceitos: {accepted}.",
  entity_not_found_by_id: "{entity} '{id}' não encontrado(a).",
};

/**
 * Interpola {placeholders} do template com os valores de params.
 *
 * Placeholder SEM valor correspondente permanece literal ("{field}") de
 * propósito: denuncia o defeito no call site em vez de virar a string
 * "undefined" no meio da frase, que passaria por texto legítimo.
 *
 * @param {string} template  texto com {placeholders}
 * @param {object} [params]  valores por nome de placeholder
 * @returns {string}
 */
function interpolate(template, params) {
  if (!params) return String(template);
  return String(template).replace(/\{(\w+)\}/g, (whole, key) =>
    (params[key] !== undefined && params[key] !== null) ? String(params[key]) : whole
  );
}

/**
 * Monta o envelope de erro { code, status, message }.
 *
 * Resolução da mensagem: `messageOverride` (se informado) > template de
 * MESSAGES[code] > a própria chave crua. A chave crua na tela é falha
 * VISÍVEL (código sem template registrado) — política deliberada: falha
 * aparente, nunca texto plausível errado.
 *
 * @param {string} code               chave semântica snake_case (estável)
 * @param {number} [status]           HTTP status; default 400
 * @param {object} [params]           valores para os {placeholders}
 * @param {string} [messageOverride]  template alternativo (ex.: já localizado)
 * @returns {{ code: string, status: number, message: string }}
 */
function buildError(code, status, params, messageOverride) {
  const template = messageOverride || MESSAGES[code] || String(code);
  return {
    code: String(code),
    status: Number(status) || DEFAULT_STATUS,
    message: interpolate(template, params),
  };
}

/**
 * 400 — campo obrigatório ausente.
 * @param {string} field
 */
function fieldRequired(field) {
  return buildError('field_required', 400, { field });
}

/**
 * 400 — valor fora do domínio aceito (ex.: enum inválido).
 * @param {string} field
 * @param {*} value
 * @param {string[]|string} accepted  lista de valores válidos
 */
function fieldInvalidValue(field, value, accepted) {
  const acceptedText = Array.isArray(accepted) ? accepted.join(', ') : String(accepted);
  return buildError('field_invalid_value', 400, { field, value, accepted: acceptedText });
}

/**
 * 404 — entidade não encontrada pelo identificador.
 * @param {string} entity  nome legível da entidade (ex.: 'Item')
 * @param {*} id
 */
function entityNotFoundById(entity, id) {
  return buildError('entity_not_found_by_id', 404, { entity, id });
}

module.exports = {
  DEFAULT_STATUS,
  MESSAGES,
  interpolate,
  buildError,
  fieldRequired,
  fieldInvalidValue,
  entityNotFoundById,
};
