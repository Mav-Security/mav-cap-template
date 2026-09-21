#!/usr/bin/env node
'use strict';

// Guard-do-guard de scripts/lint-regra-uma-sede.js — "uma regra tem UMA sede"
// (README de ADRs §6.1, regra 4).
//
// Um detector de duplicata tem dois modos de falha e os dois são silenciosos:
// deixar passar a cópia (vácuo) e acusar o que não é cópia (ruído — e ruído é
// como um lint morre: alguém o desliga). Por isso a suíte prova os DOIS lados,
// e os casos negativos são exatamente os falsos positivos que a calibração no
// corpus real encontrou na primeira rodada:
//   - adendo datado em `## Observações`, idêntico em 29 ADRs (253 acusações);
//   - rótulo de seção "Escopo — onde a decisão NÃO vale:" com corpos sem relação.
// Um lint que volte a acusar qualquer um deles regride aqui antes de chegar
// ao `npm run lint:docs`.
//
// Cada caso monta um corpus sintético em diretório temporário e roda o lint
// como subprocesso com `--root` — nada é gravado na árvore do repo. Contrato do
// runner (scripts/run-all-tests.js): exit 0 = PASS, 1 = FAIL. Não há
// pré-condição de ambiente (só Node), então nunca SKIP.

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert');

const ROOT = path.resolve(__dirname, '../..');
const LINT = path.join(ROOT, 'scripts', 'lint-regra-uma-sede.js');

let falhas = 0;
function caso(nome, fn) {
  try { fn(); console.log(`    ok  ${nome}`); }
  catch (e) { falhas++; console.log(`  FAIL  ${nome}: ${e.message}`); }
}

/** Corpus sintético: { 'caminho/relativo.md': conteúdo }. Devolve a raiz temporária. */
function corpus(arquivos) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'regra-uma-sede-'));
  for (const [rel, txt] of Object.entries(arquivos)) {
    const p = path.join(raiz, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, txt, 'utf8');
  }
  return raiz;
}

function rodar(raiz, extra = []) {
  const r = spawnSync(process.execPath, [LINT, '--root', raiz, ...extra], { encoding: 'utf8' });
  try { fs.rmSync(raiz, { recursive: true, force: true }); } catch { /* temp */ }
  return { status: r.status, out: (r.stdout || '') + (r.stderr || '') };
}

const REGRA = '**Nada sem consumidor entra ATIVO no artefato — entra COMENTADO.** Campo, função ou action sem consumidor nesta entrega nasce comentado, no lugar exato onde viverá, marcado PENDENTE-CONSUMIDOR.';
const doc = (titulo, ...itens) => `# ${titulo}\n\nResumo.\n\n## Regras\n\n${itens.map((i) => `- ${i}`).join('\n')}\n`;

console.log('\n── test-lint-regra-uma-sede ──');

// ── Positivos: TEM de acusar ────────────────────────────────────────────────

caso('POS-1: mesma regra em dois documentos, sem referência → FAIL nomeando os dois', () => {
  const r = rodar(corpus({ 'AGENTS.md': doc('Agentes', REGRA), 'docs/standards/cap.md': doc('Cap', REGRA) }));
  assert.strictEqual(r.status, 1, `esperava exit 1\n${r.out}`);
  assert.ok(/AGENTS\.md:\d+ ↔ docs\/standards\/cap\.md:\d+/.test(r.out), `saída não nomeia o par:\n${r.out}`);
  assert.ok(/regra 4/.test(r.out), 'saída tem de citar a regra 4 do §6.1');
});

caso('POS-2: quase-cópia com o LEAD alterado → FAIL pelo caminho Jaccard (não pelo lead)', () => {
  // O lead muda ("ATIVO" → "LIGADO"): a via "lead idêntico" não pode disparar,
  // e só a similaridade do item inteiro segura a acusação. Duas de ~18
  // palavras de conteúdo trocadas ⇒ Jaccard 16/20 = 0,80, acima do limiar.
  const quase = REGRA.replace('entra ATIVO', 'entra LIGADO').replace('exato', 'certo');
  const r = rodar(corpus({ 'AGENTS.md': doc('Agentes', REGRA), 'docs/process/GUIA.md': doc('Guia', quase) }));
  assert.strictEqual(r.status, 1, `esperava exit 1\n${r.out}`);
  assert.ok(/Jaccard 0\.\d+/.test(r.out), `esperava acusação por Jaccard:\n${r.out}`);
});

caso('POS-3: mesma regra com prefixo de lista diferente ("1." × "-") → FAIL', () => {
  // O segundo arquivo chama-se `x.md` DE PROPÓSITO: a isenção por menção ao
  // nome-base do outro documento já fez `includes('x')` casar com o "x" de
  // "exato" e isentar a cópia. Este caso é também a regressão desse bug.
  const r = rodar(corpus({
    'AGENTS.md': `# A\n\nResumo.\n\n1. ${REGRA}\n`,
    'docs/standards/x.md': `# X\n\nResumo.\n\n- ${REGRA}\n`,
  }));
  assert.strictEqual(r.status, 1, `esperava exit 1\n${r.out}`);
});

caso('POS-4: --report nunca falha, mesmo com duplicata', () => {
  const r = rodar(corpus({ 'AGENTS.md': doc('A', REGRA), 'docs/standards/x.md': doc('X', REGRA) }), ['--report']);
  assert.strictEqual(r.status, 0, `--report tem de sair 0\n${r.out}`);
  assert.ok(/DUP/.test(r.out), 'o relatório tem de marcar o par como DUP');
});

// ── Negativos: NÃO pode acusar ──────────────────────────────────────────────

caso('NEG-1: reenunciação COM link para a sede → OK (referenciar é o que a regra pede)', () => {
  const comLink = REGRA + ' Regra completa em [cap-backend §4](../standards/cap-backend.md).';
  const r = rodar(corpus({ 'docs/standards/cap-backend.md': doc('Cap', REGRA), 'docs/process/GUIA.md': doc('Guia', comLink) }));
  assert.strictEqual(r.status, 0, `link para a sede tinha de isentar\n${r.out}`);
});

caso('NEG-2: reenunciação com "(invariante 11 do AGENTS.md)" → OK', () => {
  const comInv = REGRA + ' (invariante 11 do `AGENTS.md`)';
  const r = rodar(corpus({ 'AGENTS.md': doc('A', REGRA), 'docs/standards/cap.md': doc('Cap', comInv) }));
  assert.strictEqual(r.status, 0, `menção ao invariante tinha de isentar\n${r.out}`);
});

caso('NEG-3: rótulos "Descrição:"/"Motivo da rejeição:" em duas ADRs → OK', () => {
  const adr = (n, a, b) => `# ADR-000${n}\n\nResumo.\n\n## Alternativas rejeitadas\n\n### X\n\n- **Descrição:** ${a}\n- **Motivo da rejeição:** ${b}\n`;
  const r = rodar(corpus({
    'docs/architecture/adr/ADR-0001-a.md': adr(1, 'usar fila paralela por domínio', 'duas mecânicas divergem'),
    'docs/architecture/adr/ADR-0002-b.md': adr(2, 'gravar credencial no produto', 'custódia que ninguém pediu'),
  }));
  assert.strictEqual(r.status, 0, `rótulo de campo não é regra\n${r.out}`);
});

caso('NEG-4 (calibração): "Escopo — onde a decisão NÃO vale:" com corpos sem relação → OK', () => {
  const adr = (n, corpo) => `# ADR-000${n}\n\nResumo.\n\n## Decisão\n\n**Escopo — onde a decisão NÃO vale:** ${corpo}\n`;
  const r = rodar(corpus({
    'docs/architecture/adr/ADR-0001-a.md': adr(1, 'sistemas não são cadastro de conexão; credencial continua na destination do assinante e o catálogo só sugere.'),
    'docs/architecture/adr/ADR-0002-b.md': adr(2, 'conector de log continua como está; a porta push recebe eventos já prontos e o heartbeat não gera transição.'),
  }));
  assert.strictEqual(r.status, 0, `rótulo repetido com corpos distintos não é cópia\n${r.out}`);
});

caso('NEG-5 (calibração): adendo datado idêntico em ## Observações de duas ADRs → OK', () => {
  const adendo = '- **2026-08-21** — Normalização editorial para a forma "ADR é princípio" (AGENTS.md 12c): estado de projeto e âncoras de código movidos para o PLAN.';
  const adr = (n) => `# ADR-000${n}\n\nResumo.\n\n## Decisão\n\nTexto ${n}.\n\n## Status\n\nAceita — 2026-08-0${n}.\n\n## Observações\n\n${adendo}\n`;
  const r = rodar(corpus({ 'docs/architecture/adr/ADR-0001-a.md': adr(1), 'docs/architecture/adr/ADR-0002-b.md': adr(2) }));
  assert.strictEqual(r.status, 0, `Observações é ciclo de vida, não norma\n${r.out}`);
});

caso('NEG-6: duas regras DIFERENTES com vocabulário em comum → OK (abaixo do limiar)', () => {
  const a = '**Toda action declara `@requires` explícito** mesmo quando herda do service — auditabilidade sem inferência, PLAN e PROMPT citam.';
  const b = '**Toda entidade tem um serviço dono** para CREATE/UPDATE/DELETE; outros serviços só projeção readonly — PLAN e PROMPT citam.';
  const r = rodar(corpus({ 'docs/standards/cap.md': doc('Cap', a), 'docs/process/GUIA.md': doc('Guia', b) }));
  assert.strictEqual(r.status, 0, `regras distintas não podem acusar\n${r.out}`);
});

caso('NEG-7: cópia em work/done, templates, CHANGELOG, INDEX e business → OK (fora do corpus)', () => {
  const r = rodar(corpus({
    'AGENTS.md': doc('A', REGRA),
    'docs/work/done/PLAN_X.md': doc('P', REGRA),
    'docs/work/PLAN_Y.md': doc('P', REGRA),
    'docs/process/templates/TEMPLATE_PLAN.md': doc('T', REGRA),
    'docs/process/CHANGELOG.md': doc('C', REGRA),
    'docs/INDEX.md': doc('I', REGRA),
    'docs/business/POSICIONAMENTO.md': doc('B', REGRA),
    'docs/architecture/adr/archived/ADR-0003-x.md': doc('Z', REGRA),
  }));
  assert.strictEqual(r.status, 0, `artefato, arquivo e esqueleto ficam fora\n${r.out}`);
});

caso('NEG-8: mesma regra duas vezes no MESMO arquivo → OK (não é este lint)', () => {
  const r = rodar(corpus({ 'AGENTS.md': doc('A', REGRA, REGRA) }));
  assert.strictEqual(r.status, 0, `repetição interna não é o defeito deste lint\n${r.out}`);
});

caso('NEG-9: raiz sem documento normativo → OK com aviso de corpus vazio', () => {
  const r = rodar(corpus({ 'README.md': '# Nada\n\nResumo.\n' }));
  assert.strictEqual(r.status, 0, r.out);
  assert.ok(/corpus vazio/.test(r.out), `esperava aviso de corpus vazio:\n${r.out}`);
});

caso('NEG-10 (limiar): ~1/6 das palavras reescritas fica ABAIXO de 0,75 → OK (paráfrase é revisão, não lint)', () => {
  // Três de ~18 palavras de conteúdo trocadas (lead + 2 no corpo) ⇒ Jaccard
  // 15/21 = 0,71. Pina a fronteira: mudar o limiar exige mudar ESTE teste de
  // propósito, nunca por acidente. O que este lint pega é cópia e quase-cópia;
  // regra reescrita é julgamento do `grep` de revisão (README de ADRs §6.1, r4).
  const reescrita = REGRA.replace('entra ATIVO', 'entra LIGADO').replace('nesta entrega', 'na mesma entrega').replace('exato', 'certo');
  const r = rodar(corpus({ 'AGENTS.md': doc('A', REGRA), 'docs/process/GUIA.md': doc('Guia', reescrita) }));
  assert.strictEqual(r.status, 0, `abaixo do limiar não pode acusar\n${r.out}`);
});

// ── Corpus real: o repositório tem de estar limpo ───────────────────────────

caso('REAL: o corpus deste repositório passa (nenhuma regra reenunciada sem sede)', () => {
  const r = spawnSync(process.execPath, [LINT], { cwd: ROOT, encoding: 'utf8' });
  const out = (r.stdout || '') + (r.stderr || '');
  assert.strictEqual(r.status, 0, `o corpus real acusou duplicata:\n${out}`);
  assert.ok(/OK — \d+ regra\(s\) em \d+ documento\(s\)/.test(out), `saída inesperada:\n${out}`);
});

if (falhas) {
  console.log(`  FALHA — ${falhas} caso(s) falharam.`);
  process.exit(1);
}
console.log('  OK — nenhum caso falhou.');
