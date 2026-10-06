#!/usr/bin/env node
'use strict';

// scripts/run-all-tests.js — runner de TODAS as suítes do projeto (alvo do `npm test`).
//
// Descobre test/**/test-*.js (recursivo) e executa CADA arquivo como processo
// filho `node <arquivo>`. Um arquivo = uma suíte = um processo: nenhuma suíte
// herda estado, mock ou require global de outra.
//
// CONTRATO DE SAÍDA DE CADA SUÍTE (ver docs/standards/testing.md §2):
//    0 → PASS
//   42 → SKIP  (pré-condição de AMBIENTE ausente — dependência não instalada,
//               credencial/binding externo. NUNCA usar 42 para defeito.)
//  !=0 → FAIL
//
// Exit code do runner: 0 somente se nenhuma suíte falhar. Qualquer FAIL → exit 1
// e o sumário nomeia os arquivos. SKIPs nunca derrubam o build, mas aparecem
// SEMPRE no sumário com o motivo (a suíte imprime uma linha "SKIP: <motivo>").
//
// Uso:
//   npm test                                    # tudo, saída compacta
//   node scripts/run-all-tests.js --verbose     # reemite a saída de cada suíte
//   node scripts/run-all-tests.js --bail        # para na primeira falha
//   node scripts/run-all-tests.js --only test/evals/   # só as suítes cujo caminho
//                                               # contém o trecho (`npm run test:evals`)
//   TEST_SUITE_TIMEOUT_MS=900000 npm test       # orçamento por suíte (padrão 180000 ms) —
//                                               # avaliação com modelo real é lenta

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const TEST_DIR = path.join(ROOT, 'test');
const SKIP_EXIT_CODE = 42;
const TIMEOUT_PADRAO_MS = 180000;
const TIMEOUT_MAXIMO_MS = 24 * 60 * 60 * 1000;
// Só inteiro decimal positivo vale. Qualquer outra coisa (vazio, "abc", "0", "1.5",
// "-5", "0x10") cai no padrão — nunca vira "sem limite" nem "mata na hora" em silêncio.
// O orçamento efetivo é impresso no cabeçalho da execução.
const PER_SUITE_TIMEOUT_MS = (() => {
  const bruto = String(process.env.TEST_SUITE_TIMEOUT_MS || '').trim();
  if (!/^\d+$/.test(bruto) || Number(bruto) < 1) return TIMEOUT_PADRAO_MS;
  return Math.min(Number(bruto), TIMEOUT_MAXIMO_MS);
})();

// ── CLI ──────────────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const VERBOSE = argv.includes('--verbose') || argv.includes('-v');
const BAIL = argv.includes('--bail');
// `--only <trecho>` ou `--only=<trecho>`; repetido, vale o primeiro.
const I_ONLY = argv.findIndex((a) => a === '--only' || a.startsWith('--only='));
const ONLY = (() => {
  if (I_ONLY === -1) return null;
  const a = argv[I_ONLY];
  const valor = a.startsWith('--only=') ? a.slice('--only='.length) : argv[I_ONLY + 1];
  return valor && !valor.startsWith('--') ? valor.split(path.sep).join('/') : null;
})();

// ── Cores (desligadas sem TTY ou sob NO_COLOR) ───────────────────────────────
const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const c = (code) => (s) => (useColor ? `\x1b[${code}m${s}\x1b[0m` : String(s));
const green = c(32), red = c(31), yellow = c(33), dim = c(2), bold = c(1);
const TAG = { PASS: () => green('PASS'), FAIL: () => red('FAIL'), SKIP: () => yellow('SKIP') };

function fmtMs(ms) { return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`; }
function header(title) {
  console.log('');
  console.log(bold('═'.repeat(74)));
  console.log(bold(title));
  console.log(bold('═'.repeat(74)));
}

// ── Descoberta: test/**/test-*.js, ordem determinística ──────────────────────
function discoverSuites() {
  if (!fs.existsSync(TEST_DIR)) return [];
  const found = [];
  const walk = (dir) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name, 'en'));
    for (const entry of entries) {
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(abs);
      else if (entry.isFile() && /^test-.*\.js$/.test(entry.name)) found.push(abs);
    }
  };
  walk(TEST_DIR);
  // Caminho relativo com "/" mesmo no Windows, para saída estável e copiável.
  return found.map((abs) => path.relative(ROOT, abs).split(path.sep).join('/')).sort();
}

// ── Execução de uma suíte como processo filho ────────────────────────────────
function runSuite(rel) {
  const started = Date.now();
  const res = spawnSync(process.execPath, [path.join(ROOT, rel)], {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: PER_SUITE_TIMEOUT_MS,
    maxBuffer: 16 * 1024 * 1024,
    env: process.env,
  });
  // spawnSync com timeout devolve status null + signal SIGTERM.
  const timedOut = res.signal === 'SIGTERM' && res.status === null;
  const status = timedOut ? 124 : (res.status === null ? 1 : res.status);
  return {
    rel, status, timedOut,
    durationMs: Date.now() - started,
    stdout: res.stdout || '',
    stderr: res.stderr || '',
    spawnError: res.error || null,
  };
}

// Reemite o output capturado (integral em --verbose; cauda em falhas).
function dumpOutput(r, { tail = 0 } = {}) {
  const combined = [r.stdout, r.stderr].filter(Boolean).join('');
  if (!combined.trim()) return;
  let lines = combined.replace(/\n$/, '').split('\n');
  if (tail > 0 && lines.length > tail) {
    console.log(dim(`      … ${lines.length - tail} linha(s) anteriores omitidas …`));
    lines = lines.slice(-tail);
  }
  for (const l of lines) console.log(dim('      │ ') + l);
}

// Primeira linha "SKIP: <motivo>" da saída — motivo nunca fica escondido.
function skipReason(r) {
  const line = `${r.stdout}\n${r.stderr}`.split('\n').find((l) => l.trim().startsWith('SKIP:'));
  return line ? line.trim().replace(/^SKIP:\s*/, '') : '(a suíte saiu com 42 sem imprimir "SKIP: <motivo>")';
}

// ── Main ─────────────────────────────────────────────────────────────────────
function main() {
  const startedAt = Date.now();
  const todas = discoverSuites();

  console.log(bold(`\nmav-novo-projeto — ${ONLY ? 'suítes selecionadas' : 'suíte completa'}`));
  console.log(dim(`node ${process.version}  •  cwd ${ROOT}  •  orçamento por suíte ${fmtMs(PER_SUITE_TIMEOUT_MS)}`));

  if (todas.length === 0) {
    console.error(red('\nNenhuma suíte encontrada em test/**/test-*.js — a árvore de testes está quebrada.'));
    console.error(dim('O template nasce com test/lib/test-exemplo-unit.js e test/integration/test-exemplo-service.js.'));
    return 1;
  }

  if (I_ONLY !== -1 && !ONLY) {
    console.error(red('\n--only exige um trecho de caminho (ex.: --only test/evals/ ou --only=test/evals/).'));
    return 1;
  }
  const suites = ONLY ? todas.filter((s) => s.includes(ONLY)) : todas;
  // Filtro que não casa nada é erro: "0 suítes, nenhuma falhou" seria um verde sobre o vazio.
  if (suites.length === 0) {
    console.error(red(`\nNenhuma suíte casa com --only "${ONLY}" (${todas.length} descoberta(s) em test/**/test-*.js).`));
    return 1;
  }

  header(ONLY
    ? `Suítes selecionadas por --only "${ONLY}": ${suites.length} de ${todas.length}`
    : `Suítes descobertas: ${suites.length} (test/**/test-*.js, via node)`);
  const width = Math.max(...suites.map((s) => s.length));
  const results = [];

  for (const rel of suites) {
    const r = runSuite(rel);
    r.verdict = r.status === 0 ? 'PASS' : (r.status === SKIP_EXIT_CODE ? 'SKIP' : 'FAIL');
    results.push(r);

    const note = r.timedOut ? red(` TIMEOUT após ${fmtMs(PER_SUITE_TIMEOUT_MS)}`) : '';
    console.log(`  ${TAG[r.verdict]()}  ${rel.padEnd(width)}  ${dim(fmtMs(r.durationMs))}${note}`);
    if (r.verdict === 'SKIP') console.log(dim(`        ↳ ${skipReason(r)}`));
    if (r.spawnError) console.log(red(`        ↳ erro ao iniciar o processo: ${r.spawnError.message}`));

    if (VERBOSE) dumpOutput(r);
    else if (r.verdict === 'FAIL') dumpOutput(r, { tail: 40 });

    if (BAIL && r.verdict === 'FAIL') break;
  }

  // ── Sumário ────────────────────────────────────────────────────────────────
  const passed = results.filter((r) => r.verdict === 'PASS');
  const failed = results.filter((r) => r.verdict === 'FAIL');
  const skipped = results.filter((r) => r.verdict === 'SKIP');

  header('SUMÁRIO');
  console.log(
    `  ${results.length} suíte(s): ` +
    `${green(passed.length + ' pass')}, ` +
    `${failed.length ? red(failed.length + ' fail') : '0 fail'}, ` +
    `${skipped.length ? yellow(skipped.length + ' skip') : '0 skip'}` +
    `  ${dim(fmtMs(Date.now() - startedAt))}`
  );

  if (skipped.length) {
    console.log('');
    console.log(yellow(`  SKIP (${skipped.length}) — pré-condição de ambiente ausente, não conta como falha:`));
    for (const r of skipped) console.log(yellow(`    • ${r.rel}`) + dim(`  — ${skipReason(r)}`));
  }

  console.log('');
  if (failed.length === 0) {
    console.log(green(bold('  OK — nenhuma suíte falhou.')));
    console.log('');
    return 0;
  }

  console.log(red(bold(`  FALHOU — ${failed.length} suíte(s):`)));
  for (const r of failed) console.log(red(`    • ${r.rel} (exit ${r.status}${r.timedOut ? ', timeout' : ''})`));
  console.log('');
  console.log(dim('  Reproduza uma suíte isolada:  node <arquivo>'));
  console.log(dim('  Saída completa:               node scripts/run-all-tests.js --verbose'));
  console.log('');
  return 1;
}

process.exit(main());
