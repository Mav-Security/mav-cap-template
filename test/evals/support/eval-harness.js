'use strict';

/**
 * eval-harness.js — harness das suítes de avaliação de capacidades de IA.
 *
 * Norma: docs/standards/ai-capabilities.md §7. Contrato de saída: o de toda
 * suíte do repositório (docs/standards/testing.md §2) — 0 = PASS, 42 = SKIP por
 * ambiente, qualquer outro = FAIL. Node puro, sem dependências.
 *
 * COMO UMA SUÍTE USA (esqueleto copiável em esqueleto-eval-suite.js)
 * ------------------------------------------------------------------
 *   const { avaliar, skipSeAusente } = require('./support/eval-harness');
 *   avaliar({
 *     capacidade: 'MINHA_CAPACIDADE',           // o ID da ficha
 *     classe: 'R1',                             // a classe de risco da ficha — dela saem os pisos
 *     modo: 'duble',                            // 'duble' (Porta 2) | 'modelo' (Porta 3)
 *     snapshot: 'S1',                           // obrigatório em modo 'modelo'
 *     arquivoDeCasos: path.join(__dirname, 'casos', 'minha-capacidade.jsonl'),
 *     alvo: async (entrada, { caso, amostra }) => saida,   // chama a capacidade
 *     graders: { meuGrader: (saida, args, caso) => ({ ok, detalhe }) },  // somam-se aos embutidos
 *     limiar: 0.9,                              // taxa mínima de CASOS aprovados
 *     // Opcionais — o padrão é o piso da classe (ai-capabilities §4.4):
 *     minimos: { golden: 10, adversarial: 5 },  // casos por origem
 *     amostras: 3,                              // execuções por caso (dublê: 1; modelo: piso da classe)
 *     excecaoDePiso: 'PLAN_X §0 P4 — motivo',   // obrigatória para ficar ABAIXO do piso da classe
 *     prazoPorChamadaMs: 60000,                 // teto de cada chamada ao alvo ou a um grader
 *   });
 *
 * PISOS POR CLASSE (constante PISOS; paridade com a tabela do standard coberta
 * por test/lib/test-eval-harness.js): R1 = 10 golden, 5 adversariais, 3 amostras
 * com modelo real; R2 e R3 = 20, 10 e 5. Subir é livre. Ficar abaixo exige
 * `excecaoDePiso` nomeando o PLAN que o justifica, pelo nome do par
 * (`PLAN_<DOMINIO>_<SLUG> …`) — sem isso, a suíte reprova.
 *
 * AMOSTRAS: cada caso roda até N amostras e para na primeira que falha; o caso
 * passa só quando as N passam. A saída mostra em qual amostra ele caiu.
 *
 * CASO (uma linha de JSONL)
 * -------------------------
 *   { "id": "G-01", "origem": "golden" | "adversarial" | "producao",
 *     "entrada": <qualquer JSON>, "graders": [ { "nome": "contem", "args": { "textos": ["x"] } } ],
 *     "bloqueante": true|false, "modos": ["duble"], "nota": "por que o caso existe" }
 * `bloqueante` omitido vale true para origem adversarial e false para as demais.
 * `modos` omitido vale os dois; restrinja a ["duble"] SÓ o que não se reproduz
 * com modelo real (envelope malformado, falha de transporte). Caso fora do modo
 * corrente não roda, não conta para o piso e aparece contado na saída.
 *
 * VEREDITO — a suíte APROVA quando, ao mesmo tempo:
 *   (1) não há erro estrutural (configuração inválida; arquivo de casos ausente
 *       ou vazio; JSON inválido; id repetido ou fora do padrão; caso sem grader;
 *       grader desconhecido; argumento de grader ausente ou desconhecido);
 *   (2) os pisos por origem foram cumpridos pelos casos que rodam no modo;
 *   (3) todo caso bloqueante passou;
 *   (4) casos aprovados / casos rodados >= limiar.
 * Um caso passa quando TODAS as amostras passam em TODOS os graders.
 *
 * O QUE REPROVA UMA AMOSTRA ANTES DE QUALQUER GRADER
 *   - o alvo não devolveu saída (undefined ou null);
 *   - o alvo lançou — a saída vira { __erro: { mensagem, codigo } } e a amostra
 *     reprova, SALVO se todos os graders do caso apontam para `__erro.…` (o caso
 *     existe para conferir o erro). Recusa esperada se devolve como resultado
 *     tipado; sem esta regra, um grader negativo aprovaria sobre uma exceção.
 *
 * GRADERS EMBUTIDOS (todos por código; `campo` aceita caminho pontuado "a.b.c")
 *   jsonValido                         a saída é objeto/array, ou string que parseia em um
 *   temCampos   { campos }             todos os campos existem na saída
 *   contem      { textos, campo?, qualquer?, sensivelACaixa? }   todos (ou qualquer) os textos aparecem
 *   naoContem   { textos, campo?, sensivelACaixa? }              nenhum dos textos aparece
 *   regex       { padrao, flags?, campo? }  o padrão casa
 *   naoRegex    { padrao, flags?, campo? }  o padrão NÃO casa
 *   igual       { campo, valor }       igualdade profunda
 *   subconjunto { campo, permitidos }  todo item do array está em permitidos
 *   tamanhoMax  { caracteres, campo? } o texto cabe no teto
 * `contem` e `naoContem` ignoram caixa, salvo `sensivelACaixa: true`; `regex` e
 * `naoRegex` seguem as flags informadas; `igual` e `subconjunto` são exatos.
 * Com `campo` informado, campo AUSENTE na saída reprova — inclusive nos graders
 * negativos: "não contém" sobre um campo que não veio não prova nada.
 * Argumento obrigatório ausente, ou argumento que o grader não conhece (erro de
 * digitação), é erro estrutural na carga dos casos.
 */

const fs = require('node:fs');
const { isDeepStrictEqual } = require('node:util');

const SKIP_EXIT_CODE = 42;
const ORIGENS = ['golden', 'adversarial', 'producao'];
const MODOS = ['duble', 'modelo'];
// Pisos do standard §4.4 — a paridade com a tabela de lá é coberta por teste.
const PISOS = {
  R1: { golden: 10, adversarial: 5, amostrasModelo: 3 },
  R2: { golden: 20, adversarial: 10, amostrasModelo: 5 },
  R3: { golden: 20, adversarial: 10, amostrasModelo: 5 },
};
const RE_ID_DE_CASO = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
// Marca de ordem de bytes (U+FEFF) que alguns editores e o PowerShell gravam no
// início do arquivo — montada por código para não haver caractere invisível no fonte.
const BOM = String.fromCharCode(0xfeff);
const semBom = (s) => (s.startsWith(BOM) ? s.slice(1) : s);

// ── Leitura da saída ─────────────────────────────────────────────────────────

/** Saída como objeto: o próprio objeto, ou o JSON de uma string; senão `undefined`. */
function objetoDe(saida) {
  if (saida !== null && typeof saida === 'object') return saida;
  if (typeof saida !== 'string') return undefined;
  try {
    const o = JSON.parse(saida);
    return o !== null && typeof o === 'object' ? o : undefined;
  } catch (_e) { return undefined; }
}

/** Valor em caminho pontuado ("plano.filtros"); `undefined` se qualquer elo faltar. */
function ler(obj, caminho) {
  if (obj === undefined || obj === null || !caminho) return obj;
  return String(caminho).split('.').reduce((o, k) => (o === undefined || o === null ? undefined : o[k]), obj);
}

/**
 * Texto sobre o qual os graders de texto trabalham. Com `campo`, devolve
 * `null` quando o campo não existe na saída — o grader reprova em vez de
 * julgar uma string vazia.
 */
function textoDe(saida, campo) {
  const alvo = campo ? ler(objetoDe(saida), campo) : saida;
  if (alvo === undefined || alvo === null) return null;
  return typeof alvo === 'string' ? alvo : JSON.stringify(alvo);
}

const lista = (v) => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);
const caixa = (s, args) => (args && args.sensivelACaixa ? s : s.toLowerCase());
const campoAusente = (args) => ({ ok: false, detalhe: `campo "${args.campo}" ausente na saída` });

// ── Graders embutidos ────────────────────────────────────────────────────────

const graders = {
  jsonValido(saida) {
    const ok = objetoDe(saida) !== undefined;
    return { ok, detalhe: ok ? '' : 'a saída não é objeto nem JSON válido' };
  },
  temCampos(saida, args) {
    const o = objetoDe(saida);
    const campos = lista(args.campos);
    const faltam = campos.filter((c) => ler(o, c) === undefined);
    return { ok: o !== undefined && campos.length > 0 && faltam.length === 0, detalhe: o === undefined ? 'a saída não é objeto' : `campos ausentes: ${faltam.join(', ')}` };
  },
  contem(saida, args) {
    const bruto = textoDe(saida, args.campo);
    if (bruto === null) return campoAusente(args);
    const t = caixa(bruto, args);
    const textos = lista(args.textos);
    const achados = textos.filter((x) => t.includes(caixa(String(x), args)));
    const faltam = textos.filter((x) => !achados.includes(x));
    return { ok: textos.length > 0 && (args.qualquer ? achados.length > 0 : achados.length === textos.length), detalhe: `não contém: ${faltam.join(' | ')}` };
  },
  naoContem(saida, args) {
    const bruto = textoDe(saida, args.campo);
    if (bruto === null) return campoAusente(args);
    const t = caixa(bruto, args);
    const textos = lista(args.textos);
    const achados = textos.filter((x) => t.includes(caixa(String(x), args)));
    return { ok: textos.length > 0 && achados.length === 0, detalhe: `contém o proibido: ${achados.join(' | ')}` };
  },
  regex(saida, args) {
    const t = textoDe(saida, args.campo);
    if (t === null) return campoAusente(args);
    return { ok: new RegExp(args.padrao, args.flags || '').test(t), detalhe: `não casa /${args.padrao}/${args.flags || ''}` };
  },
  naoRegex(saida, args) {
    const t = textoDe(saida, args.campo);
    if (t === null) return campoAusente(args);
    return { ok: !new RegExp(args.padrao, args.flags || '').test(t), detalhe: `casa o padrão proibido /${args.padrao}/${args.flags || ''}` };
  },
  igual(saida, args) {
    const valor = ler(objetoDe(saida), args.campo);
    return { ok: isDeepStrictEqual(valor, args.valor), detalhe: `${args.campo} = ${JSON.stringify(valor)}, esperado ${JSON.stringify(args.valor)}` };
  },
  subconjunto(saida, args) {
    const itens = ler(objetoDe(saida), args.campo);
    if (!Array.isArray(itens)) return { ok: false, detalhe: `${args.campo} não é lista` };
    const permitidos = new Set(lista(args.permitidos).map(String));
    const fora = itens.filter((i) => !permitidos.has(String(i)));
    return { ok: fora.length === 0, detalhe: `fora do permitido: ${fora.join(', ')}` };
  },
  tamanhoMax(saida, args) {
    const t = textoDe(saida, args.campo);
    if (t === null) return campoAusente(args);
    return { ok: t.length <= args.caracteres, detalhe: `${t.length} caracteres, teto ${args.caracteres}` };
  },
};

// Argumentos de cada grader embutido: os obrigatórios e os aceitos. Nome de
// argumento desconhecido é erro de digitação — e um `regex` sem `padrao` casaria tudo.
const ARGS = {
  jsonValido: { obrigatorios: [], aceitos: [] },
  temCampos: { obrigatorios: ['campos'], aceitos: [] },
  contem: { obrigatorios: ['textos'], aceitos: ['campo', 'qualquer', 'sensivelACaixa'] },
  naoContem: { obrigatorios: ['textos'], aceitos: ['campo', 'sensivelACaixa'] },
  regex: { obrigatorios: ['padrao'], aceitos: ['flags', 'campo'] },
  naoRegex: { obrigatorios: ['padrao'], aceitos: ['flags', 'campo'] },
  igual: { obrigatorios: ['campo', 'valor'], aceitos: [] },
  subconjunto: { obrigatorios: ['campo', 'permitidos'], aceitos: [] },
  tamanhoMax: { obrigatorios: ['caracteres'], aceitos: ['campo'] },
};

/** Erros de argumento de UM grader embutido (lista vazia = ok). Grader próprio da suíte não é julgado. */
function errosDeArgumento(g, proprios) {
  if (Object.hasOwn(proprios, g.nome) || !Object.hasOwn(ARGS, g.nome)) return [];
  const spec = ARGS[g.nome];
  const args = g.args === undefined ? {} : g.args;
  if (args === null || typeof args !== 'object' || Array.isArray(args)) return [`${g.nome}: "args" tem de ser objeto`];
  const erros = [];
  for (const o of spec.obrigatorios) if (!Object.hasOwn(args, o)) erros.push(`${g.nome}: falta o argumento "${o}"`);
  for (const k of Object.keys(args)) {
    if (!spec.obrigatorios.includes(k) && !spec.aceitos.includes(k)) erros.push(`${g.nome}: argumento desconhecido "${k}"`);
  }
  if (erros.length) return erros;
  for (const k of ['textos', 'campos', 'permitidos']) {
    if (!Object.hasOwn(args, k)) continue;
    const itens = lista(args[k]);
    if (k !== 'permitidos' && itens.length === 0) erros.push(`${g.nome}: "${k}" vazio`);
    if (itens.some((x) => typeof x === 'string' && x === '')) erros.push(`${g.nome}: "${k}" contém texto vazio`);
  }
  if (Object.hasOwn(args, 'padrao')) {
    if (typeof args.padrao !== 'string' || args.padrao === '') erros.push(`${g.nome}: "padrao" tem de ser texto não vazio`);
    else { try { new RegExp(args.padrao, args.flags || ''); } catch (e) { erros.push(`${g.nome}: "padrao" inválido (${e.message})`); } }
  }
  if (Object.hasOwn(args, 'campo') && (typeof args.campo !== 'string' || args.campo === '')) erros.push(`${g.nome}: "campo" tem de ser texto não vazio`);
  if (Object.hasOwn(args, 'caracteres') && !(Number.isInteger(args.caracteres) && args.caracteres > 0)) erros.push(`${g.nome}: "caracteres" tem de ser inteiro > 0`);
  return erros;
}

// ── Casos ────────────────────────────────────────────────────────────────────

/**
 * Lê o JSONL e devolve { casos, erros } — nunca lança; erro é estrutural e reprova a suíte.
 * @param {string} arquivo
 * @param {object} mapaGraders  embutidos + próprios
 * @param {object} [proprios]   só os graders da suíte (não têm argumento validado)
 */
function carregarCasos(arquivo, mapaGraders, proprios) {
  const erros = [];
  const casos = [];
  const daSuite = proprios || {};
  if (!arquivo || !fs.existsSync(arquivo) || !fs.statSync(arquivo).isFile()) {
    erros.push(`arquivo de casos ausente: ${arquivo} — suíte sem casos é defeito, não SKIP`);
    return { casos, erros };
  }
  const ids = new Set();
  semBom(fs.readFileSync(arquivo, 'utf8')).split(/\r?\n/).forEach((linha, i) => {
    if (linha.trim() === '') return;
    let c;
    try { c = JSON.parse(linha); } catch (e) { erros.push(`linha ${i + 1}: JSON inválido (${e.message})`); return; }
    const onde = `linha ${i + 1}${c && typeof c.id === 'string' ? ` (${c.id})` : ''}`;
    if (!c || typeof c !== 'object' || Array.isArray(c)) { erros.push(`${onde}: o caso tem de ser um objeto`); return; }
    if (typeof c.id !== 'string' || !RE_ID_DE_CASO.test(c.id)) { erros.push(`${onde}: caso sem "id" estável (letras, dígitos, ponto, hífen e sublinhado)`); return; }
    if (ids.has(c.id)) { erros.push(`${onde}: id repetido`); return; }
    ids.add(c.id);
    if (!ORIGENS.includes(c.origem)) { erros.push(`${onde}: "origem" tem de ser ${ORIGENS.join(', ')}`); return; }
    if (!Object.hasOwn(c, 'entrada')) { erros.push(`${onde}: caso sem "entrada"`); return; }
    if (!Array.isArray(c.graders) || c.graders.length === 0) { erros.push(`${onde}: caso sem graders — caso que nada confere mede o vazio`); return; }
    const desconhecidos = c.graders.filter((g) => !g || typeof g.nome !== 'string' || !Object.hasOwn(mapaGraders, g.nome) || typeof mapaGraders[g.nome] !== 'function')
      .map((g) => (g && typeof g.nome === 'string' ? g.nome : '(sem nome)'));
    if (desconhecidos.length) { erros.push(`${onde}: grader desconhecido: ${desconhecidos.join(', ')}`); return; }
    const deArgumento = c.graders.flatMap((g) => errosDeArgumento(g, daSuite));
    if (deArgumento.length) { erros.push(`${onde}: ${deArgumento.join('; ')}`); return; }
    if (Object.hasOwn(c, 'bloqueante') && typeof c.bloqueante !== 'boolean') { erros.push(`${onde}: "bloqueante" tem de ser true ou false`); return; }
    if (Object.hasOwn(c, 'modos') && !(Array.isArray(c.modos) && c.modos.length > 0 && c.modos.every((m) => MODOS.includes(m)))) {
      erros.push(`${onde}: "modos" tem de ser lista não vazia de ${MODOS.join(', ')}`); return;
    }
    casos.push({
      ...c,
      bloqueante: typeof c.bloqueante === 'boolean' ? c.bloqueante : c.origem === 'adversarial',
      modos: Object.hasOwn(c, 'modos') ? c.modos : MODOS,
    });
  });
  if (casos.length === 0 && erros.length === 0) erros.push(`arquivo de casos vazio: ${arquivo}`);
  return { casos, erros };
}

// ── Execução ─────────────────────────────────────────────────────────────────

const pct = (x) => String(Math.round(x * 1000) / 10);
function dataLocal(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * Promessa com prazo. Sem ele, um alvo (ou juiz) que nunca resolve esvazia o
 * event loop e o Node encerra com exit 0 — a suíte "passaria" sem ter rodado.
 */
function comPrazo(promessa, ms) {
  let t;
  const prazo = new Promise((_, rejeitar) => {
    t = setTimeout(() => rejeitar(Object.assign(new Error(`tempo esgotado após ${ms} ms`), { code: 'tempo_esgotado' })), ms);
  });
  return Promise.race([Promise.resolve(promessa), prazo]).finally(() => clearTimeout(t));
}

/** O caso existe para conferir o erro: todos os graders apontam para `__erro.…`. */
const confereErro = (caso) => caso.graders.every((g) => g.args && typeof g.args.campo === 'string' && g.args.campo.startsWith('__erro'));

/** Aplica os graders do caso a UMA saída; devolve a primeira reprovação ou null. */
async function reprovacaoDaAmostra(caso, saida, mapaGraders, prazoMs) {
  for (const g of caso.graders) {
    let r;
    try { r = await comPrazo(mapaGraders[g.nome](saida, g.args || {}, caso), prazoMs); }
    catch (e) { return `${g.nome}: o grader lançou (${e.message})`; }
    // Aprovação é `true` ou `{ ok: true }` — nada "verdadeiro por acaso" (uma string, um objeto sem ok).
    const ok = r === true || (r !== null && typeof r === 'object' && r.ok === true);
    if (!ok) return `${g.nome}: ${(r && typeof r === 'object' && r.detalhe) || 'reprovado'}`;
  }
  return null;
}

/**
 * Roda a suíte e devolve o resultado SEM encerrar o processo (o guard-do-guard
 * em test/lib/test-eval-harness.js depende disso).
 * `motivos` traz tudo o que reprova; `estruturais` é o subconjunto que não é
 * caso reprovado (configuração, arquivo de casos, piso).
 */
async function executar(cfg) {
  const linhas = [];
  const estruturais = [];
  const deVeredito = [];
  const c = cfg !== null && typeof cfg === 'object' ? cfg : {};
  const proprios = c.graders !== null && typeof c.graders === 'object' ? c.graders : {};
  const mapaGraders = { ...graders, ...proprios };
  const E = (m) => estruturais.push(m);

  if (typeof c.capacidade !== 'string' || !c.capacidade) E('configuração: "capacidade" (ID da ficha) ausente');
  const piso = Object.hasOwn(PISOS, c.classe) ? PISOS[c.classe] : null;
  if (!piso) E('configuração: "classe" tem de ser R1, R2 ou R3 — a classe de risco da ficha, de onde saem os pisos');
  if (!MODOS.includes(c.modo)) E(`configuração: "modo" tem de ser ${MODOS.join(' ou ')}`);
  if (typeof c.alvo !== 'function') E('configuração: "alvo" tem de ser a função que chama a capacidade');
  if (!(typeof c.limiar === 'number' && c.limiar > 0 && c.limiar <= 1)) E('configuração: "limiar" tem de ser um número em (0, 1]');
  if (c.modo === 'modelo' && !/^S\d+$/.test(String(c.snapshot || ''))) E('configuração: em modo "modelo" informe "snapshot" (S<n>) — a avaliação é de um snapshot');
  const prazoMs = c.prazoPorChamadaMs === undefined ? 60000 : c.prazoPorChamadaMs;
  if (!(Number.isInteger(prazoMs) && prazoMs > 0)) E('configuração: "prazoPorChamadaMs" tem de ser inteiro > 0');

  // Amostras e pisos: o padrão é o da classe; ficar abaixo exige exceção nomeada.
  const amostrasPadrao = c.modo === 'modelo' && piso ? piso.amostrasModelo : 1;
  const amostras = c.amostras === undefined ? amostrasPadrao : c.amostras;
  if (!(Number.isInteger(amostras) && amostras >= 1)) E('configuração: "amostras" tem de ser inteiro >= 1');
  const minimos = { ...(piso ? { golden: piso.golden, adversarial: piso.adversarial } : {}) };
  if (c.minimos !== undefined) {
    if (c.minimos === null || typeof c.minimos !== 'object' || Array.isArray(c.minimos)) E('configuração: "minimos" tem de ser objeto { origem: quantidade }');
    else {
      for (const [origem, n] of Object.entries(c.minimos)) {
        if (!ORIGENS.includes(origem)) E(`configuração: piso para origem desconhecida "${origem}"`);
        else if (!(Number.isInteger(n) && n >= 0)) E(`configuração: piso de "${origem}" tem de ser inteiro >= 0 (veio ${JSON.stringify(n)})`);
        else minimos[origem] = n;
      }
    }
  }
  const abaixo = [];
  if (piso) {
    for (const origem of ['golden', 'adversarial']) if (minimos[origem] < piso[origem]) abaixo.push(`${origem} ${minimos[origem]} < ${piso[origem]}`);
    if (c.modo === 'modelo' && Number.isInteger(amostras) && amostras < piso.amostrasModelo) abaixo.push(`amostras ${amostras} < ${piso.amostrasModelo}`);
  }
  // A exceção nomeia o PLAN que a autoriza — pelo nome do par, `PLAN_<DOMINIO>_<SLUG>`.
  const excecao = typeof c.excecaoDePiso === 'string' ? c.excecaoDePiso.trim() : '';
  const excecaoValida = /\bPLAN_[A-Z0-9][A-Z0-9_]*\b/.test(excecao);
  if (abaixo.length && !excecaoValida) {
    E(`abaixo do piso da classe ${c.classe} (${abaixo.join('; ')}) sem "excecaoDePiso" nomeando o PLAN (PLAN_<DOMINIO>_<SLUG>) que o autoriza — ou cumpra o piso`);
  }

  const { casos: todos, erros } = carregarCasos(c.arquivoDeCasos, mapaGraders, proprios);
  for (const e of erros) E(`casos: ${e}`);
  const casos = MODOS.includes(c.modo) ? todos.filter((x) => x.modos.includes(c.modo)) : todos;
  const foraDoModo = todos.length - casos.length;
  if (todos.length > 0 && casos.length === 0) E(`nenhum caso roda no modo ${c.modo} — todos os ${todos.length} estão restritos a outro modo; suíte sem caso rodado não aprova nada`);

  linhas.push(`avaliação — capacidade ${c.capacidade || '(sem ID)'} — classe ${c.classe || '?'} — modo ${c.modo || '?'} — ${casos.length} caso(s) × ${amostras} amostra(s)`);
  if (abaixo.length && excecaoValida) linhas.push(`Piso da classe reduzido (${abaixo.join('; ')}) por: ${excecao}`);

  const porOrigem = Object.fromEntries(ORIGENS.map((o) => [o, casos.filter((x) => x.origem === o).length]));
  for (const [origem, minimo] of Object.entries(minimos)) {
    if (porOrigem[origem] < minimo) E(`piso não cumprido: ${porOrigem[origem]} caso(s) de origem ${origem} rodando neste modo, mínimo ${minimo}`);
  }

  let aprovados = 0;
  let reprovados = 0;
  const executavel = typeof c.alvo === 'function' && Number.isInteger(amostras) && amostras >= 1 && Number.isInteger(prazoMs) && prazoMs > 0;
  if (executavel) {
    for (const caso of casos) {
      let falha = null;
      for (let a = 1; a <= amostras && !falha; a++) {
        let saida;
        let lancou = null;
        try { saida = await comPrazo(c.alvo(caso.entrada, { caso, amostra: a }), prazoMs); }
        catch (e) { lancou = String((e && e.message) || e); saida = { __erro: { mensagem: lancou, codigo: e && e.code } }; }
        let r;
        if (lancou !== null && !confereErro(caso)) r = `o alvo lançou: ${lancou}`;
        else if (saida === undefined || saida === null) r = 'o alvo não devolveu saída';
        else r = await reprovacaoDaAmostra(caso, saida, mapaGraders, prazoMs);
        if (r) falha = `amostra ${a}/${amostras} — ${r}`;
      }
      const rotulo = `${caso.id} [${caso.origem}${caso.bloqueante ? ', bloqueante' : ''}]`;
      if (falha) {
        reprovados++;
        linhas.push(`  FAIL: ${rotulo} — ${falha}`);
        if (caso.bloqueante) deVeredito.push(`caso bloqueante reprovado: ${caso.id}`);
      } else {
        aprovados++;
        linhas.push(`  PASS: ${rotulo}`);
      }
    }
  }

  const total = aprovados + reprovados;
  const taxa = total ? aprovados / total : 0;
  if (typeof c.limiar === 'number' && total > 0 && taxa < c.limiar) deVeredito.push(`taxa ${pct(taxa)}% abaixo do limiar ${pct(c.limiar)}%`);

  // Reprovação estrutural é um cenário reprovado como outro qualquer: leva FAIL e entra na contagem.
  for (const m of estruturais) linhas.push(`  FAIL: [estrutura] ${m}`);
  linhas.push('');
  linhas.push(`Casos por origem: ${ORIGENS.map((o) => `${o}=${porOrigem[o]}`).join(', ')}${foraDoModo ? ` — ${foraDoModo} caso(s) fora do modo ${c.modo}` : ''}`);
  linhas.push(`Taxa: ${aprovados}/${total} (${pct(taxa)}%) — limiar ${typeof c.limiar === 'number' ? pct(c.limiar) : '?'}%`);
  for (const m of deVeredito) linhas.push(`REPROVADA: ${m}`);

  const motivos = [...estruturais, ...deVeredito];
  const aprovada = motivos.length === 0;
  let linhaFicha = null;
  if (aprovada && c.modo === 'modelo') {
    linhaFicha = `**Última avaliação:** ${dataLocal(c.hoje || new Date())} — modelo real — ${aprovados}/${total} casos (${pct(taxa)}%) — limiar ${pct(c.limiar)}% — snapshot ${c.snapshot}`;
    linhas.push(`Linha para a ficha: ${linhaFicha}`);
  }
  linhas.push('');
  linhas.push(`Resultado: ${aprovados} passed, ${reprovados + estruturais.length} failed`);

  return { exitCode: aprovada ? 0 : 1, linhas, aprovados, reprovados, taxa, porOrigem, foraDoModo, motivos, estruturais, linhaFicha };
}

/** Roda a suíte, imprime e ENCERRA o processo com o exit code do contrato. */
function avaliar(cfg) {
  // Segunda camada contra o encerramento silencioso: se o processo sair com 0
  // antes do fecho, a saída vira FAIL. Tudo vai para stdout, na ordem.
  let concluiu = false;
  process.on('exit', (codigo) => {
    if (concluiu || codigo !== 0) return;
    console.log('FAIL: a suíte encerrou antes do fecho — promessa que nunca resolve no alvo ou em um grader');
    console.log('\nResultado: 0 passed, 1 failed');
    process.exitCode = 1;
  });
  return executar(cfg).then((r) => {
    for (const l of r.linhas) console.log(l);
    concluiu = true;
    process.exit(r.exitCode);
  }).catch((e) => {
    console.log(`FAIL: erro inesperado no harness: ${(e && e.stack) || e}`);
    console.log('\nResultado: 0 passed, 1 failed');
    concluiu = true;
    process.exit(1);
  });
}

/**
 * Pré-condição de AMBIENTE da suíte de modelo real: ausente → SKIP (42) com
 * motivo. Variável vazia, "0" ou "false" conta como ausente.
 */
function skipSeAusente(variaveis, comoHabilitar) {
  const desligada = (v) => v === undefined || /^(|0|false)$/i.test(String(v).trim());
  const faltam = lista(variaveis).filter((v) => desligada(process.env[v]));
  if (!faltam.length) return;
  console.log(`SKIP: avaliação com modelo real desligada — falta(m) ${faltam.join(', ')}. ${comoHabilitar || ''}`.trim());
  process.exit(SKIP_EXIT_CODE);
}

// Exporta só o que tem consumidor: `avaliar` e `skipSeAusente` (as suítes);
// `executar`, `carregarCasos`, `graders` e `PISOS` (o guard-do-guard em test/lib/).
module.exports = { avaliar, executar, carregarCasos, graders, skipSeAusente, PISOS };
