#!/usr/bin/env node
'use strict';

// Guard-do-guard das duas opções do runner (scripts/run-all-tests.js) usadas pelas
// suítes de avaliação de IA — `--only` e `TEST_SUITE_TIMEOUT_MS`:
//
//   R1  --only <trecho> e --only=<trecho> rodam só as suítes cujo caminho contém o trecho
//   R2  --only que não casa nada é FALHA (nunca "0 suítes, nenhuma falhou")
//   R3  --only sem valor é FALHA
//   R4  TEST_SUITE_TIMEOUT_MS muda o orçamento por suíte: com 1 ms a suíte é morta e vira FAIL
//   R5  valor que não é inteiro decimal positivo cai no PADRÃO — provado pelo orçamento
//       efetivo que o runner imprime, não por "a suíte passou"
//
// O filtro de cada chamada nunca casa ESTE arquivo — não há recursão. A suíte usa como
// alvo test/lib/test-exemplo-unit.js, que o template traz; se ela for renomeada, R0 acusa.
// Comando:  node test/lib/test-runner-only.js
// Pré-condições de ambiente: nenhuma (só Node) — nunca SKIP.

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const RUNNER = path.join(ROOT, 'scripts', 'run-all-tests.js');
const ALVO = 'test/lib/test-exemplo-unit.js';

let passed = 0;
let failed = 0;
function assert(cond, label) {
  if (cond) { passed++; console.log(`  PASS: ${label}`); }
  else { failed++; console.log(`  FAIL: ${label}`); }
}
function runner(args, env) {
  const r = spawnSync(process.execPath, [RUNNER, ...args], {
    cwd: ROOT, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1', TEST_SUITE_TIMEOUT_MS: '', ...env },
  });
  return { status: r.status, out: (r.stdout || '') + (r.stderr || '') };
}

console.log('\n── test-runner-only ──');

assert(fs.existsSync(path.join(ROOT, ALVO)), `R0: a suíte-alvo ${ALVO} existe (se foi renomeada, atualize ALVO aqui)`);

for (const forma of [['--only', ALVO], [`--only=${ALVO}`]]) {
  const r = runner(forma);
  const rotulo = forma.length === 2 ? '--only <trecho>' : '--only=<trecho>';
  assert(r.status === 0, `R1: ${rotulo} com uma suíte que passa → exit 0`);
  assert(/Suítes selecionadas por --only "test\/lib\/test-exemplo-unit\.js": 1 de \d+/.test(r.out), `R1: ${rotulo} — o cabeçalho diz quantas foram selecionadas e de quantas`);
  assert(/1 suíte\(s\): 1 pass, 0 fail, 0 skip/.test(r.out), `R1: ${rotulo} — só a suíte selecionada rodou`);
}
{
  const r = runner(['--only', 'caminho/que/nao/existe']);
  assert(r.status === 1, 'R2: --only que não casa nenhuma suíte → exit 1');
  assert(/Nenhuma suíte casa com --only "caminho\/que\/nao\/existe"/.test(r.out), 'R2: a mensagem nomeia o filtro');
}
{
  for (const forma of [['--only'], ['--only='], ['--only', '--verbose']]) {
    const r = runner(forma);
    assert(r.status === 1 && /--only exige um trecho de caminho/.test(r.out), `R3: "${forma.join(' ')}" → exit 1 com instrução (nunca roda tudo, nunca toma outra flag por filtro)`);
  }
}
{
  const r = runner(['--only', ALVO], { TEST_SUITE_TIMEOUT_MS: '1' });
  assert(r.status === 1, 'R4: orçamento de 1 ms mata a suíte → exit 1');
  assert(/orçamento por suíte 1ms/.test(r.out) && /TIMEOUT após 1ms/.test(r.out), 'R4: o cabeçalho e o sumário dizem o orçamento da variável');
  const cinco = runner(['--only', ALVO], { TEST_SUITE_TIMEOUT_MS: '5000' });
  assert(cinco.status === 0 && /orçamento por suíte 5\.0s/.test(cinco.out), 'R4: valor válido é o orçamento efetivo (5000 → 5.0s)');
}
{
  // "A suíte passou" não distingue orçamento padrão de orçamento nenhum: a prova é o valor impresso.
  for (const invalido of ['abc', '0', '1.5', '-5', '0x10', ' ']) {
    const r = runner(['--only', ALVO], { TEST_SUITE_TIMEOUT_MS: invalido });
    assert(r.status === 0 && /orçamento por suíte 180\.0s/.test(r.out), `R5: TEST_SUITE_TIMEOUT_MS="${invalido}" cai no padrão de 180 s`);
  }
  const semVariavel = runner(['--only', ALVO]);
  assert(/orçamento por suíte 180\.0s/.test(semVariavel.out), 'R5: sem a variável, o orçamento é o padrão de 180 s');
}

console.log(`\nResultado: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
