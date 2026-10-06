#!/usr/bin/env node
'use strict';

// Guard-do-guard de scripts/check-ai-capacidades.js — "capacidade de IA nasce
// governada" (AGENTS.md invariante 9; docs/standards/ai-capabilities.md).
//
// A guarda lê texto de ficha, e uma guarda de texto tem dois modos de falha
// silenciosos: não acusar o que devia (coluna renomeada e a regra some; tabela
// que ela não enxerga) e acusar ficha correta (ruído — e ruído é como guarda
// morre: alguém a desliga). Por isso cada regra tem o lado que reprova e o
// controle que aprova:
//
//   C0  sem capacidade e sem camada de IA: passa e diz isso
//   C1  ficha Ativa completa, com a linha de avaliação impressa pelo harness REAL: passa
//   C2  cada regra da ficha, isolada, reprova com a etiqueta certa
//   C2b controles: markdown válido e texto legítimo que NÃO podem reprovar
//   C3  o rigor tem dois degraus: desenho (Desenho, Construção) e no ar (Sombra em diante)
//   C4  prompts sob trava: alterado, removido, fora da trava, mal nomeado, em subpasta;
//       --gen registra o novo e nunca regrava o publicado; trava ilegível não é regravada;
//       a baixa explícita (arquivo + linha da trava) passa
//   C5  camada de IA no código sem ficha reprova; nome de ficha fora do padrão reprova
//   C6  inventário gerado: defasado e ausente reprovam; --gen conserta
//   C7  o TEMPLATE da ficha e a guarda concordam: a guarda enxerga cada tabela e cada
//       campo do template pelo nome
//   C8  o repositório real passa
//
// Cada caso monta uma raiz sintética em diretório temporário e roda a guarda como
// subprocesso com `--root` — nada é gravado na árvore do repositório.
// Comando:  node test/lib/test-check-ai-capacidades.js
// Pré-condições de ambiente: nenhuma (só Node) — nunca SKIP.

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert');

const ROOT = path.resolve(__dirname, '..', '..');
const GUARDA = path.join(ROOT, 'scripts', 'check-ai-capacidades.js');
const TEMPLATE = path.join(ROOT, 'docs', 'process', 'templates', 'TEMPLATE_FICHA_IA.md');
const { executar } = require(path.join(ROOT, 'test', 'evals', 'support', 'eval-harness.js'));

let passed = 0;
let failed = 0;
let concluiu = false;
process.on('exit', (codigo) => {
  if (concluiu || codigo !== 0) return;
  console.log('FAIL: a suíte encerrou antes do fecho');
  console.log(`\nResultado: ${passed} passed, ${failed + 1} failed`);
  process.exitCode = 1;
});
async function caso(nome, fn) {
  try { await fn(); passed++; console.log(`  PASS: ${nome}`); }
  catch (e) { failed++; console.log(`  FAIL: ${nome} — ${e.message}`); }
}

const temporarios = [];
function raiz(arquivos) {
  const r = fs.mkdtempSync(path.join(os.tmpdir(), 'check-ai-'));
  temporarios.push(r);
  for (const [rel, txt] of Object.entries(arquivos || {})) gravar(r, rel, txt);
  return r;
}
function gravar(r, rel, txt) {
  const p = path.join(r, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, txt, 'utf8');
}
const ler = (r, rel) => fs.readFileSync(path.join(r, rel), 'utf8');
function guarda(r, extra = []) {
  const x = spawnSync(process.execPath, [GUARDA, '--root', r, ...extra], { encoding: 'utf8' });
  return { status: x.status, out: (x.stdout || '') + (x.stderr || '') };
}
/** Reprovação LIMPA: exit 1 pela guarda (nunca por exceção não tratada), com a etiqueta esperada. */
function reprova(r, etiqueta, trecho) {
  const x = guarda(r);
  assert.strictEqual(x.status, 1, `esperava exit 1 com [${etiqueta}]\n${x.out}`);
  assert.ok(!/\n\s+at .*\(.*:\d+:\d+\)/.test(x.out), `a guarda lançou exceção em vez de reprovar:\n${x.out}`);
  assert.ok(x.out.includes(`[${etiqueta}]`), `a saída não traz a etiqueta [${etiqueta}]:\n${x.out}`);
  if (trecho) assert.ok(trecho.test(x.out), `a saída não casa ${trecho}:\n${x.out}`);
  return x;
}
function aprova(r) {
  const x = guarda(r);
  assert.strictEqual(x.status, 0, `esperava exit 0\n${x.out}`);
  return x;
}

// ── Ficha de referência: completa e válida no estado Ativa ───────────────────

const AMEACAS = Array.from({ length: 12 }, (_, i) => `| T${i + 1} | Ameaça ${i + 1} | ${i === 6 ? 'não' : 'sim'} | ${i === 6 ? 'a capacidade não é exposta a agente externo' : 'mitigação com evidência no caso A-0' + ((i % 5) + 1)} |`).join('\n');
const LINHA_OP = '| `registro.explicar` | registro → explicação | R1 | A1 | n/a — só leitura | cache por hash do contexto | usuário do turno |';

function fichaAtiva(linhaAvaliacao) {
  return `# Ficha de capacidade de IA — Explicação de registro

Explica um registro ao usuário que já pode lê-lo.

**ID:** EXPLICA
**Estado:** Ativa
**Dono:** Dono do domínio
**Classe de risco:** R1
**Autonomia máxima:** A1
**Segundo plano:** não
**Canais:** tela do produto
**Snapshot vigente:** S2
**Suíte de avaliação:** \`test/evals/test-eval-explica.js\`
${linhaAvaliacao}
**PLAN de origem:** par arquivado em docs/work/done/

---

## 1. Propósito e limites

**Resultado que entrega:** explicação de um registro em linguagem simples
**Métrica de sucesso:** oito em dez explicações aprovadas na amostra humana
**Baseline sem IA:** o usuário lê o registro bruto
**Por que modelo:** texto livre varia demais para template
**O que não faz:** não altera o registro
**Fronteira de ação:** só lê o banco do produto

---

## 2. Operações

| Operação | O que faz | Classe | Autonomia | Reversão | Idempotência | Identidade e escopo |
|---|---|---|---|---|---|---|
${LINHA_OP}

---

## 3. Contexto e dados

### 3.1 O que chega ao modelo

Campos do catálogo, pseudonimizados por tenant.

### 3.2 O que a capacidade persiste

| Entidade | Conteúdo | Dado pessoal | Retenção | Isolamento |
|---|---|---|---|---|
| \`Geracoes\` | registro de geração | sim — anotada e provada em runtime | 180 dias, job de retenção | por tenant |

### 3.3 Provedor

**Onde a inferência roda:** serviço gerenciado, região única
**Guarda e uso dos dados pelo provedor:** sem retenção, conferido em contrato

---

## 4. Modelo

| Operação | Modelo | Versão | Parâmetros | Teto de saída | Filtro de conteúdo | Motivo da escolha |
|---|---|---|---|---|---|---|
| \`registro.explicar\` | modelo-x | 2026-01-15 | temperatura 0.2 | 500 | estrito | menor custo que atende a suíte |

**Revisão do modelo prevista para:** próxima revisão trimestral
**Fallback:** nenhum — a explicação não é caminho crítico

---

## 5. Prompts

| Prompt | Versão | Operação |
|---|---|---|
| \`explicar-registro\` | v2 | \`registro.explicar\` |

---

## 6. Avaliação

**Casos:** arquivo de casos da capacidade — 10 golden, 5 adversariais
**Limiar:** 90%

---

## 7. Modelo de ameaças

| # | Ameaça | Aplica | Resposta |
|---|---|---|---|
${AMEACAS}

---

## 8. Operação

**Desligamento:** variável de ambiente, sem deploy; provado na liberação
**Reversão:** snapshot novo com o conteúdo do anterior
**Orçamento:** teto mensal por tenant com alerta em 80%
**Painel:** consulta sobre o registro de geração
**Amostra humana:** mensal, pelo dono do domínio
**Revisão periódica:** trimestral

---

## 9. Conformidade

| Referência | Pergunta | Resposta |
|---|---|---|
| LGPD | Dados pessoais tratados | identificadores pseudonimizados; execução de contrato |
| Regulação europeia de IA | Alto risco? Transparência? | não; o conteúdo é marcado como gerado |

---

## 10. Histórico de snapshots

| Snapshot | Data | Prompts | Modelo | Operações e conhecimento | Avaliação que liberou | Motivo |
|---|---|---|---|---|---|---|
| S1 | 2026-01-10 | explicar-registro.v1 | modelo-x 2026-01-15 | contrato 1 | 14/15 | primeira liberação |
| S2 | 2026-02-01 | explicar-registro.v2 | modelo-x 2026-01-15 | contrato 1 | 15/15 | instrução de idioma junto do dado |
`;
}

const FICHA = 'docs/ai/FICHA_EXPLICA.md';
const SUITE = (classe, id) => `'use strict';\nrequire('./support/eval-harness').avaliar({\n  capacidade: '${id || 'EXPLICA'}',\n  classe: '${classe || 'R1'}',\n});\n`;
let LINHA_DO_HARNESS = null;

/** Raiz completa e válida; `mutar(texto)` altera a ficha ANTES do --gen (inventário fica em dia). */
function raizValida(mutar, extras) {
  const texto = fichaAtiva(LINHA_DO_HARNESS);
  const r = raiz({
    [FICHA]: mutar ? mutar(texto) : texto,
    'srv/lib/ai/registry.js': "'use strict';\nmodule.exports = { 'registro.explicar': { modelo: 'modelo-x' } };\n",
    'srv/ai/prompts/explicar-registro.v1.md': '# system\nExplique o registro.\n',
    'srv/ai/prompts/explicar-registro.v2.md': '# system\nExplique o registro.\n# user\nESCREVA EM: {locale}\n',
    'test/evals/test-eval-explica.js': SUITE(),
    'test/evals/test-eval-explica-modelo.js': SUITE(),
    ...(extras || {}),
  });
  const g = guarda(r, ['--gen']);
  assert.strictEqual(g.status, 0, `--gen falhou na montagem:\n${g.out}`);
  return r;
}
const troca = (de, para) => (t) => {
  assert.ok(t.includes(de), `âncora da mutação ausente na ficha de referência: ${de}`);
  return t.replace(de, para);
};
const compor = (...fs_) => (t) => fs_.reduce((acc, f) => f(acc), t);
const cabecalho = (classe, autonomia) => compor(troca('**Classe de risco:** R1', `**Classe de risco:** ${classe}`), troca('**Autonomia máxima:** A1', `**Autonomia máxima:** ${autonomia}`));
const SEGUNDO_PLANO = troca('**Segundo plano:** não', '**Segundo plano:** sim — 10 execuções por hora, validade de 30 dias, desligamento por variável');

(async () => {
  console.log('\n── test-check-ai-capacidades ──');

  // A linha de avaliação vem do harness real: prova que o que a suíte imprime é o que a guarda aceita.
  {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-ai-casos-'));
    temporarios.push(dir);
    const arq = path.join(dir, 'c.jsonl');
    fs.writeFileSync(arq, ['a', 'b', 'c'].map((id) => JSON.stringify({ id, origem: 'golden', entrada: id, graders: [{ nome: 'contem', args: { textos: ['ok'] } }] })).join('\n'), 'utf8');
    const r = await executar({ capacidade: 'EXPLICA', classe: 'R1', modo: 'modelo', snapshot: 'S2', limiar: 0.9, minimos: { golden: 0, adversarial: 0 }, excecaoDePiso: 'PLAN_BANCADA_DA_GUARDA — guard-do-guard', arquivoDeCasos: arq, alvo: async () => 'ok' });
    LINHA_DO_HARNESS = r.linhaFicha;
  }

  await caso('C0: sem capacidade e sem camada de IA, a guarda passa e diz isso', async () => {
    const semNada = aprova(raiz({}));
    assert.ok(/nenhuma capacidade de IA registrada/.test(semNada.out), semNada.out);
    const r = raiz({ 'docs/ai/README.md': '# Capacidades\n\nResumo.\n' });
    assert.strictEqual(guarda(r, ['--gen']).status, 0);
    assert.ok(/nenhuma capacidade de IA registrada/.test(ler(r, 'docs/ai/INVENTARIO.md')));
    aprova(r);
    // A trava sozinha, sem prompt nenhum, não é camada de IA.
    const soTrava = raiz({ 'docs/ai/README.md': '# x\n\ny\n', 'srv/ai/prompts/prompts.lock.json': '{ "versao": 1, "prompts": {} }\n' });
    guarda(soTrava, ['--gen']);
    aprova(soTrava);
  });

  await caso('C1: ficha Ativa completa, com a linha de avaliação do harness real, passa', async () => {
    assert.ok(LINHA_DO_HARNESS, 'o harness tinha de ter produzido a linha da ficha');
    const x = aprova(raizValida());
    assert.ok(/1 ficha\(s\) conferida\(s\), 2 prompt\(s\) sob trava/.test(x.out), x.out);
  });

  await caso('C2: cada regra da ficha, isolada, reprova com a etiqueta certa', async () => {
    const avaliacao = (de, para) => (t) => { const n = t.replace(de, para); assert.notStrictEqual(n, t, `âncora da mutação ausente: ${de}`); return n; };
    const regras = [
      // ── cabeçalho ──
      ['id', troca('**ID:** EXPLICA', '**ID:** OUTRA')],
      ['estado', troca('**Estado:** Ativa', '**Estado:** Pronta')],
      ['estado', troca('**Estado:** Ativa', '**Estado:** constructor')],
      ['dono', troca('**Dono:** Dono do domínio', '**Dono:** <pessoa ou papel>')],
      ['dono', troca('**Dono:** Dono do domínio', '**Dono:** —')],
      ['classe', troca('**Classe de risco:** R1', '**Classe de risco:** R9')],
      ['autonomia', troca('**Autonomia máxima:** A1', '**Autonomia máxima:** A0')],
      ['autonomia', troca('**Autonomia máxima:** A1', '**Autonomia máxima:** A7')],
      ['segundo-plano', troca('**Segundo plano:** não', '**Segundo plano:** talvez')],
      ['titulo', troca('# Ficha de capacidade de IA — Explicação de registro', '# Ficha qualquer')],
      ['resumo', troca('Explica um registro ao usuário que já pode lê-lo.\n', '')],
      ['cabecalho', troca('**Estado:** Ativa', '**Estado:** Ativa\n**Estado:** Desenho')],
      ['cabecalho', troca('**Canais:** tela do produto\n', '')],
      // ── operações e matriz ──
      ['matriz', troca('| R1 | A1 | n/a', '| R1 | A2 | n/a')],
      ['matriz', compor(cabecalho('R3', 'A1'), troca('| R1 | A1 | n/a', '| R3 | A1 | como se desfaz'))],
      ['matriz', compor(cabecalho('R3', 'A3'), SEGUNDO_PLANO, troca('| R1 | A1 | n/a', '| R3 | A3 | como se desfaz'))],
      ['matriz', compor(cabecalho('R2', 'A3'), troca('| R1 | A1 | n/a', '| R2 | A3 | n/a'))],
      ['segundo-plano', compor(cabecalho('R2', 'A3'), troca('**Segundo plano:** não', '**Segundo plano:** sim'), troca('| R1 | A1 | n/a', '| R2 | A3 | n/a'))],
      ['classe', troca('**Classe de risco:** R1', '**Classe de risco:** R2')],
      ['operacoes', troca(`${LINHA_OP}\n`, '')],
      ['operacoes', troca('| `registro.explicar` | registro → explicação', '| `<dominio.operacao>` | registro → explicação')],
      ['operacoes', troca(LINHA_OP, `${LINHA_OP}\n${LINHA_OP}`)],
      ['operacoes', troca('| Operação | O que faz | Classe | Autonomia |', '| Operação | O que faz | Categoria | Autonomia |')],
      ['operacao-classe', troca('| R1 | A1 | n/a', '| <R1> | A1 | n/a')],
      ['operacao-autonomia', troca('| R1 | A1 | n/a', '| R1 | A9 | n/a')],
      ['operacoes', troca('| cache por hash do contexto |', '| — |')],
      // Operação R3 com a reversão "n/a" — mesmo com explicação, R3 tem reversão documentada.
      ['operacoes', compor(cabecalho('R3', 'A2'), troca('| R1 | A1 | n/a — só leitura |', '| R3 | A2 | n/a — só leitura |'))],
      // ── tabelas que a guarda não pode deixar de ver ──
      ['tabela', troca(LINHA_OP, `${LINHA_OP}\n\n| Operação | O que faz | Classe | Autonomia |\n|---|---|---|---|\n| \`registro.apagar\` | apaga | R3 | A3 |`)],
      ['tabela', troca(LINHA_OP, `${LINHA_OP}\n\n| \`registro.apagar\` | apaga | R3 | A3 | — | — | — |`)],
      // Tabela inofensiva escondida em comentário ANTES da visível não vira "a tabela da seção": a visível é que vale.
      ['matriz', compor(troca('| Operação | O que faz | Classe | Autonomia | Reversão |', '<!--\n| Operação | Classe | Autonomia |\n|---|---|---|\n| `registro.inofensiva` | R1 | A1 |\n-->\n| Operação | O que faz | Classe | Autonomia | Reversão |'), troca('| R1 | A1 | n/a', '| R1 | A2 | n/a'))],
      // ── ameaças ──
      ['ameacas', troca('| T7 | Ameaça 7 | não | a capacidade não é exposta a agente externo |\n', '')],
      ['ameacas', troca('| T7 | Ameaça 7 | não | a capacidade não é exposta a agente externo |', '| T7 | Ameaça 7 | talvez | a capacidade não é exposta a agente externo |')],
      ['ameacas', troca('| T7 | Ameaça 7 | não | a capacidade não é exposta a agente externo |', '| T7 | Ameaça 7 | não | <motivo> |')],
      ['ameacas', troca('| T7 | Ameaça 7 | não | a capacidade não é exposta a agente externo |', '| T7 | Ameaça 7 | não | – |')],
      ['ameacas', troca('| T7 | Ameaça 7 | não | a capacidade não é exposta a agente externo |', '| T7 | Ameaça 7 | não | n/a |')],
      ['ameacas', troca('| T7 | Ameaça 7 | não | a capacidade não é exposta a agente externo |', '| T7 | Ameaça 7 | não | a capacidade não é exposta a agente externo |\n| T7 | Ameaça 7 | sim | outra resposta para a mesma ameaça |')],
      ['ameacas', troca('| # | Ameaça | Aplica | Resposta |', '| # | Ameaça | Vale | Resposta |')],
      // ── modelo ──
      ['modelo', troca('| `registro.explicar` | modelo-x | 2026-01-15 |', '| `registro.explicar` | <modelo> | 2026-01-15 |')],
      ['modelo-pinado', troca('| modelo-x | 2026-01-15 | temperatura 0.2 |', '| modelo-x | latest | temperatura 0.2 |')],
      ['modelo-pinado', compor(troca('| modelo-x | 2026-01-15 | temperatura 0.2 |', '| modelo-x | modelo-x-latest | temperatura 0.2 |'), troca('| S2 | 2026-02-01 | explicar-registro.v2 | modelo-x 2026-01-15 |', '| S2 | 2026-02-01 | explicar-registro.v2 | modelo-x modelo-x-latest |'))],
      ['modelo-pinado', troca('| modelo-x | 2026-01-15 | temperatura 0.2 |', '| modelo-x | 2026-01-15 | — |')],
      // ── suíte ──
      ['suite', troca('`test/evals/test-eval-explica.js`', '`test/evals/test-eval-outra.js`')],
      // ── prompts ──
      ['prompts', troca('| Prompt | Versão | Operação |', '| Prompt | Ver. | Operação |')],
      ['prompts', troca('| `explicar-registro` | v2 | `registro.explicar` |\n', '')],
      ['prompts', troca('| `explicar-registro` | v2 |', '| `explicar-registro` | v1, v2 |')],
      ['ficha-x-codigo', compor(troca('| `explicar-registro` | v2 |', '| `explicar-registro` | v9 |'), troca('| S2 | 2026-02-01 | explicar-registro.v2 |', '| S2 | 2026-02-01 | explicar-registro.v9 |'))],
      // ── snapshot ──
      ['snapshot', troca('**Snapshot vigente:** S2', '**Snapshot vigente:** S1')],
      ['snapshot', troca('**Snapshot vigente:** S2', '**Snapshot vigente:** nenhum')],
      ['snapshot', troca('| S1 | 2026-01-10', '| S3 | 2026-01-10')],
      ['snapshot', troca('| S2 | 2026-02-01 | explicar-registro.v2 |', '| S2 | 2026-02-01 | explicar-registro.v1 |')],
      ['snapshot', troca('| S2 | 2026-02-01 | explicar-registro.v2 |', '| S2 | 2026-02-01 | explicar-registro.v20 |')],
      ['snapshot', troca('| S2 | 2026-02-01 | explicar-registro.v2 | modelo-x 2026-01-15 |', '| S2 | 2026-02-01 | explicar-registro.v2 | modelo-x 2025-12-01 |')],
      // ── última avaliação ──
      ['avaliacao', avaliacao(/snapshot S2$/m, 'snapshot S1')],
      ['avaliacao', avaliacao('3/3 casos (100%) — limiar 90%', '2/3 casos (66.7%) — limiar 90%')],
      ['avaliacao', avaliacao(/^\*\*Última avaliação:\*\*.*$/m, '**Última avaliação:** ontem, tudo certo')],
      ['avaliacao', avaliacao('— modelo real —', '— bancada —')],
      ['avaliacao', avaliacao('3/3 casos (100%)', '1/3 casos (100%)')],
      ['avaliacao', avaliacao('3/3 casos (100%)', '4/3 casos (100%)')],
      ['avaliacao', avaliacao('3/3 casos (100%)', '0/0 casos (100%)')],
      ['avaliacao', avaliacao(/\*\*Última avaliação:\*\* \d{4}-\d{2}-\d{2}/, '**Última avaliação:** 2026-02-31')],
      ['avaliacao', troca('**Limiar:** 90%', '**Limiar:** 95%')],
      ['avaliacao', troca('**Limiar:** 90%', '**Limiar:** alto')],
      // ── dados, operação, conformidade ──
      ['dados', troca('| sim — anotada e provada em runtime |', '| sim |')],
      ['dados', troca('| 180 dias, job de retenção |', '| — |')],
      ['dados', troca('| `Geracoes` | registro de geração | sim — anotada e provada em runtime | 180 dias, job de retenção | por tenant |\n', '')],
      ['operacao', troca('**Desligamento:** variável de ambiente, sem deploy; provado na liberação\n', '')],
      ['operacao', troca('**Amostra humana:** mensal, pelo dono do domínio', '**Amostra humana:** <cadência>')],
      ['conformidade', troca('| não; o conteúdo é marcado como gerado |', '| <resposta> |')],
      ['conformidade', troca('| LGPD | Dados pessoais tratados | identificadores pseudonimizados; execução de contrato |\n', '')],
      ['conformidade', troca('| Regulação europeia de IA | Alto risco? Transparência? | não; o conteúdo é marcado como gerado |\n', '')],
      ['conformidade', troca('| Referência | Pergunta | Resposta |', '| Norma | Pergunta | Resposta |')],
      // ── marcadores de template ──
      ['placeholder', troca('**Painel:** consulta sobre o registro de geração', '**Painel:** <onde ler>')],
      ['placeholder', troca('**Painel:** consulta sobre o registro de geração', '**Painel:** (a preencher)')],
      ['placeholder', troca('| `Geracoes` | registro de geração |', '| `<Entidade>` | registro de geração |')],
      ['placeholder', troca('**Casos:** arquivo de casos da capacidade', '**Casos:** `test/evals/casos/<id>.jsonl`')],
      // Comentário HTML não esconde o que vem DEPOIS dele — de uma linha ou de várias.
      ['placeholder', troca('**Painel:** consulta sobre o registro de geração', '**Painel:** consulta <!-- nota de uma linha --> interna\n**Extra:** <pendente depois de comentário de uma linha>')],
      ['placeholder', troca('**Painel:** consulta sobre o registro de geração', '**Painel:** consulta interna\n<!-- comentário\nde duas linhas -->\n**Extra:** <pendente depois de comentário longo>')],
      // ── ficha × código ──
      ['ficha-x-codigo', (t) => t.split('`registro.explicar`').join('`registro.resumir`')],
    ];
    for (const [etiqueta, mutar] of regras) reprova(raizValida(mutar), etiqueta);
    assert.ok(regras.length >= 70, 'a bateria de regras encolheu');

    // Suíte: o que depende de ARQUIVO, não do texto da ficha.
    const semModelo = raizValida();
    fs.rmSync(path.join(semModelo, 'test/evals/test-eval-explica-modelo.js'));
    reprova(semModelo, 'suite', /test-eval-explica-modelo\.js/);
    const semDuble = raizValida();
    fs.rmSync(path.join(semDuble, 'test/evals/test-eval-explica.js'));
    reprova(semDuble, 'suite', /não existe: test\/evals\/test-eval-explica\.js/);
    reprova(raizValida(null, { 'test/evals/test-eval-explica.js': SUITE('R2') }), 'suite', /declara classe "R2" e a ficha é R1/);
    reprova(raizValida(null, { 'test/evals/test-eval-explica-modelo.js': SUITE('R1', 'OUTRA') }), 'suite', /declara capacidade "OUTRA"/);
    reprova(raizValida(null, { 'test/evals/test-eval-explica.js': "'use strict';\n" }), 'suite', /declara classe "ausente"/);
  });

  await caso('C2b: controles — markdown válido e texto legítimo que não podem reprovar', async () => {
    // R2 com A3 é admitido quando o cabeçalho declara o segundo plano.
    aprova(raizValida(compor(cabecalho('R2', 'A3'), SEGUNDO_PLANO, troca('| R1 | A1 | n/a', '| R2 | A3 | n/a')), { 'test/evals/test-eval-explica.js': SUITE('R2'), 'test/evals/test-eval-explica-modelo.js': SUITE('R2') }));
    // R3 com A2 e reversão documentada é admitido.
    aprova(raizValida(compor(cabecalho('R3', 'A2'), troca('| R1 | A1 | n/a — só leitura |', '| R3 | A2 | reativação em um passo pelo histórico de versões |')), { 'test/evals/test-eval-explica.js': SUITE('R3'), 'test/evals/test-eval-explica-modelo.js': SUITE('R3') }));
    const painel = (para) => troca('**Painel:** consulta sobre o registro de geração', para);
    // Comparação em prosa, tag HTML, destino de link e comentário não são marcador de template.
    aprova(raizValida(painel('**Painel:** consulta quando latência <2 s e erro >1%, ou a < b e c > d <!-- <nota interna> -->')));
    aprova(raizValida(painel('**Painel:** consulta interna<br>em duas linhas, ver [o guia](<docs/meu guia.md>) e <https://exemplo.invalid/painel>')));
    aprova(raizValida(painel('**Painel:** consulta interna\n<!-- instrução com <marcador>\nem duas linhas <outro> -->')));
    // Bloco de código também não é lido: nem marcador, nem linha de tabela dentro dele contam.
    aprova(raizValida(painel('**Painel:** consulta interna\n\n```text\nSELECT <coluna> FROM <tabela>\n| `registro.fantasma` | R3 | A3 |\n```')));
    // Tabela escondida em comentário não existe; a visível vale.
    aprova(raizValida(troca('| Operação | O que faz | Classe | Autonomia | Reversão |', '<!--\n| Operação | Classe | Autonomia |\n|---|---|---|\n| `registro.fantasma` | R3 | A3 |\n-->\n| Operação | O que faz | Classe | Autonomia | Reversão |')));
    // Markdown válido em outras formas: alinhamento, hífen único, pipe escapado, negrito no cabeçalho, snapshot em crase.
    aprova(raizValida(troca('| Operação | O que faz | Classe | Autonomia | Reversão | Idempotência | Identidade e escopo |\n|---|---|---|---|---|---|---|', '| **Operação** | O que faz | Classe | Autonomia | Reversão | Idempotência | Identidade e escopo |\n|:---|:-:|-|---:|---|---|---|')));
    aprova(raizValida(troca('| registro → explicação |', '| registro \\| contexto → explicação |')));
    aprova(raizValida(troca('| S2 | 2026-02-01 |', '| `S2` | 2026-02-01 |')));
    // "Não" com maiúscula, campo do cabeçalho com recuo, BOM e CRLF (arquivo salvo por editor do Windows).
    aprova(raizValida(troca('**Segundo plano:** não', '**Segundo plano:** Não')));
    aprova(raizValida(troca('**Dono:** Dono do domínio', '  **Dono:** Dono do domínio')));
    aprova(raizValida((t) => String.fromCharCode(0xfeff) + t.replace(/\n/g, '\r\n')));
  });

  await caso('C3: o rigor tem dois degraus — desenho (Desenho, Construção) e no ar (Sombra em diante)', async () => {
    const esvaziar = (t) => t
      .replace('**Snapshot vigente:** S2', '**Snapshot vigente:** nenhum')
      .replace(/^\*\*Última avaliação:\*\*.*$/m, '**Última avaliação:** nenhuma')
      .replace('`test/evals/test-eval-explica.js`', '`test/evals/test-eval-<id>.js`')
      .replace('| `explicar-registro` | v2 | `registro.explicar` |', '| `<id-do-prompt>` | v1 | `<dominio.operacao>` |')
      .replace('| modelo-x | 2026-01-15 | temperatura 0.2 |', '| modelo-x | <versão pinada> | <parâmetros> |')
      .replace('**Painel:** consulta sobre o registro de geração', '**Painel:** <onde ler>');
    const em = (estado) => (t) => esvaziar(t).replace('**Estado:** Ativa', `**Estado:** ${estado}`);
    const semSuites = (r) => { for (const s of ['test/evals/test-eval-explica.js', 'test/evals/test-eval-explica-modelo.js']) fs.rmSync(path.join(r, s)); return r; };

    // Desenho e Construção: o desenho completo basta — sem suíte, sem snapshot, com marcadores nas seções de operação.
    for (const estado of ['Desenho', 'Construção']) aprova(semSuites(raizValida(em(estado))));

    // Mas o desenho TEM de estar completo já em Desenho: classe, matriz, ameaças e modelo.
    reprova(raizValida((t) => em('Desenho')(t).replace('| R1 | A1 | n/a', '| R1 | A2 | n/a')), 'matriz');
    reprova(raizValida((t) => em('Desenho')(t).replace('| T7 | Ameaça 7 | não | a capacidade não é exposta a agente externo |', '| T7 | Ameaça 7 | <não> | <motivo> |')), 'ameacas');
    reprova(raizValida((t) => em('Construção')(t).replace('| `registro.explicar` | modelo-x |', '| `registro.explicar` | <modelo> |')), 'modelo');

    // No ar, a mesma ficha é cobrada em tudo.
    for (const estado of ['Sombra', 'Canário', 'Ativa', 'Desligada']) {
      const x = guarda(semSuites(raizValida(em(estado))));
      assert.strictEqual(x.status, 1, x.out);
      for (const e of ['[suite]', '[snapshot]', '[avaliacao]', '[placeholder]', '[modelo-pinado]', '[ficha-x-codigo]']) assert.ok(x.out.includes(e), `${estado} tinha de cobrar ${e}:\n${x.out}`);
    }
    const desenho = guarda(semSuites(raizValida(em('Desenho'))));
    for (const e of ['[suite]', '[snapshot]', '[avaliacao]', '[placeholder]', '[modelo-pinado]', '[prompts]']) assert.ok(!desenho.out.includes(e), `Desenho não cobra ${e}:\n${desenho.out}`);
  });

  await caso('C4: prompts sob trava — publicado não muda, não some sem baixa, e --gen nunca o regrava', async () => {
    const r = raizValida();
    const travaAntes = ler(r, 'srv/ai/prompts/prompts.lock.json');
    assert.deepStrictEqual(Object.keys(JSON.parse(travaAntes).prompts), ['explicar-registro.v1.md', 'explicar-registro.v2.md']);

    // Fim de linha não é mudança de prompt.
    gravar(r, 'srv/ai/prompts/explicar-registro.v1.md', ler(r, 'srv/ai/prompts/explicar-registro.v1.md').replace(/\n/g, '\r\n'));
    aprova(r);

    gravar(r, 'srv/ai/prompts/explicar-registro.v2.md', '# system\nExplique o registro, agora com mais detalhe.\n');
    reprova(r, 'prompt-imutavel', /explicar-registro\.v3\.md/);
    const gen = guarda(r, ['--gen']);
    assert.strictEqual(gen.status, 1, `--gen tinha de recusar prompt publicado alterado:\n${gen.out}`);
    assert.strictEqual(ler(r, 'srv/ai/prompts/prompts.lock.json'), travaAntes, '--gen não pode regravar hash existente');

    const novo = raizValida();
    gravar(novo, 'srv/ai/prompts/explicar-registro.v3.md', '# system\nVersão nova.\n');
    reprova(novo, 'trava', /fora da trava/);
    const genNovo = guarda(novo, ['--gen']);
    assert.strictEqual(genNovo.status, 0);
    assert.ok(!/ATENÇÃO/.test(genNovo.out), 'registrar prompt novo em trava existente não é regravação');
    assert.ok(/explicar-registro\.v3\.md/.test(ler(novo, 'srv/ai/prompts/prompts.lock.json')));
    aprova(novo);

    // Sumiço sem baixa reprova; a baixa explícita — o arquivo E a linha dele na trava — passa.
    const removido = raizValida();
    fs.rmSync(path.join(removido, 'srv/ai/prompts/explicar-registro.v1.md'));
    reprova(removido, 'prompt-imutavel', /sumiu/);
    const trava = JSON.parse(ler(removido, 'srv/ai/prompts/prompts.lock.json'));
    delete trava.prompts['explicar-registro.v1.md'];
    gravar(removido, 'srv/ai/prompts/prompts.lock.json', JSON.stringify(trava, null, 2) + '\n');
    aprova(removido);

    // O diretório de prompts só tem prompts e a trava: nome, extensão e subpasta fora do padrão ficam fora da trava.
    for (const intruso of ['Explicar_Registro.md', 'resumir.v1.txt', 'resumir.v1.MD', 'LEIAME.md', 'rascunhos/explicar-registro.v3.md']) {
      const r2 = raizValida();
      gravar(r2, `srv/ai/prompts/${intruso}`, 'texto');
      reprova(r2, 'prompt-nome');
      assert.strictEqual(guarda(r2, ['--gen']).status, 1, `--gen não roda com ${intruso} no diretório de prompts`);
    }

    // Trava que não se lê: reprova sem exceção, e --gen se recusa a regravar por cima.
    for (const conteudo of ['{ isto não é json', '{ "versao": 1 }', '{ "prompts": "x" }', '{ "prompts": [] }', 'null', '{ "prompts": { "explicar-registro.v1.md": "123" } }']) {
      const ilegivel = raizValida();
      gravar(ilegivel, 'srv/ai/prompts/prompts.lock.json', conteudo);
      reprova(ilegivel, 'trava', /ilegível/);
      assert.strictEqual(guarda(ilegivel, ['--gen']).status, 1, `--gen não regrava em cima de trava ilegível (${conteudo})`);
      assert.strictEqual(ler(ilegivel, 'srv/ai/prompts/prompts.lock.json'), conteudo);
    }

    // Trava apagada: a falha é UMA, "trava ausente", e não manda rodar --gen — a automação que responde
    // a "fora da trava" com gen:ai não pode ver essa mensagem, senão recria a trava por cima de um prompt alterado.
    const apagada = raizValida();
    fs.rmSync(path.join(apagada, 'srv/ai/prompts/prompts.lock.json'));
    gravar(apagada, 'srv/ai/prompts/explicar-registro.v2.md', '# system\nTexto alterado com a trava apagada.\n');
    const semTrava = reprova(apagada, 'trava', /trava ausente — 2 prompt\(s\)/);
    assert.ok(!/fora da trava/.test(semTrava.out), `trava ausente não é "prompt fora da trava":\n${semTrava.out}`);
    assert.strictEqual((semTrava.out.match(/\[trava\]/g) || []).length, 1, `uma falha só, na trava, não uma por prompt:\n${semTrava.out}`);
    assert.ok(/recupere-a do controle de versão/.test(semTrava.out), semTrava.out);
    // --gen ainda recria — e avisa, porque pode estar regravando hashes publicados.
    const recriou = guarda(apagada, ['--gen']);
    assert.strictEqual(recriou.status, 0);
    assert.ok(/ATENÇÃO — trava CRIADA DO ZERO/.test(recriou.out), recriou.out);
  });

  await caso('C5: camada de IA no código sem ficha reprova; nome de ficha fora do padrão reprova', async () => {
    const soCodigo = raiz({ 'docs/ai/README.md': '# x\n\ny\n', 'srv/lib/ai/porta.js': "'use strict';\n" });
    guarda(soCodigo, ['--gen']);
    reprova(soCodigo, 'camada-sem-ficha');
    const soPrompt = raiz({ 'docs/ai/README.md': '# x\n\ny\n', 'srv/ai/prompts/resumir.v1.md': 'texto' });
    guarda(soPrompt, ['--gen']);
    reprova(soPrompt, 'camada-sem-ficha');
    for (const nome of ['FICHA_explica2.md', 'FICHA-OUTRA.md', 'ficha_outra.md', 'FICHA_OUTRA.txt']) {
      const r = raizValida();
      gravar(r, `docs/ai/${nome}`, ler(r, FICHA));
      reprova(r, 'ficha-nome');
    }
    const diretorio = raizValida();
    fs.mkdirSync(path.join(diretorio, 'docs/ai/FICHA_PASTA.md'));
    reprova(diretorio, 'ficha-nome');
  });

  await caso('C6: inventário é gerado — defasado e ausente reprovam, --gen conserta', async () => {
    const r = raizValida();
    const inv = ler(r, 'docs/ai/INVENTARIO.md');
    assert.ok(/\| EXPLICA \| Explicação de registro \| Ativa \| R1 \| A1 \| Dono do domínio \| S2 \| \d{4}-\d{2}-\d{2} — 100% \| \[FICHA_EXPLICA\.md\]\(FICHA_EXPLICA\.md\) \|/.test(inv), inv);
    assert.ok(/GERADO por scripts\/check-ai-capacidades\.js --gen/.test(inv));

    gravar(r, FICHA, ler(r, FICHA).replace('**Dono:** Dono do domínio', '**Dono:** Outra pessoa'));
    reprova(r, 'inventario', /defasado/);
    assert.strictEqual(guarda(r, ['--gen']).status, 0);
    aprova(r);
    assert.ok(/Outra pessoa/.test(ler(r, 'docs/ai/INVENTARIO.md')));

    fs.rmSync(path.join(r, 'docs/ai/INVENTARIO.md'));
    reprova(r, 'inventario', /ausente/);
  });

  await caso('C7: o template da ficha e a guarda concordam', async () => {
    const bruto = fs.readFileSync(TEMPLATE, 'utf8').replace(/\r\n/g, '\n');
    const corpo = bruto.slice(bruto.indexOf('# Ficha de capacidade de IA — '));
    assert.ok(corpo.startsWith('# Ficha de capacidade de IA — <Nome da capacidade>'), 'o esqueleto da ficha mudou de título — a guarda lê por esse título');

    const comCabecalho = corpo
      .replace('<Nome da capacidade>', 'Resumo de recorte')
      .replace('<Resumo em 1 frase: o que a capacidade entrega e a quem.>', 'Resume um recorte para o analista.')
      .replace('<ID_EM_CAIXA_ALTA>', 'RESUMO')
      .replace('<pessoa ou papel que responde pela capacidade>', 'Dono do domínio')
      .replace('<R1 | R2 | R3 — a maior entre as operações da seção 2>', 'R1')
      .replace('<A0 | A1 | A2 | A3 — a maior entre as operações da seção 2>', 'A1')
      .replace('| `<dominio.operacao>` | <entrada → saída, em 1 frase> | <R1> | <A1> |', '| `recorte.resumir` | recorte → resumo | R1 | A1 |');
    const r = raiz({ 'docs/ai/FICHA_RESUMO.md': comCabecalho });
    guarda(r, ['--gen']);

    // Só com cabeçalho e operações, o que falta é exatamente o resto do DESENHO: as doze ameaças e o modelo.
    // Se uma coluna ou um campo do template for renomeado, a conta abaixo deixa de fechar.
    const x = guarda(r);
    assert.strictEqual(x.status, 1, x.out);
    assert.strictEqual((x.out.match(/\[ameacas\] T\d+: sem resposta/g) || []).length, 12, `as 12 ameaças do template tinham de ser vistas como não respondidas:\n${x.out}`);
    assert.strictEqual((x.out.match(/\[ameacas\] T\d+: coluna Aplica/g) || []).length, 12, x.out);
    assert.ok(!/ausente da tabela/.test(x.out), `nenhuma das T1..T12 pode faltar no template:\n${x.out}`);
    assert.ok(x.out.includes('[modelo]'), x.out);
    assert.strictEqual((x.out.match(/ — \[/g) || []).length, 25, `o template com cabeçalho e operações deve exatamente 12 + 12 ameaças e 1 modelo:\n${x.out}`);
    assert.ok(!x.out.includes('[cabecalho]'), `o template tem de trazer todos os campos de cabeçalho que a guarda exige:\n${x.out}`);

    // Desenho completo: ameaças respondidas e modelo escolhido.
    const desenhado = comCabecalho
      .replace(/^\| (T\d+) \| (.*?) \| <(sim|não)> \| <[^|]*> \|$/gm, '| $1 | $2 | $3 | resposta com evidência no caso A-01 |')
      .replace('| <modelo> | <versão pinada> |', '| modelo-x | <versão pinada> |');
    gravar(r, 'docs/ai/FICHA_RESUMO.md', desenhado);
    guarda(r, ['--gen']);
    aprova(r);

    // O template cru, só com o ID certo, é acusado — a skill não pode entregá-lo assim.
    const cru = raiz({ 'docs/ai/FICHA_RESUMO.md': corpo.replace('<ID_EM_CAIXA_ALTA>', 'RESUMO') });
    guarda(cru, ['--gen']);
    const xc = guarda(cru);
    assert.strictEqual(xc.status, 1, xc.out);
    for (const e of ['[titulo]', '[resumo]', '[dono]', '[classe]', '[autonomia]', '[operacoes]']) assert.ok(xc.out.includes(e), `template cru tinha de acusar ${e}:\n${xc.out}`);

    // No ar, a guarda lê as demais tabelas e campos do template pelo nome.
    gravar(r, 'docs/ai/FICHA_RESUMO.md', desenhado.replace('**Estado:** Desenho', '**Estado:** Sombra'));
    guarda(r, ['--gen']);
    const s = guarda(r);
    for (const e of ['[suite]', '[snapshot]', '[avaliacao]', '[dados]', '[operacao]', '[conformidade]', '[placeholder]', '[modelo-pinado]', '[ficha-x-codigo]', '[operacoes]']) assert.ok(s.out.includes(e), `Sombra sobre o template tinha de cobrar ${e}:\n${s.out}`);
    assert.ok(/prompt <id-do-prompt>\.v1\.md citado na ficha não existe/.test(s.out), `a guarda tem de ler a tabela de prompts do template:\n${s.out}`);
    for (const campo of ['Desligamento', 'Reversão', 'Orçamento', 'Amostra humana']) assert.ok(s.out.includes(`seção 8 sem "${campo}" preenchido`), `a guarda tem de achar o campo "${campo}" da seção 8 do template:\n${s.out}`);
    assert.ok(/seção 6 sem o Limiar em percentual|Última avaliação tem de ser a linha/.test(s.out), s.out);
    assert.ok(!/seção \d+(\.\d+)? sem a tabela/.test(s.out), `a guarda tem de achar todas as tabelas do template pelas colunas:\n${s.out}`);
    assert.ok(!/sem a linha de (LGPD|regulação de IA)/.test(s.out), `o template traz as linhas de conformidade que a guarda exige:\n${s.out}`);
  });

  await caso('C8: o repositório real passa', async () => {
    const x = spawnSync(process.execPath, [GUARDA], { encoding: 'utf8' });
    assert.strictEqual(x.status, 0, (x.stdout || '') + (x.stderr || ''));
  });

  for (const t of temporarios) { try { fs.rmSync(t, { recursive: true, force: true }); } catch (_e) { /* temp */ } }
  console.log(`\nResultado: ${passed} passed, ${failed} failed`);
  concluiu = true;
  process.exit(failed > 0 ? 1 : 0);
})().catch((err) => {
  console.log(`FAIL: erro inesperado: ${(err && err.stack) || err}`);
  console.log(`\nResultado: ${passed} passed, ${failed + 1} failed`);
  concluiu = true;
  process.exit(1);
});
