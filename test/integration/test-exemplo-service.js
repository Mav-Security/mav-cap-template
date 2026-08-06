#!/usr/bin/env node
'use strict';

/**
 * test-exemplo-service.js — smoke de integração do modelo CAP
 *
 * Pré-condição de AMBIENTE: @sap/cds instalado (npm install na raiz).
 * Ausente → SKIP (exit 42) com motivo na primeira linha — nunca FAIL.
 *
 * Com o ambiente presente:
 *   T1: o modelo CDS (db/ + srv/) carrega e compila sem erro
 *   T2: existe ≥ 1 serviço definido em srv/
 *   T3: o serviço expõe ≥ 1 entidade
 *
 * Contrato de saída: 0 = PASS, 42 = SKIP (ambiente ausente), outro = FAIL.
 *
 * Por que node puro e não cds.test aqui: cds.test só sobe o servidor sob um
 * runner com hooks before/after (mocha) — em node puro toda request HTTP
 * falharia com "server was not started". Este smoke valida o modelo por carga
 * programática, que funciona em qualquer processo node. Suítes de integração
 * HTTP de verdade (cds.test + mocha) são um passo posterior do projeto — ver
 * docs/standards/testing.md.
 */

const path = require('node:path');
const fs = require('node:fs');

const ROOT = path.resolve(__dirname, '..', '..');

// ── Pré-condição de ambiente: @sap/cds ───────────────────────────────────────
let cds;
try {
  cds = require('@sap/cds');
} catch (err) {
  const isCdsMissing = err && err.code === 'MODULE_NOT_FOUND' && /@sap[\\/]cds/.test(String(err.message));
  if (isCdsMissing) {
    console.log('SKIP: @sap/cds não está instalado — rode `npm install` na raiz do projeto para habilitar esta suíte.');
    process.exit(42);
  }
  // Outro módulo ausente ou erro de carga = instalação quebrada → FAIL, não SKIP.
  console.error(`FAIL: erro inesperado ao carregar @sap/cds: ${err.message}`);
  process.exit(1);
}

// ── Harness mínimo (padrão das suítes deste repo) ────────────────────────────
let passed = 0;
let failed = 0;
function assert(cond, label) {
  if (cond) { passed++; console.log(`  PASS: ${label}`); }
  else { failed++; console.error(`  FAIL: ${label}`); }
}
function finish() {
  console.log(`\nResultado: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

(async () => {
  console.log(`smoke de integração — @sap/cds ${cds.version || '(versão desconhecida)'}`);

  const srvDir = path.join(ROOT, 'srv');
  if (!fs.existsSync(srvDir)) {
    console.error(`FAIL: pasta srv/ não encontrada em ${ROOT} — a árvore do projeto está quebrada.`);
    process.exit(1);
  }
  const roots = [path.join(ROOT, 'db'), srvDir].filter((d) => fs.existsSync(d));

  // T1: o modelo carrega e compila
  let model;
  try {
    model = await cds.load(roots);
    assert(true, 'T1: modelo CDS (db/ + srv/) carrega sem erro');
  } catch (err) {
    assert(false, `T1: modelo CDS carrega sem erro — falhou: ${err.message}`);
    finish(); // sem modelo não há o que verificar em T2/T3
    return;
  }

  const defs = model.definitions || {};

  // T2: ≥ 1 serviço definido
  const services = Object.entries(defs).filter(([, d]) => d.kind === 'service');
  assert(services.length >= 1, `T2: existe ≥ 1 serviço definido (encontrados: ${services.length})`);

  // T3: o serviço expõe ≥ 1 entidade (definição "Servico.Entidade" no modelo)
  const exposed = services.flatMap(([svcName]) =>
    Object.keys(defs).filter((n) => defs[n].kind === 'entity' && n.startsWith(`${svcName}.`)));
  assert(exposed.length >= 1, `T3: serviço expõe ≥ 1 entidade (encontradas: ${exposed.length})`);
  if (exposed.length) console.log(`       entidades expostas: ${exposed.join(', ')}`);

  finish();
})().catch((err) => {
  console.error(`FAIL inesperado: ${(err && err.stack) || err}`);
  process.exit(1);
});
