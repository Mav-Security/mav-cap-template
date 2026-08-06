#!/usr/bin/env node
'use strict';

/**
 * init-project.js — instancia o template com o nome real do projeto.
 *
 * Substitui, em TODOS os arquivos de texto do repositório, os dois literais
 * de placeholder do template:
 *   - nome do projeto : 'mav-novo-projeto'  → <nome-novo>
 *   - namespace CDS   : 'mav.novoprojeto'   → <namespace-novo>
 * e imprime um relatório do que mudou (arquivo por arquivo + totais).
 *
 * Uso:
 *   npm run init -- <nome-do-projeto> [namespace]
 *   node scripts/init-project.js <nome-do-projeto> [namespace]
 *
 * Regras:
 *   - <nome-do-projeto> em kebab-case minúsculo (ex.: mav-vendas).
 *   - [namespace] é opcional; se omitido é derivado do nome:
 *       'mav-vendas' → 'mav.vendas'  |  'vendas' → 'mav.vendas'
 *     (prefixo 'mav-' vira segmento 'mav.', hífens restantes são removidos).
 *
 * Node.js puro, sem dependências externas e sem bash — portável
 * Windows/Linux (convenção do repo, ver docs/standards/testing.md §3).
 */

const fs = require('fs');
const path = require('path');

const OLD_NAME = 'mav-novo-projeto';
const OLD_NAMESPACE = 'mav.novoprojeto';

const ROOT = path.resolve(__dirname, '..');
const SELF = path.resolve(__filename);

// Diretórios nunca varridos: artefatos de build, deps e metadados de VCS.
const SKIP_DIRS = new Set(['.git', 'node_modules', 'gen', 'dist', 'mta_archives']);

const NAME_RE = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const NAMESPACE_RE = /^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/;

function usage() {
  console.log('Uso: npm run init -- <nome-do-projeto> [namespace]');
  console.log('Ex.: npm run init -- mav-vendas          → namespace mav.vendas');
  console.log('Ex.: npm run init -- mav-vendas mav.crm  → namespace explícito');
}

/** Deriva o namespace CDS a partir do nome kebab-case do projeto. */
function deriveNamespace(name) {
  const base = name.startsWith('mav-') ? name.slice(4) : name;
  return 'mav.' + base.replace(/-/g, '');
}

/** Heurística de binário: qualquer byte NUL descarta o arquivo. */
function isTextBuffer(buf) {
  return !buf.includes(0);
}

function countOccurrences(text, literal) {
  return text.split(literal).length - 1;
}

/** Varre a árvore a partir de dir, respeitando SKIP_DIRS. */
function collectFiles(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) collectFiles(full, out);
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function main() {
  const newName = process.argv[2];
  const nsArg = process.argv[3];

  if (!newName) {
    console.error('ERRO: informe o nome do novo projeto.');
    usage();
    process.exit(1);
  }
  if (!NAME_RE.test(newName)) {
    console.error(`ERRO: nome '${newName}' inválido — use kebab-case minúsculo (ex.: mav-vendas).`);
    process.exit(1);
  }
  if (newName === OLD_NAME) {
    console.log(`Nome informado é o próprio placeholder '${OLD_NAME}' — nada a fazer.`);
    process.exit(0);
  }

  const newNamespace = nsArg || deriveNamespace(newName);
  if (!NAMESPACE_RE.test(newNamespace)) {
    console.error(`ERRO: namespace '${newNamespace}' inválido — use segmentos minúsculos separados por ponto (ex.: mav.vendas).`);
    process.exit(1);
  }

  console.log(`Instanciando template em: ${ROOT}`);
  console.log(`  nome do projeto : '${OLD_NAME}' → '${newName}'`);
  console.log(`  namespace CDS   : '${OLD_NAMESPACE}' → '${newNamespace}'`);
  console.log('');

  const files = collectFiles(ROOT, []);
  const report = [];
  let scanned = 0;
  let skippedBinary = 0;

  for (const file of files) {
    // Este script preserva os próprios literais (constantes OLD_*).
    if (path.resolve(file) === SELF) continue;

    const buf = fs.readFileSync(file);
    if (!isTextBuffer(buf)) {
      skippedBinary++;
      continue;
    }
    scanned++;

    const text = buf.toString('utf8');
    const nameCount = countOccurrences(text, OLD_NAME);
    const nsCount = countOccurrences(text, OLD_NAMESPACE);
    if (nameCount === 0 && nsCount === 0) continue;

    const updated = text
      .split(OLD_NAME).join(newName)
      .split(OLD_NAMESPACE).join(newNamespace);

    fs.writeFileSync(file, updated, 'utf8');
    report.push({ rel: path.relative(ROOT, file), nameCount, nsCount });
  }

  // ── Relatório ────────────────────────────────────────────────────
  console.log('Arquivos modificados:');
  if (report.length === 0) {
    console.log('  (nenhum — os placeholders não foram encontrados)');
  } else {
    for (const r of report) {
      const parts = [];
      if (r.nameCount) parts.push(`${r.nameCount}x nome`);
      if (r.nsCount) parts.push(`${r.nsCount}x namespace`);
      console.log(`  ${r.rel}  (${parts.join(', ')})`);
    }
  }

  const totalName = report.reduce((s, r) => s + r.nameCount, 0);
  const totalNs = report.reduce((s, r) => s + r.nsCount, 0);
  console.log('');
  console.log(`Total: ${report.length} arquivo(s) modificado(s) de ${scanned} de texto varrido(s)` +
    (skippedBinary ? ` (${skippedBinary} binário(s) ignorado(s))` : '') + '.');
  console.log(`       ${totalName} substituição(ões) de nome, ${totalNs} de namespace.`);
  console.log('');
  console.log('Próximos passos: revise docs/architecture/OVERVIEW.md, os ADRs e o mta.yaml;');
  console.log('depois rode `npm install`, `npm test` e `npm run lint:docs`.');
}

main();
