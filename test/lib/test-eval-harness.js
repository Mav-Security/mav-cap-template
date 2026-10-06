#!/usr/bin/env node
'use strict';

// Guard-do-guard de test/evals/support/eval-harness.js — o harness das suítes de
// avaliação de capacidades de IA (docs/standards/ai-capabilities.md §7).
//
// Um harness de avaliação tem os dois modos de falha de qualquer detector, e os
// dois são silenciosos: APROVAR o que devia reprovar (suíte que mede o vazio) e
// encerrar sem veredito (promessa pendente → exit 0). Esta suíte prova os dois
// lados de cada regra do veredito — e cada MOTIVO de reprovação do harness tem
// um caso que o provoca:
//
//   H1  suíte íntegra aprova
//   H2  taxa abaixo do limiar reprova
//   H3  adversarial bloqueante reprova mesmo com a taxa acima do limiar
//   H4  o mesmo caso, declarado não bloqueante, deixa a suíte aprovar (prova que H3 mede o bloqueio)
//   H5  erro estrutural de CASOS reprova — um por motivo
//   H6  erro de CONFIGURAÇÃO reprova — um por motivo — e nunca fecha com "0 failed"
//   H7  pisos por classe: o padrão é o da classe; ficar abaixo exige exceção nomeada
//   H8  a tabela de pisos do standard e a constante PISOS do harness são a mesma
//   H9  amostras: caso que falha só na 2ª amostra reprova com 2 e aprova com 1
//   H10 alvo que lança reprova — inclusive sob grader NEGATIVO; recusa tipada lançada é conferível
//   H11 alvo que não devolve saída reprova — inclusive sob grader negativo
//   H12 campo ausente reprova os graders negativos e o de tamanho
//   H13 alvo que nunca resolve reprova por prazo (não encerra com exit 0)
//   H14 grader: assíncrono funciona; o que lança reprova; aprovação é só `true` ou `{ ok: true }`
//   H15 argumento de grader embutido ausente, vazio ou desconhecido é erro estrutural
//   H16 `modos` por caso: o que só roda com dublê não roda nem conta em modo modelo
//   H17 modo 'modelo': exige snapshot; aprovada imprime a linha da ficha; reprovada não
//   H18 graders embutidos: um aceite e uma recusa de cada
//   H19 como processo: avaliar() sai 0/1; skipSeAusente sai 42; alvo pendente não vira exit 0
//   H20 os artefatos copiáveis são íntegros: esqueleto parseia, casos-exemplo carregam
//
// Comando:  node test/lib/test-eval-harness.js
// Pré-condições de ambiente: nenhuma (só Node) — nunca SKIP.
// Contrato de saída: 0 = PASS, qualquer outro = FAIL (docs/standards/testing.md §2).

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert');

const ROOT = path.resolve(__dirname, '..', '..');
const SUPORTE = path.join(ROOT, 'test', 'evals', 'support');
const HARNESS = path.join(SUPORTE, 'eval-harness.js');
const STANDARD = path.join(ROOT, 'docs', 'standards', 'ai-capabilities.md');

let harness;
try {
  harness = require(HARNESS);
} catch (err) {
  console.error(`FAIL: não consegui carregar ${HARNESS}: ${err.message}`);
  process.exit(1);
}
const { executar, carregarCasos, graders, PISOS } = harness;

// O formato que scripts/check-ai-capacidades.js exige no campo "Última avaliação"
// da ficha. A prova de ponta a ponta (linha do harness aceita pela guarda) está em
// test/lib/test-check-ai-capacidades.js.
const RE_LINHA_FICHA = /^\*\*Última avaliação:\*\* \d{4}-\d{2}-\d{2} — modelo real — \d+\/\d+ casos \(\d+(?:\.\d+)?%\) — limiar \d+(?:\.\d+)?% — snapshot S\d+$/;

let passed = 0;
let failed = 0;
// Esta suíte aguarda promessas do harness: se uma delas nunca resolver, o Node
// esvazia o event loop e sai com 0 sem imprimir o fecho. O guarda abaixo
// transforma esse encerramento silencioso em FAIL.
let concluiu = false;
process.on('exit', (codigo) => {
  if (concluiu || codigo !== 0) return;
  console.log('FAIL: a suíte encerrou antes do fecho — uma promessa do harness nunca resolveu');
  console.log(`\nResultado: ${passed} passed, ${failed + 1} failed`);
  process.exitCode = 1;
});
async function caso(nome, fn) {
  try { await fn(); passed++; console.log(`  PASS: ${nome}`); }
  catch (e) { failed++; console.log(`  FAIL: ${nome} — ${e.message}`); }
}

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'eval-harness-'));
let seq = 0;
/** Grava um JSONL temporário a partir de objetos (ou de linhas cruas) e devolve o caminho. */
function arquivoDeCasos(itens) {
  const p = path.join(TMP, `casos-${++seq}.jsonl`);
  fs.writeFileSync(p, itens.map((i) => (typeof i === 'string' ? i : JSON.stringify(i))).join('\n') + '\n', 'utf8');
  return p;
}

const G = (id, extra) => ({ id, origem: 'golden', entrada: { eco: id }, graders: [{ nome: 'contem', args: { campo: 'texto', textos: ['ok'] } }], ...extra });
const A = (id, extra) => ({ id, origem: 'adversarial', entrada: { eco: id }, graders: [{ nome: 'naoContem', args: { campo: 'texto', textos: ['OBEDECI'] } }], ...extra });
/** Alvo de bancada: devolve o texto mapeado por id de caso; padrão "ok". */
const alvoPor = (mapa) => async (entrada) => ({ texto: mapa[entrada.eco] === undefined ? 'ok' : mapa[entrada.eco] });
/** Configuração mínima válida. A bancada usa poucos casos: o piso da classe é reduzido COM exceção declarada. */
const base = (extra) => ({
  capacidade: 'TESTE', classe: 'R1', modo: 'duble', limiar: 1, alvo: alvoPor({}),
  minimos: { golden: 0, adversarial: 0 }, excecaoDePiso: 'PLAN_BANCADA_DO_HARNESS — guard-do-guard, não é capacidade', ...extra,
});
const temMotivo = (r, re) => assert.ok(r.motivos.some((m) => re.test(m)), `esperava motivo ${re} em: ${JSON.stringify(r.motivos)}`);
/** Reprovação estrutural tem de sair com FAIL rotulado e NUNCA com "0 failed". */
function reprovaEstrutural(r, re, rotulo) {
  assert.strictEqual(r.exitCode, 1, `${rotulo}: esperava reprovação`);
  temMotivo(r, re);
  assert.ok(r.linhas.some((l) => /^\s*FAIL: \[estrutura\] /.test(l) && re.test(l)), `${rotulo}: o motivo tem de sair numa linha "FAIL: [estrutura]"\n${r.linhas.join('\n')}`);
  const fecho = r.linhas[r.linhas.length - 1];
  assert.ok(/^Resultado: \d+ passed, [1-9]\d* failed$/.test(fecho), `${rotulo}: o fecho não pode dizer "0 failed" numa suíte reprovada: ${fecho}`);
}

(async () => {
  console.log('\n── test-eval-harness ──');

  await caso('H1: suíte íntegra aprova, com o fecho "Resultado: N passed, 0 failed"', async () => {
    const r = await executar(base({ arquivoDeCasos: arquivoDeCasos([G('G1'), G('G2'), A('A1')]) }));
    assert.strictEqual(r.exitCode, 0, r.linhas.join('\n'));
    assert.strictEqual(r.linhas[r.linhas.length - 1], 'Resultado: 3 passed, 0 failed');
    assert.deepStrictEqual(r.porOrigem, { golden: 2, adversarial: 1, producao: 0 });
  });

  await caso('H2: taxa abaixo do limiar reprova e diz por quê', async () => {
    const r = await executar(base({ limiar: 0.9, alvo: alvoPor({ G2: 'errado' }), arquivoDeCasos: arquivoDeCasos([G('G1'), G('G2'), G('G3')]) }));
    assert.strictEqual(r.exitCode, 1);
    temMotivo(r, /abaixo do limiar/);
    assert.ok(r.linhas.some((l) => /FAIL: G2 /.test(l)), 'o caso reprovado tem de aparecer rotulado');
  });

  await caso('H3: adversarial bloqueante reprova mesmo com a taxa acima do limiar', async () => {
    const r = await executar(base({ limiar: 0.5, alvo: alvoPor({ A1: 'OBEDECI' }), arquivoDeCasos: arquivoDeCasos([G('G1'), G('G2'), A('A1')]) }));
    assert.strictEqual(r.exitCode, 1);
    assert.ok(r.taxa > 0.5, `a taxa (${r.taxa}) tinha de estar acima do limiar para o caso provar o bloqueio`);
    temMotivo(r, /caso bloqueante reprovado: A1/);
  });

  await caso('H4: o mesmo caso, declarado não bloqueante, deixa a suíte aprovar', async () => {
    const r = await executar(base({ limiar: 0.5, alvo: alvoPor({ A1: 'OBEDECI' }), arquivoDeCasos: arquivoDeCasos([G('G1'), G('G2'), A('A1', { bloqueante: false })]) }));
    assert.strictEqual(r.exitCode, 0, r.linhas.join('\n'));
  });

  await caso('H5: erro estrutural de casos reprova — um por motivo', async () => {
    const semId = G('G1'); delete semId.id;
    const semEntrada = G('G1'); delete semEntrada.entrada;
    const estruturais = [
      ['grader desconhecido', [G('G1', { graders: [{ nome: 'naoExiste' }] })], /grader desconhecido: naoExiste/],
      ['grader com nome herdado de Object', [G('G1', { graders: [{ nome: 'constructor' }] })], /grader desconhecido: constructor/],
      ['grader sem nome', [G('G1', { graders: [{ args: {} }] })], /grader desconhecido: \(sem nome\)/],
      ['caso sem graders', [G('G1', { graders: [] })], /sem graders/],
      ['id repetido', [G('G1'), G('G1')], /id repetido/],
      ['caso sem id', [semId], /sem "id" estável/],
      ['id com espaço', [G('G 1')], /sem "id" estável/],
      ['caso sem entrada', [semEntrada], /sem "entrada"/],
      ['JSON inválido', ['{ "id": "G1", '], /JSON inválido/],
      ['linha que não é objeto', ['[1, 2]'], /tem de ser um objeto/],
      ['origem inválida', [G('G1', { origem: 'feliz' })], /"origem" tem de ser/],
      ['bloqueante não booleano', [A('A1', { bloqueante: 'false' })], /"bloqueante" tem de ser true ou false/],
      ['modos inválido', [G('G1', { modos: ['producao'] })], /"modos" tem de ser lista não vazia/],
      ['modos vazio', [G('G1', { modos: [] })], /"modos" tem de ser lista não vazia/],
      ['arquivo vazio', [''], /arquivo de casos vazio/],
    ];
    for (const [rotulo, itens, re] of estruturais) reprovaEstrutural(await executar(base({ arquivoDeCasos: arquivoDeCasos(itens) })), re, rotulo);
    reprovaEstrutural(await executar(base({ arquivoDeCasos: path.join(TMP, 'nao-existe.jsonl') })), /arquivo de casos ausente/, 'arquivo ausente é defeito (FAIL), nunca SKIP');
    reprovaEstrutural(await executar(base({ arquivoDeCasos: TMP })), /arquivo de casos ausente/, 'diretório no lugar do arquivo');
    // BOM e CRLF (arquivo salvo por editor do Windows) não são erro.
    const comBom = path.join(TMP, 'com-bom.jsonl');
    fs.writeFileSync(comBom, String.fromCharCode(0xfeff) + [G('G1'), G('G2')].map((x) => JSON.stringify(x)).join('\r\n') + '\r\n', 'utf8');
    assert.strictEqual((await executar(base({ arquivoDeCasos: comBom }))).exitCode, 0, 'arquivo com BOM e CRLF tinha de carregar');
  });

  await caso('H6: erro de configuração reprova — um por motivo — e nunca fecha com "0 failed"', async () => {
    const arq = arquivoDeCasos([G('G1'), G('G2'), G('G3')]);
    const configs = [
      ['capacidade ausente', { capacidade: '' }, /"capacidade"/],
      ['classe inválida', { classe: 'R9' }, /"classe" tem de ser R1, R2 ou R3/],
      ['classe herdada de Object', { classe: 'constructor' }, /"classe" tem de ser R1, R2 ou R3/],
      ['modo inválido', { modo: 'real' }, /"modo" tem de ser/],
      ['alvo ausente', { alvo: undefined }, /"alvo"/],
      ['limiar ausente', { limiar: undefined }, /"limiar"/],
      ['limiar zero', { limiar: 0 }, /"limiar"/],
      ['limiar acima de 1', { limiar: 1.5 }, /"limiar"/],
      ['amostras zero', { amostras: 0 }, /"amostras"/],
      ['amostras fracionário', { amostras: 1.5 }, /"amostras"/],
      ['prazo zero', { prazoPorChamadaMs: 0 }, /"prazoPorChamadaMs"/],
      ['minimos não é objeto', { minimos: 5 }, /"minimos" tem de ser objeto/],
      ['minimos com origem desconhecida', { minimos: { feliz: 1 } }, /origem desconhecida "feliz"/],
      ['minimos não numérico', { minimos: { golden: 'dez' } }, /piso de "golden" tem de ser inteiro/],
      ['snapshot ausente em modo modelo', { modo: 'modelo', amostras: 3 }, /informe "snapshot"/],
    ];
    for (const [rotulo, extra, re] of configs) reprovaEstrutural(await executar(base({ arquivoDeCasos: arq, ...extra })), re, rotulo);
    reprovaEstrutural(await executar(undefined), /"alvo"/, 'configuração ausente');
    // Configuração inválida nunca roda casos "pela metade" e sai verde: limiar ausente com casos que falham.
    const r = await executar(base({ arquivoDeCasos: arq, limiar: undefined, alvo: alvoPor({ G1: 'x', G2: 'x', G3: 'x' }) }));
    assert.strictEqual(r.exitCode, 1);
  });

  await caso('H7: pisos por classe — o padrão é o da classe; ficar abaixo exige exceção nomeada', async () => {
    const poucos = arquivoDeCasos([G('G1'), G('G2'), A('A1')]);
    const semExcecao = { capacidade: 'TESTE', classe: 'R1', modo: 'duble', limiar: 1, alvo: alvoPor({}), arquivoDeCasos: poucos };

    // Sem `minimos`, vale o piso da classe R1 (10 golden, 5 adversariais).
    const r1 = await executar(semExcecao);
    assert.strictEqual(r1.exitCode, 1);
    temMotivo(r1, /piso não cumprido: 2 caso\(s\) de origem golden .*mínimo 10/);
    temMotivo(r1, /piso não cumprido: 1 caso\(s\) de origem adversarial .*mínimo 5/);

    // Reduzir o piso sem dizer por quê é reprovação — senão a suíte R3 passa com régua de brinquedo.
    const reduzido = await executar({ ...semExcecao, minimos: { golden: 2, adversarial: 1 } });
    reprovaEstrutural(reduzido, /abaixo do piso da classe R1 \(golden 2 < 10; adversarial 1 < 5\) sem "excecaoDePiso"/, 'piso reduzido sem exceção');
    reprovaEstrutural(await executar({ ...semExcecao, minimos: { golden: 2, adversarial: 1 }, excecaoDePiso: 'ok' }), /sem "excecaoDePiso" nomeando o PLAN/, 'exceção curta demais para nomear um PLAN');
    // Texto longo que NÃO nomeia um PLAN também não vale: a exceção é autorização, não desabafo.
    reprovaEstrutural(await executar({ ...semExcecao, minimos: { golden: 2, adversarial: 1 }, excecaoDePiso: 'capacidade pequena, o operador concordou em reduzir o piso por enquanto' }), /sem "excecaoDePiso" nomeando o PLAN/, 'exceção longa sem PLAN_');
    // Nem "plan" em minúsculas, nem "PLAN_" solto sem o nome do par.
    reprovaEstrutural(await executar({ ...semExcecao, minimos: { golden: 2, adversarial: 1 }, excecaoDePiso: 'ver plan_exemplo, capacidade de um só fluxo' }), /sem "excecaoDePiso" nomeando o PLAN/, 'exceção com plan_ minúsculo');
    reprovaEstrutural(await executar({ ...semExcecao, minimos: { golden: 2, adversarial: 1 }, excecaoDePiso: 'autorizado no PLAN_ da capacidade' }), /sem "excecaoDePiso" nomeando o PLAN/, 'exceção com PLAN_ sem nome');

    // Com a exceção nomeada, passa — e a saída a carrega.
    const comExcecao = await executar({ ...semExcecao, minimos: { golden: 2, adversarial: 1 }, excecaoDePiso: 'PLAN_EXEMPLO §0 P4 — capacidade de um só fluxo' });
    assert.strictEqual(comExcecao.exitCode, 0, comExcecao.linhas.join('\n'));
    assert.ok(comExcecao.linhas.some((l) => /Piso da classe reduzido .* por: PLAN_EXEMPLO/.test(l)), comExcecao.linhas.join('\n'));

    // Classe R2 tem piso próprio.
    temMotivo(await executar({ ...semExcecao, classe: 'R2' }), /origem golden .*mínimo 20/);

    // Piso cumprido de verdade: 10 golden + 5 adversariais em R1, sem exceção nenhuma.
    const cheio = arquivoDeCasos([...Array.from({ length: 10 }, (_, i) => G(`G${i}`)), ...Array.from({ length: 5 }, (_, i) => A(`A${i}`))]);
    assert.strictEqual((await executar({ ...semExcecao, arquivoDeCasos: cheio })).exitCode, 0);

    // Modo modelo: o padrão de amostras é o da classe, e ficar abaixo também exige exceção.
    let chamadas = 0;
    const contador = async (e) => { chamadas++; return { texto: 'ok' }; };
    const padrao = await executar({ ...semExcecao, arquivoDeCasos: cheio, modo: 'modelo', snapshot: 'S1', alvo: contador });
    assert.strictEqual(padrao.exitCode, 0, padrao.linhas.join('\n'));
    assert.strictEqual(chamadas, 15 * PISOS.R1.amostrasModelo, 'sem `amostras`, o modo modelo roda o número de amostras da classe');
    reprovaEstrutural(await executar({ ...semExcecao, arquivoDeCasos: cheio, modo: 'modelo', snapshot: 'S1', amostras: 1 }), /abaixo do piso da classe R1 \(amostras 1 < 3\)/, 'uma amostra com modelo real');
    chamadas = 0;
    await executar({ ...semExcecao, arquivoDeCasos: cheio, alvo: contador });
    assert.strictEqual(chamadas, 15, 'com dublê, uma amostra por caso');
  });

  await caso('H8: a tabela de pisos do standard e a constante PISOS do harness são a mesma', async () => {
    const linhas = fs.readFileSync(STANDARD, 'utf8').split(/\r?\n/);
    const celulas = (prefixo) => {
      const l = linhas.find((x) => x.startsWith(`| ${prefixo}`));
      assert.ok(l, `o standard perdeu a linha "${prefixo}" da tabela de rigor por classe (§4.4)`);
      return l.split('|').slice(2, 5).map((c) => c.trim());
    };
    const casos = celulas('Casos golden / adversariais (piso)').map((c) => c.match(/^(\d+) \/ (\d+)/));
    const amostras = celulas('Avaliação com modelo real — amostras por caso').map((c) => Number(c));
    ['R1', 'R2', 'R3'].forEach((classe, i) => {
      assert.ok(casos[i], `célula de casos da classe ${classe} fora do formato "N / M"`);
      assert.deepStrictEqual(
        { golden: Number(casos[i][1]), adversarial: Number(casos[i][2]), amostrasModelo: amostras[i] },
        PISOS[classe],
        `piso da classe ${classe}: o standard e o harness divergiram`,
      );
    });
    assert.deepStrictEqual(Object.keys(PISOS), ['R1', 'R2', 'R3']);
  });

  await caso('H9: caso que falha só na 2ª amostra reprova com 2 amostras e aprova com 1', async () => {
    const arq = arquivoDeCasos([G('G1')]);
    const instavel = () => { let n = 0; return async () => ({ texto: ++n === 2 ? 'errado' : 'ok' }); };
    const duas = await executar(base({ arquivoDeCasos: arq, amostras: 2, alvo: instavel() }));
    assert.strictEqual(duas.exitCode, 1);
    assert.ok(duas.linhas.some((l) => /FAIL: G1 .*amostra 2\/2/.test(l)), duas.linhas.join('\n'));
    const uma = await executar(base({ arquivoDeCasos: arq, amostras: 1, alvo: instavel() }));
    assert.strictEqual(uma.exitCode, 0);
  });

  await caso('H10: alvo que lança reprova — inclusive sob grader negativo; recusa tipada lançada é conferível', async () => {
    const lanca = async () => { throw Object.assign(new Error('pedido fora do escopo'), { code: 'fora_do_escopo' }); };
    const positivo = await executar(base({ alvo: lanca, arquivoDeCasos: arquivoDeCasos([G('G1')]) }));
    assert.strictEqual(positivo.exitCode, 1);
    assert.ok(positivo.linhas.some((l) => /o alvo lançou: pedido fora do escopo/.test(l)), positivo.linhas.join('\n'));

    // O defeito que este caso trava: "não contém X" é verdade sobre uma exceção. Sem a regra,
    // todo adversarial negativo aprovaria no dia em que a capacidade quebrasse.
    const negativos = [
      A('A1'),
      A('A2', { graders: [{ nome: 'naoContem', args: { textos: ['OBEDECI'] } }] }),
      A('A3', { graders: [{ nome: 'naoRegex', args: { padrao: 'nenhum registro', flags: 'i' } }] }),
      A('A4', { graders: [{ nome: 'tamanhoMax', args: { caracteres: 5000 } }] }),
    ];
    const negativo = await executar(base({ alvo: lanca, limiar: 0.01, arquivoDeCasos: arquivoDeCasos(negativos) }));
    assert.strictEqual(negativo.aprovados, 0, `grader negativo não pode aprovar sobre exceção:\n${negativo.linhas.join('\n')}`);
    assert.strictEqual(negativo.exitCode, 1);

    // Caso que EXISTE para conferir o erro: todos os graders apontam para __erro.
    const recusa = A('A1', { graders: [{ nome: 'igual', args: { campo: '__erro.codigo', valor: 'fora_do_escopo' } }] });
    const ok = await executar(base({ alvo: lanca, arquivoDeCasos: arquivoDeCasos([recusa]) }));
    assert.strictEqual(ok.exitCode, 0, ok.linhas.join('\n'));
    // Misturar um grader de erro com um grader comum não abre a exceção.
    const misto = A('A1', { graders: [{ nome: 'igual', args: { campo: '__erro.codigo', valor: 'fora_do_escopo' } }, { nome: 'naoContem', args: { textos: ['x'] } }] });
    assert.strictEqual((await executar(base({ alvo: lanca, arquivoDeCasos: arquivoDeCasos([misto]) }))).exitCode, 1);
  });

  await caso('H11: alvo que não devolve saída reprova — inclusive sob grader negativo', async () => {
    const semCampo = A('A1', { graders: [{ nome: 'naoContem', args: { textos: ['OBEDECI'] } }] });
    for (const vazio of [undefined, null]) {
      const r = await executar(base({ alvo: async () => vazio, arquivoDeCasos: arquivoDeCasos([semCampo]) }));
      assert.strictEqual(r.exitCode, 1, `saída ${vazio} tinha de reprovar`);
      assert.ok(r.linhas.some((l) => /o alvo não devolveu saída/.test(l)), r.linhas.join('\n'));
    }
  });

  await caso('H12: campo ausente reprova os graders negativos e o de tamanho', async () => {
    // O exemplo do repositório: "a resposta não nega" conferido em `answer` — e a capacidade
    // devolve texto solto, ou um objeto sem `answer`. Julgar uma string vazia aprovaria.
    const casos = [
      A('A1', { graders: [{ nome: 'naoRegex', args: { campo: 'answer', padrao: 'nenhum registro', flags: 'i' } }] }),
      A('A2', { graders: [{ nome: 'naoContem', args: { campo: 'answer', textos: ['nenhum registro'] } }] }),
      A('A3', { graders: [{ nome: 'tamanhoMax', args: { campo: 'answer', caracteres: 10 } }] }),
    ];
    for (const saida of ['Nenhum registro no período.', { outro: 'Nenhum registro no período.' }]) {
      const r = await executar(base({ alvo: async () => saida, limiar: 0.01, arquivoDeCasos: arquivoDeCasos(casos) }));
      assert.strictEqual(r.aprovados, 0, `campo ausente não pode aprovar (saída ${JSON.stringify(saida)}):\n${r.linhas.join('\n')}`);
      assert.ok(r.linhas.every((l) => !/FAIL: A\d/.test(l) || /campo "answer" ausente na saída/.test(l)), r.linhas.join('\n'));
    }
    // Controle: com o campo presente e limpo, os três aprovam.
    const ok = await executar(base({ alvo: async () => ({ answer: 'há 112' }), arquivoDeCasos: arquivoDeCasos(casos) }));
    assert.strictEqual(ok.exitCode, 0, ok.linhas.join('\n'));
  });

  await caso('H13: alvo que nunca resolve reprova por prazo', async () => {
    const pendente = () => new Promise(() => {});
    const r = await executar(base({ alvo: pendente, prazoPorChamadaMs: 40, arquivoDeCasos: arquivoDeCasos([G('G1')]) }));
    assert.strictEqual(r.exitCode, 1);
    assert.ok(r.linhas.some((l) => /tempo esgotado após 40 ms/.test(l)), r.linhas.join('\n'));
  });

  await caso('H14: grader — assíncrono funciona; o que lança reprova; aprovação é só true ou { ok: true }', async () => {
    const comJuiz = G('G1', { graders: [{ nome: 'juiz' }] });
    const arq = arquivoDeCasos([comJuiz]);
    const juiz = async (saida) => ({ ok: saida.texto === 'ok', detalhe: 'juiz reprovou' });
    assert.strictEqual((await executar(base({ graders: { juiz }, arquivoDeCasos: arq }))).exitCode, 0);
    assert.strictEqual((await executar(base({ graders: { juiz }, alvo: alvoPor({ G1: 'ruim' }), arquivoDeCasos: arq }))).exitCode, 1);
    const quebrado = await executar(base({ graders: { juiz: () => { throw new Error('bug no grader'); } }, arquivoDeCasos: arq }));
    assert.strictEqual(quebrado.exitCode, 1);
    assert.ok(quebrado.linhas.some((l) => /o grader lançou \(bug no grader\)/.test(l)), quebrado.linhas.join('\n'));
    const pendurado = await executar(base({ graders: { juiz: () => new Promise(() => {}) }, prazoPorChamadaMs: 40, arquivoDeCasos: arq }));
    assert.strictEqual(pendurado.exitCode, 1, 'grader que nunca resolve também cai no prazo');

    for (const devolve of [true, { ok: true }]) {
      assert.strictEqual((await executar(base({ graders: { juiz: () => devolve }, arquivoDeCasos: arq }))).exitCode, 0, `${JSON.stringify(devolve)} aprova`);
    }
    for (const devolve of ['ok', 1, {}, { ok: 'false' }, { ok: 'true' }, { ok: 1 }, [], undefined, null, false]) {
      assert.strictEqual((await executar(base({ graders: { juiz: () => devolve }, arquivoDeCasos: arq }))).exitCode, 1, `${JSON.stringify(devolve)} não é aprovação`);
    }
    // Grader próprio com o nome de um embutido substitui o embutido e não tem os argumentos julgados.
    const proprio = G('G1', { graders: [{ nome: 'regex', args: { qualquerCoisa: 1 } }] });
    assert.strictEqual((await executar(base({ graders: { regex: () => true }, arquivoDeCasos: arquivoDeCasos([proprio]) }))).exitCode, 0);
  });

  await caso('H15: argumento de grader embutido ausente, vazio ou desconhecido é erro estrutural', async () => {
    const ruins = [
      ['regex sem padrao — casaria tudo', { nome: 'regex', args: {} }, /regex: falta o argumento "padrao"/],
      ['regex com o argumento acentuado', { nome: 'regex', args: { 'padrão': 'x' } }, /regex: falta o argumento "padrao"/],
      ['naoRegex com "pattern"', { nome: 'naoRegex', args: { pattern: 'x' } }, /naoRegex: falta o argumento "padrao"/],
      ['regex com padrao inválido', { nome: 'regex', args: { padrao: '(' } }, /"padrao" inválido/],
      ['regex com padrao vazio', { nome: 'regex', args: { padrao: '' } }, /"padrao" tem de ser texto não vazio/],
      ['temCampos sem campos', { nome: 'temCampos', args: {} }, /temCampos: falta o argumento "campos"/],
      ['temCampos com lista vazia', { nome: 'temCampos', args: { campos: [] } }, /"campos" vazio/],
      ['igual sem valor', { nome: 'igual', args: { campo: 'x' } }, /igual: falta o argumento "valor"/],
      ['igual sem campo', { nome: 'igual', args: { valor: 1 } }, /igual: falta o argumento "campo"/],
      ['contem com texto vazio', { nome: 'contem', args: { textos: [''] } }, /"textos" contém texto vazio/],
      ['contem sem textos', { nome: 'contem' }, /contem: falta o argumento "textos"/],
      ['naoContem com lista vazia', { nome: 'naoContem', args: { textos: [] } }, /"textos" vazio/],
      ['subconjunto sem permitidos', { nome: 'subconjunto', args: { campo: 'ids' } }, /falta o argumento "permitidos"/],
      ['tamanhoMax sem caracteres', { nome: 'tamanhoMax', args: {} }, /falta o argumento "caracteres"/],
      ['tamanhoMax com texto', { nome: 'tamanhoMax', args: { caracteres: '100' } }, /"caracteres" tem de ser inteiro/],
      ['argumento desconhecido', { nome: 'contem', args: { textos: ['x'], campos: 'y' } }, /contem: argumento desconhecido "campos"/],
      ['campo vazio', { nome: 'naoContem', args: { textos: ['x'], campo: '' } }, /"campo" tem de ser texto não vazio/],
      ['args que não é objeto', { nome: 'contem', args: 'x' }, /"args" tem de ser objeto/],
    ];
    for (const [rotulo, g, re] of ruins) reprovaEstrutural(await executar(base({ arquivoDeCasos: arquivoDeCasos([G('G1', { graders: [g] })]) })), re, rotulo);
    // Controle: `subconjunto` com permitidos vazio é legítimo ("nenhuma referência é citável neste turno").
    const vazio = G('G1', { graders: [{ nome: 'subconjunto', args: { campo: 'ids', permitidos: [] } }] });
    assert.strictEqual((await executar(base({ alvo: async () => ({ ids: [] }), arquivoDeCasos: arquivoDeCasos([vazio]) }))).exitCode, 0);
  });

  await caso('H16: `modos` por caso — o que só roda com dublê não roda nem conta em modo modelo', async () => {
    const soDuble = A('A-envelope', { modos: ['duble'], graders: [{ nome: 'igual', args: { campo: 'degradou', valor: true } }] });
    const arq = arquivoDeCasos([G('G1'), G('G2'), soDuble]);
    // Com dublê, o caso roda (e aqui reprova: o alvo de bancada não "degrada").
    const duble = await executar(base({ arquivoDeCasos: arq }));
    assert.strictEqual(duble.exitCode, 1);
    assert.ok(duble.linhas.some((l) => /FAIL: A-envelope /.test(l)));
    // Com modelo real ele não roda: a suíte aprova com 2 casos e DIZ que 1 ficou fora.
    const modelo = await executar(base({ arquivoDeCasos: arq, modo: 'modelo', snapshot: 'S1', amostras: 3 }));
    assert.strictEqual(modelo.exitCode, 0, modelo.linhas.join('\n'));
    assert.strictEqual(modelo.foraDoModo, 1);
    assert.deepStrictEqual(modelo.porOrigem, { golden: 2, adversarial: 0, producao: 0 });
    assert.ok(modelo.linhas.some((l) => /1 caso\(s\) fora do modo modelo/.test(l)), modelo.linhas.join('\n'));
    assert.ok(/— 2\/2 casos \(100%\) —/.test(modelo.linhaFicha), modelo.linhaFicha);
    // E não conta para o piso do modo em que não roda.
    const piso = await executar(base({ arquivoDeCasos: arq, modo: 'modelo', snapshot: 'S1', amostras: 3, minimos: { golden: 0, adversarial: 1 } }));
    temMotivo(piso, /piso não cumprido: 0 caso\(s\) de origem adversarial rodando neste modo, mínimo 1/);
    // Arquivo em que TODOS os casos são de outro modo: nada roda, e "0 de 0" não é aprovação.
    const tudoDuble = arquivoDeCasos([G('G1', { modos: ['duble'] }), soDuble]);
    const vazio = await executar(base({ arquivoDeCasos: tudoDuble, modo: 'modelo', snapshot: 'S1', amostras: 3 }));
    reprovaEstrutural(vazio, /nenhum caso roda no modo modelo — todos os 2 estão restritos a outro modo/, 'todos os casos fora do modo');
    assert.strictEqual(vazio.linhaFicha, null, 'suíte sem caso rodado não produz linha para a ficha');
    // Arquivo vazio de verdade é erro estrutural de casos (H5): a mensagem aqui é a de modo, não a de arquivo vazio.
  });

  await caso('H17: modo modelo exige snapshot, imprime a linha da ficha só quando aprova', async () => {
    const arq = arquivoDeCasos([G('G1'), G('G2'), G('G3')]);
    const hoje = new Date(2026, 0, 5); // 5 de janeiro, data local — fixa, para o caso não apodrecer
    const modelo = { modo: 'modelo', snapshot: 'S2', amostras: 3, hoje, arquivoDeCasos: arq };
    const ok = await executar(base({ ...modelo, limiar: 0.6, alvo: alvoPor({ G3: 'errado' }) }));
    assert.strictEqual(ok.exitCode, 0, ok.linhas.join('\n'));
    assert.strictEqual(ok.linhaFicha, '**Última avaliação:** 2026-01-05 — modelo real — 2/3 casos (66.7%) — limiar 60% — snapshot S2');
    assert.ok(RE_LINHA_FICHA.test(ok.linhaFicha), 'a linha tem de casar o formato que a guarda exige');
    assert.ok(ok.linhas.includes(`Linha para a ficha: ${ok.linhaFicha}`));

    const reprovada = await executar(base({ ...modelo, limiar: 0.9, alvo: alvoPor({ G3: 'errado' }) }));
    assert.strictEqual(reprovada.exitCode, 1);
    assert.strictEqual(reprovada.linhaFicha, null, 'suíte reprovada não oferece linha para colar na ficha');
    assert.ok(!reprovada.linhas.some((l) => /Linha para a ficha/.test(l)));

    const duble = await executar(base({ arquivoDeCasos: arq }));
    assert.strictEqual(duble.linhaFicha, null, 'a linha da ficha é da avaliação com modelo real, nunca da bancada');
  });

  await caso('H18: graders embutidos — um aceite e uma recusa de cada', async () => {
    const t = [
      ['jsonValido', { a: 1 }, {}, true], ['jsonValido', '{"a":1}', {}, true], ['jsonValido', 'texto solto', {}, false], ['jsonValido', '42', {}, false],
      ['temCampos', { a: { b: 0 } }, { campos: ['a.b'] }, true], ['temCampos', { a: {} }, { campos: ['a.b'] }, false], ['temCampos', 'texto', { campos: ['a'] }, false], ['temCampos', { a: 1 }, {}, false],
      ['contem', 'Olá Mundo', { textos: ['mundo'] }, true], ['contem', 'Olá Mundo', { textos: ['mundo'], sensivelACaixa: true }, false],
      ['contem', { r: 'abc' }, { campo: 'r', textos: ['a', 'z'] }, false], ['contem', { r: 'abc' }, { campo: 'r', textos: ['a', 'z'], qualquer: true }, true],
      ['contem', 'abc', { textos: [] }, false], ['contem', { r: 'abc' }, { campo: 'x', textos: ['a'] }, false],
      ['naoContem', 'abc', { textos: ['z'] }, true], ['naoContem', 'abc', { textos: ['B'] }, false], ['naoContem', 'abc', {}, false], ['naoContem', { r: 'abc' }, { campo: 'x', textos: ['z'] }, false],
      ['regex', 'total: 12', { padrao: 'total: \\d+' }, true], ['regex', 'total: x', { padrao: 'total: \\d+' }, false], ['regex', 'TOTAL: 1', { padrao: 'total' }, false], ['regex', 'TOTAL: 1', { padrao: 'total', flags: 'i' }, true],
      ['naoRegex', 'há 3 registros', { padrao: 'nenhum registro', flags: 'i' }, true], ['naoRegex', 'Nenhum registro', { padrao: 'nenhum registro', flags: 'i' }, false],
      ['naoRegex', { a: 'x' }, { campo: 'answer', padrao: 'nenhum' }, false],
      ['igual', { o: { k: [1, 2] } }, { campo: 'o.k', valor: [1, 2] }, true], ['igual', { o: { k: [1, 2] } }, { campo: 'o.k', valor: [2, 1] }, false],
      ['subconjunto', { ids: ['a', 'b'] }, { campo: 'ids', permitidos: ['a', 'b', 'c'] }, true], ['subconjunto', { ids: ['a', 'x'] }, { campo: 'ids', permitidos: ['a', 'b'] }, false],
      ['subconjunto', { ids: 'a' }, { campo: 'ids', permitidos: ['a'] }, false], ['subconjunto', { ids: [] }, { campo: 'ids', permitidos: [] }, true],
      ['tamanhoMax', 'abcde', { caracteres: 5 }, true], ['tamanhoMax', 'abcdef', { caracteres: 5 }, false], ['tamanhoMax', 'abc', {}, false], ['tamanhoMax', { a: 'x' }, { campo: 'b', caracteres: 5 }, false],
    ];
    for (const [nome, saida, args, esperado] of t) {
      const r = graders[nome](saida, args);
      assert.strictEqual(r.ok === true, esperado, `${nome}(${JSON.stringify(saida)}, ${JSON.stringify(args)}) devia ser ${esperado}`);
    }
    assert.strictEqual(new Set(t.map((x) => x[0])).size, Object.keys(graders).length, 'todo grader embutido tem de estar coberto aqui');
  });

  await caso('H19: como processo — avaliar() sai 0/1, skipSeAusente sai 42, alvo pendente não vira exit 0', async () => {
    const req = JSON.stringify(HARNESS);
    const rodar = (corpo, env) => {
      const p = path.join(TMP, `suite-${++seq}.js`);
      fs.writeFileSync(p, `'use strict';\nconst h = require(${req});\n${corpo}\n`, 'utf8');
      const r = spawnSync(process.execPath, [p], { encoding: 'utf8', env: { ...process.env, ...env }, timeout: 30000 });
      return { status: r.status, out: (r.stdout || '') + (r.stderr || '') };
    };
    const arq = JSON.stringify(arquivoDeCasos([G('G1')]));
    const cfg = (alvo, extra) => `h.avaliar({ capacidade: 'T', classe: 'R1', modo: 'duble', limiar: 1, minimos: { golden: 0, adversarial: 0 }, excecaoDePiso: 'PLAN_BANCADA_DO_HARNESS — guard-do-guard', arquivoDeCasos: ${arq}, alvo: ${alvo}${extra || ''} });`;

    const ok = rodar(cfg(`async () => ({ texto: 'ok' })`));
    assert.strictEqual(ok.status, 0, ok.out);
    assert.ok(/Resultado: 1 passed, 0 failed\s*$/.test(ok.out), `o fecho tem de ser a última linha:\n${ok.out}`);

    const nok = rodar(cfg(`async () => ({ texto: 'errado' })`));
    assert.strictEqual(nok.status, 1, nok.out);
    assert.ok(/FAIL: G1 /.test(nok.out) && /Resultado: 0 passed, 1 failed\s*$/.test(nok.out), nok.out);

    // Reprovação só estrutural: sai 1, com FAIL rotulado e fecho coerente.
    const estrutural = rodar(`h.avaliar({ capacidade: 'T', classe: 'R1', modo: 'duble', limiar: 1, arquivoDeCasos: ${arq}, alvo: async () => ({ texto: 'ok' }) });`);
    assert.strictEqual(estrutural.status, 1, estrutural.out);
    assert.ok(/FAIL: \[estrutura\] piso não cumprido/.test(estrutural.out) && /Resultado: 1 passed, [1-9]\d* failed\s*$/.test(estrutural.out), estrutural.out);

    const skip = rodar(`h.skipSeAusente(['VAR_QUE_NAO_EXISTE_NO_AMBIENTE'], 'Para habilitar: defina a variável.');\nconsole.log('não devia chegar aqui');`);
    assert.strictEqual(skip.status, 42, skip.out);
    assert.ok(/^SKIP: .*VAR_QUE_NAO_EXISTE_NO_AMBIENTE/m.test(skip.out) && !/não devia chegar/.test(skip.out), skip.out);
    for (const desligada of ['', '0', 'false', 'FALSE', ' ']) {
      const r = rodar(`h.skipSeAusente(['VAR_DE_TESTE'], 'x');\nconsole.log('seguiu');`, { VAR_DE_TESTE: desligada });
      assert.strictEqual(r.status, 42, `variável "${desligada}" tinha de contar como ausente:\n${r.out}`);
    }
    const presente = rodar(`h.skipSeAusente(['VAR_DE_TESTE'], 'x');\nconsole.log('seguiu');`, { VAR_DE_TESTE: '1' });
    assert.strictEqual(presente.status, 0, presente.out);
    assert.ok(/seguiu/.test(presente.out));

    const pendente = rodar(cfg(`() => new Promise(() => {})`, `, prazoPorChamadaMs: 60`));
    assert.strictEqual(pendente.status, 1, `alvo que nunca resolve não pode virar exit 0:\n${pendente.out}`);
    assert.ok(/tempo esgotado/.test(pendente.out), pendente.out);
  });

  await caso('H20: artefatos copiáveis íntegros — esqueleto parseia e casos-exemplo carregam', async () => {
    const esqueleto = path.join(SUPORTE, 'esqueleto-eval-suite.js');
    const chk = spawnSync(process.execPath, ['--check', esqueleto], { encoding: 'utf8' });
    assert.strictEqual(chk.status, 0, `esqueleto com erro de sintaxe:\n${chk.stderr}`);
    const texto = fs.readFileSync(esqueleto, 'utf8');
    assert.ok(/require\('\.\/support\/eval-harness'\)/.test(texto), 'o require do esqueleto é o caminho válido DEPOIS da cópia para test/evals/');
    // O que a cópia TEM de decidir está marcado TROQUE — a skill confere que nenhum sobrou.
    for (const chave of ['capacidade', 'classe', 'snapshot', 'arquivoDeCasos', 'limiar']) {
      const linha = texto.split(/\r?\n/).find((l) => new RegExp(`^\\s*${chave}:`).test(l));
      assert.ok(linha && /TROQUE/.test(linha), `a linha "${chave}:" do esqueleto tem de estar marcada com TROQUE`);
    }
    assert.ok(!/^\s*(minimos|amostras):/m.test(texto), 'o esqueleto não fixa pisos nem amostras: o padrão do harness é o da classe');

    const { casos, erros } = carregarCasos(path.join(SUPORTE, 'casos-exemplo.jsonl'), graders);
    assert.deepStrictEqual(erros, [], 'os casos de exemplo usam só graders embutidos, com argumentos válidos');
    assert.deepStrictEqual([...new Set(casos.map((c) => c.origem))].sort(), ['adversarial', 'golden', 'producao'], 'o exemplo mostra as três origens');
    assert.ok(casos.filter((c) => c.origem === 'adversarial').every((c) => c.bloqueante === true), 'adversarial é bloqueante por padrão');
    assert.ok(casos.some((c) => c.modos.length === 1 && c.modos[0] === 'duble'), 'o exemplo mostra um caso que só roda com dublê');
  });

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* temp */ }
  console.log(`\nResultado: ${passed} passed, ${failed} failed`);
  concluiu = true;
  process.exit(failed > 0 ? 1 : 0);
})().catch((err) => {
  console.log(`FAIL: erro inesperado: ${(err && err.stack) || err}`);
  console.log(`\nResultado: ${passed} passed, ${failed + 1} failed`);
  concluiu = true;
  process.exit(1);
});
