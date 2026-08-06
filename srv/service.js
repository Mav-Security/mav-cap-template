'use strict';

/**
 * service.js — implementação do MainService (srv/service.cds).
 *
 * Demonstra os dois padrões obrigatórios de handler do repo:
 *  1. Validação server-side de input — em especial de enums, que o
 *     runtime CAP NÃO valida sozinho (ver docs/standards/pitfalls.md):
 *     sem o guard abaixo, um CREATE com status inválido seria persistido.
 *  2. Rejeição com o envelope de erro padronizado { code, status, message }
 *     construído por srv/lib/errors.js (contrato em
 *     docs/api/00_Contrato_de_Erro.md) — nunca req.reject(500, 'texto solto').
 */

const cds = require('@sap/cds');
const { fieldRequired, fieldInvalidValue, entityNotFoundById } = require('./lib/errors');

const LOG = cds.log('main-service');

/**
 * Extrai os valores válidos de um `type ... enum` do modelo compilado.
 * Fonte única: db/schema.cds — a lista NUNCA é duplicada à mão no handler.
 * Suporta enum com valor explícito (ACTIVE = 'ACTIVE') e simbólico (ACTIVE;).
 *
 * @param {string} typeFqn  nome qualificado do type (ex.: 'mav.novoprojeto.ItemStatus')
 * @returns {string[]}
 */
function enumValues(typeFqn) {
  const def = cds.model && cds.model.definitions && cds.model.definitions[typeFqn];
  if (!def || !def.enum) {
    // Falha de boot VISÍVEL: modelo e handler divergiram (type renomeado
    // ou removido do schema). Melhor quebrar aqui do que validar contra
    // uma lista vazia e aceitar qualquer valor em silêncio.
    throw new Error(`enumValues: type '${typeFqn}' não encontrado (ou sem enum) no modelo CDS`);
  }
  return Object.entries(def.enum).map(([symbol, spec]) =>
    (spec && spec.val !== undefined) ? spec.val : symbol
  );
}

module.exports = cds.service.impl(function () {
  const { Items } = this.entities;

  // Resolvido UMA vez no boot do serviço, direto do modelo compilado.
  const STATUS_VALUES = enumValues('mav.novoprojeto.ItemStatus');

  // ── Validação server-side em toda escrita ─────────────────────────
  // `before` roda antes do handler genérico de persistência do CAP;
  // `return req.reject(...)` interrompe o processamento da request.
  this.before(['CREATE', 'UPDATE'], Items, (req) => {
    const { name, status } = req.data;

    // Campo obrigatório: o `not null` do CDS só protege o INSERT no banco
    // (erro 500 ilegível); o guard devolve 400 com code estável.
    if (req.event === 'CREATE' && (name === undefined || name === null || String(name).trim() === '')) {
      return req.reject(fieldRequired('name'));
    }

    // Enum: o CAP NÃO valida server-side — sem este guard, qualquer
    // string entra no banco (armadilha documentada no pitfalls.md).
    if (status !== undefined && !STATUS_VALUES.includes(status)) {
      return req.reject(fieldInvalidValue('status', status, STATUS_VALUES));
    }
  });

  // ── Action setItemStatus — exemplo completo de validação + 404 ────
  this.on('setItemStatus', async (req) => {
    const { ID, status } = req.data;

    if (!ID) {
      return req.reject(fieldRequired('ID'));
    }
    if (!STATUS_VALUES.includes(status)) {
      return req.reject(fieldInvalidValue('status', status, STATUS_VALUES));
    }

    const item = await SELECT.one.from(Items).where({ ID });
    if (!item) {
      return req.reject(entityNotFoundById('Item', ID));
    }

    await UPDATE(Items).set({ status }).where({ ID });
    LOG.info(`setItemStatus: Item ${ID} → ${status}`);

    return { ...item, status };
  });
});
