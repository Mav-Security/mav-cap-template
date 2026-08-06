#!/usr/bin/env node
'use strict';

/**
 * test-exemplo-unit.js — suíte unitária de exemplo do template
 *
 * Cobre o builder do envelope de erro em srv/lib/errors.js (contrato descrito em
 * docs/api/00_Contrato_de_Erro.md e docs/standards/testing.md):
 *   F1: buildError monta o envelope { code, status, message } com template registrado
 *   F2: status omitido → DEFAULT_STATUS (400)
 *   F3: code sem template registrado → message = chave crua (falha visível, nunca texto plausível errado)
 *   F4: messageOverride vence o template registrado
 *   F5: interpolate resolve {placeholders}; placeholder sem valor permanece literal
 *   F6: helpers de conveniência (fieldRequired, fieldInvalidValue, entityNotFoundById)
 *   F7: code é estável — devolvido exatamente como recebido (cliente casa por code)
 *   F8: chamadas independentes produzem envelopes independentes (sem estado compartilhado)
 *
 * Regras desta suíte (ver docs/standards/testing.md):
 *   - roda com `node` puro:  node test/lib/test-exemplo-unit.js
 *   - ZERO dependências instaladas — passa antes de qualquer `npm install`
 *   - contrato de saída: 0 = PASS, qualquer outro = FAIL
 *     (42 é reservado a SKIP por ambiente; arquivo de produção ausente é DEFEITO → FAIL)
 */

const path = require('node:path');

// ── Carga do módulo sob teste ────────────────────────────────────────────────
const MOD_PATH = path.resolve(__dirname, '..', '..', 'srv', 'lib', 'errors.js');

let errors;
try {
  errors = require(MOD_PATH);
} catch (err) {
  console.error(`FAIL: não consegui carregar ${MOD_PATH}`);
  console.error(`      ${err.message}`);
  console.error('      srv/lib/errors.js precisa existir e não pode ter dependência externa');
  console.error('      (esta suíte roda antes do npm install).');
  process.exit(1);
}

const {
  DEFAULT_STATUS, interpolate, buildError,
  fieldRequired, fieldInvalidValue, entityNotFoundById,
} = errors;

for (const [name, fn] of Object.entries({ interpolate, buildError, fieldRequired, fieldInvalidValue, entityNotFoundById })) {
  if (typeof fn !== 'function') {
    console.error(`FAIL: srv/lib/errors.js não exporta a função esperada '${name}'.`);
    console.error(`      Exports encontrados: [${Object.keys(errors).join(', ')}]`);
    process.exit(1);
  }
}

// ── Harness mínimo (padrão das suítes de test/lib) ───────────────────────────
let passed = 0;
let failed = 0;
function assert(cond, label) {
  if (cond) { passed++; console.log(`  PASS: ${label}`); }
  else { failed++; console.error(`  FAIL: ${label}`); }
}

// ── F1: envelope completo com template registrado ────────────────────────────
console.log('F1: buildError monta { code, status, message } com template registrado');
{
  const e = buildError('field_required', 400, { field: 'name' });
  assert(e.code === 'field_required', 'F1: code preservado');
  assert(e.status === 400, 'F1: status preservado (400)');
  assert(typeof e.message === 'string' && e.message.includes("'name'"),
    'F1: message interpolada com o placeholder {field}');
  assert(!e.message.includes('{field}'), 'F1: nenhum placeholder sobrando na message');
}

// ── F2: status default ───────────────────────────────────────────────────────
console.log('F2: status omitido cai no DEFAULT_STATUS');
{
  assert(DEFAULT_STATUS === 400, 'F2: DEFAULT_STATUS exportado = 400');
  const e = buildError('field_required', undefined, { field: 'x' });
  assert(e.status === DEFAULT_STATUS, 'F2: status omitido → DEFAULT_STATUS');
}

// ── F3: code sem template → chave crua visível ───────────────────────────────
console.log('F3: code sem template registrado vira message crua (falha visível)');
{
  const e = buildError('chave_sem_template_registrado', 422);
  assert(e.code === 'chave_sem_template_registrado', 'F3: code preservado');
  assert(e.status === 422, 'F3: status informado preservado (422)');
  assert(e.message === 'chave_sem_template_registrado',
    'F3: message = a própria chave (denuncia template ausente, não inventa texto)');
}

// ── F4: messageOverride vence o template ─────────────────────────────────────
console.log('F4: messageOverride vence o template registrado');
{
  const e = buildError('field_required', 400, { field: 'idade' }, 'Override: {field} exigido');
  assert(e.message === 'Override: idade exigido', 'F4: override interpolado usado no lugar do template');
}

// ── F5: interpolate — placeholder sem valor permanece literal ────────────────
console.log('F5: interpolate resolve placeholders; sem valor, permanece literal');
{
  assert(interpolate('A {x} B {y}', { x: '1' }) === 'A 1 B {y}',
    'F5: valor presente é resolvido; ausente permanece {literal}');
  assert(interpolate('A {x} B', null) === 'A {x} B', 'F5: params null → template intacto');
  assert(interpolate('A {x} B', { x: null }) === 'A {x} B',
    'F5: valor null permanece literal (nunca vira a string "null")');
}

// ── F6: helpers de conveniência ──────────────────────────────────────────────
console.log('F6: helpers de conveniência produzem code/status corretos');
{
  const r = fieldRequired('name');
  assert(r.code === 'field_required' && r.status === 400, 'F6: fieldRequired → field_required/400');
  assert(r.message.includes("'name'"), 'F6: fieldRequired cita o campo');

  const i = fieldInvalidValue('status', 'X', ['A', 'B']);
  assert(i.code === 'field_invalid_value' && i.status === 400, 'F6: fieldInvalidValue → field_invalid_value/400');
  assert(i.message.includes("'X'") && i.message.includes('A, B'),
    'F6: fieldInvalidValue cita o valor rejeitado e os aceitos');

  const n = entityNotFoundById('Item', 'abc-123');
  assert(n.code === 'entity_not_found_by_id' && n.status === 404, 'F6: entityNotFoundById → entity_not_found_by_id/404');
  assert(n.message.includes('Item') && n.message.includes('abc-123'),
    'F6: entityNotFoundById cita entidade e identificador');
}

// ── F7: code estável, sem transformação ──────────────────────────────────────
console.log('F7: code devolvido exatamente como recebido (lógica de cliente casa por code)');
{
  const e = buildError('minha_chave_snake_case', 409);
  assert(e.code === 'minha_chave_snake_case', 'F7: code idêntico ao informado');
}

// ── F8: sem estado compartilhado entre chamadas ──────────────────────────────
console.log('F8: chamadas independentes não compartilham estado');
{
  const e1 = buildError('code_um', 400, { field: 'a' });
  const e2 = buildError('code_dois', 409, { field: 'b' });
  assert(e1 !== e2, 'F8: envelopes são objetos distintos');
  assert(e1.code === 'code_um' && e2.code === 'code_dois', 'F8: cada envelope mantém o próprio code');
  assert(e1.status === 400 && e2.status === 409, 'F8: cada envelope mantém o próprio status');
}

// ── Resultado ────────────────────────────────────────────────────────────────
console.log(`\nResultado: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
