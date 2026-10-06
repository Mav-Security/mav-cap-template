#!/usr/bin/env node
'use strict';

/**
 * check-ai-capacidades.js — capacidade de IA nasce governada (AGENTS.md, invariante 9).
 *
 * PROBLEMA QUE ESTA GUARDA RESOLVE
 * --------------------------------
 * Código que chama modelo de linguagem entra no produto aos poucos: um prompt
 * ajustado no lugar, uma operação nova sem classe de risco, um modelo sem
 * versão, uma liberação sem avaliação sobre o que foi liberado. Cada um desses
 * é invisível para a suíte e só aparece em produção. A norma
 * (docs/standards/ai-capabilities.md) diz que toda capacidade de IA tem ficha,
 * classe, suíte e snapshot; esta guarda torna isso executável.
 *
 * O QUE ELA CONFERE (o rigor tem DOIS degraus, pelo campo Estado da ficha —
 * tabela em docs/ai/README.md §4)
 * -----------------------------------------------------------------------
 *  (a) FICHA EM DESENHO OU CONSTRUÇÃO — o desenho está completo: cabeçalho,
 *      operações dentro da matriz classe × autonomia, as doze ameaças
 *      respondidas, modelo escolhido.
 *  (b) FICHA NO AR (Sombra, Canário, Ativa, Desligada) — tudo de (a) mais:
 *      nenhum marcador de template; as duas suítes existentes e declarando a
 *      classe e o ID da ficha; contrato de cada operação; modelo com versão e
 *      parâmetros; prompts; snapshot vigente coerente com prompts e modelo;
 *      última avaliação com modelo real, do snapshot vigente, no limiar e
 *      aritmeticamente coerente; dados, operação e conformidade; operações e
 *      prompts presentes em srv/.
 *  (c) PROMPTS — srv/ai/prompts/ contém só <id-do-prompt>.v<N>.md e a trava
 *      de hash (prompts.lock.json): publicado não muda, não some sem baixa e
 *      não fica fora da trava.
 *  (d) CAMADA SEM FICHA — existindo srv/lib/ai/ ou prompts, existe ficha.
 *  (e) INVENTÁRIO — docs/ai/INVENTARIO.md é GERADO das fichas e está em dia.
 *
 * O QUE ELA NÃO CONFERE (os seis limites declarados — a sede da lista é
 * docs/ai/README.md §4; esta é a cópia de quem lê o código)
 * ---------------------------------------------------------------------------
 * Ela lê texto. (1) Não prova que o registry do código tem SÓ as operações da
 * ficha, nem qual versão de prompt o call site usa. (2) Não prova que a
 * anotação de dado pessoal existe no modelo CDS. (3) "Operação presente em
 * srv/" é casamento de literal, e um comentário o satisfaz. (4) A linha de
 * avaliação é conferida na coerência interna, não na origem: quem a digita sem
 * rodar a suíte mente para a ficha. (5) Uma trava apagada é recriada por --gen,
 * com aviso — o que aparece inteiro no diff. (6) A ficha registra o estado
 * atual, não o caminho: que a R3 passou por Sombra e Canário, e que a quota do
 * segundo plano é adequada, é revisão.
 *
 * CONTRATO
 * --------
 *   node scripts/check-ai-capacidades.js            # confere; exit 0/1
 *   node scripts/check-ai-capacidades.js --gen      # regrava o inventário e
 *                                                   # REGISTRA prompts novos na
 *                                                   # trava; nunca regrava hash
 *                                                   # existente; exit 0/1
 *   node scripts/check-ai-capacidades.js --root D   # outra raiz (o teste usa)
 * Roda em `npm run lint:ai`, dentro de `npm run lint:docs`. Sem nenhuma
 * capacidade e sem camada de IA, passa e diz isso. Node puro, sem dependências.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const args = process.argv.slice(2);
const iRoot = args.indexOf('--root');
const ROOT = iRoot !== -1 && args[iRoot + 1] ? path.resolve(args[iRoot + 1]) : path.resolve(__dirname, '..');
const GEN = args.includes('--gen');

const DIR_FICHAS = path.join(ROOT, 'docs', 'ai');
const INVENTARIO = path.join(DIR_FICHAS, 'INVENTARIO.md');
const DIR_SRV = path.join(ROOT, 'srv');
const DIR_CAMADA = path.join(DIR_SRV, 'lib', 'ai');
const DIR_PROMPTS = path.join(DIR_SRV, 'ai', 'prompts');
const NOME_TRAVA = 'prompts.lock.json';
const LOCK = path.join(DIR_PROMPTS, NOME_TRAVA);

const TAG = '[check:ai-capacidades]';
const AVISO = 'GERADO por scripts/check-ai-capacidades.js --gen — não editar à mão';

const ESTADOS_DE_DESENHO = ['Desenho', 'Construção'];
const ESTADOS_NO_AR = ['Sombra', 'Canário', 'Ativa', 'Desligada'];
const ESTADOS = [...ESTADOS_DE_DESENHO, ...ESTADOS_NO_AR];
const ORDEM_CLASSE = ['R1', 'R2', 'R3'];
const ORDEM_AUTONOMIA = ['A0', 'A1', 'A2', 'A3'];
// Matriz do standard §4.3: o que cada classe de operação admite.
const ADMITE = { R1: ['A0', 'A1'], R2: ['A0', 'A1', 'A2', 'A3'], R3: ['A0', 'A2'] };
const AMEACAS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
const CAMPOS_DO_CABECALHO = ['ID', 'Estado', 'Dono', 'Classe de risco', 'Autonomia máxima', 'Segundo plano', 'Canais', 'Snapshot vigente', 'Suíte de avaliação', 'Última avaliação', 'PLAN de origem'];
const RE_FICHA = /^FICHA_([A-Z][A-Z0-9_]*)\.md$/;
const RE_PROMPT = /^([a-z0-9][a-z0-9-]*)\.v(\d+)\.md$/;
const RE_AVALIACAO = /^(\d{4})-(\d{2})-(\d{2}) — modelo real — (\d+)\/(\d+) casos \((\d+(?:\.\d+)?)%\) — limiar (\d+(?:\.\d+)?)% — snapshot (S\d+)$/;
// Tags HTML que aparecem em markdown legítimo e não são marcador de template.
const RE_TAG_HTML = /^(br|b|i|em|strong|sub|sup|kbd|code|u|s|hr|p|details|summary)\s*\/?$/i;

const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const lf = (s) => s.replace(/\r\n/g, '\n');
// Marca de ordem de bytes (U+FEFF) e faixa dos diacríticos combinantes
// (U+0300–U+036F), montadas por código para não haver caractere invisível no fonte.
const BOM = String.fromCharCode(0xfeff);
const semBom = (s) => (s.startsWith(BOM) ? s.slice(1) : s);
const DIACRITICOS = new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36f) + ']', 'g');
const semAcento = (s) => s.normalize('NFD').replace(DIACRITICOS, '').toLowerCase().trim();
const semCrase = (s) => String(s || '').replace(/`/g, '').trim();
const pct = (x) => String(Math.round(x * 1000) / 10);

// ── Leitura da ficha ─────────────────────────────────────────────────────────

/**
 * Linhas com comentário HTML e bloco de código APAGADOS (mesmo número de
 * linhas). Tudo o que a guarda lê — cabeçalho, seções, tabelas — sai daqui:
 * tabela escondida em comentário não existe, e o que vem depois dele existe.
 */
function semComentarioNemBloco(linhas) {
  let emBloco = false;
  let emComentario = false;
  return linhas.map((original) => {
    if (/^\s*(```|~~~)/.test(original)) { emBloco = !emBloco; return ''; }
    if (emBloco) return '';
    let resto = original;
    let saida = '';
    while (resto.length) {
      if (emComentario) {
        const fim = resto.indexOf('-->');
        if (fim === -1) break;
        resto = resto.slice(fim + 3);
        emComentario = false;
      } else {
        const ini = resto.indexOf('<!--');
        if (ini === -1) { saida += resto; break; }
        saida += resto.slice(0, ini);
        resto = resto.slice(ini + 4);
        emComentario = true;
      }
    }
    return saida;
  });
}

/**
 * Marcadores de template que sobraram numa linha JÁ limpa de comentário e bloco:
 * `<texto>` começando por letra — inclusive dentro de crase, onde o template os
 * põe. Não são marcador: destino de link `](<...>)`, autolink, tag HTML comum e
 * comparação em prosa ("latência <2 s e erro >1%" começa por dígito ou espaço).
 */
function marcadoresDaLinha(linha) {
  const l = linha.replace(/\]\(\s*<[^>]*>\s*\)/g, ']()').replace(/<(https?:|mailto:)[^>]*>/gi, '');
  const achados = [];
  const re = /<(\p{L}[^<>\n]*)>/gu;
  let m;
  while ((m = re.exec(l)) !== null) if (!RE_TAG_HTML.test(m[1])) achados.push(m[0]);
  const aPreencher = /\(a preencher\)/i.exec(l);
  if (aPreencher) achados.push(aPreencher[0]);
  return achados;
}

/** Célula ou campo sem conteúdo: vazio, traço, "n/a" solto ou marcador de template. */
function vazio(s) {
  const t = String(s === undefined || s === null ? '' : s).trim();
  if (t === '' || /^(-+|–+|—+|n\/a|n\.a\.|tbd|\?+|\.\.\.|…)$/i.test(t)) return true;
  return marcadoresDaLinha(t).length > 0;
}

/** Divide uma linha de tabela em células, respeitando `\|` (pipe escapado). */
function celulasDe(linha) {
  const s = linha.trim().replace(/^\|/, '');
  const partes = [];
  let atual = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && s[i + 1] === '|') { atual += '|'; i++; }
    else if (s[i] === '|') { partes.push(atual.trim()); atual = ''; }
    else atual += s[i];
  }
  if (atual.trim() !== '') partes.push(atual.trim());
  return partes;
}

/**
 * A PRIMEIRA tabela de um bloco → { cabecalho, linhas, extras, col }. Linha de
 * tabela depois que a primeira terminou vai para `extras`: a guarda lê uma
 * tabela por seção, e uma segunda esconderia linhas dela.
 */
function tabela(linhas, offset) {
  const out = { cabecalho: [], linhas: [], extras: [] };
  let terminou = false;
  for (let i = 0; i < linhas.length; i++) {
    const l = linhas[i].trim();
    if (!l.startsWith('|')) { if (out.cabecalho.length) terminou = true; continue; }
    if (terminou) { out.extras.push(offset + i + 1); continue; }
    const celulas = celulasDe(l);
    if (celulas.length && celulas.every((c) => /^:?-+:?$/.test(c))) continue;
    if (!out.cabecalho.length) { out.cabecalho = celulas.map((c) => semAcento(c.replace(/[*`]/g, ''))); continue; }
    out.linhas.push({ celulas, linha: offset + i + 1 });
  }
  out.col = (nome) => out.cabecalho.findIndex((c) => c.startsWith(semAcento(nome)));
  return out;
}

function parseFicha(arquivo) {
  const texto = lf(semBom(fs.readFileSync(arquivo, 'utf8')));
  const linhas = semComentarioNemBloco(texto.split('\n'));
  const f = { arquivo, linhas, campos: {}, linhaCampo: {}, duplicados: [], secoes: {}, nome: null, resumo: null, linhaTitulo: 1 };

  const iTitulo = linhas.findIndex((l) => /^# /.test(l));
  if (iTitulo !== -1) {
    const m = /^# Ficha de capacidade de IA — (.+?)\s*$/.exec(linhas[iTitulo]);
    f.nome = m ? m[1] : null;
    f.linhaTitulo = iTitulo + 1;
    for (let i = iTitulo + 1; i < linhas.length; i++) {
      const l = linhas[i].trim();
      if (l === '') continue;
      if (!l.startsWith('#') && !l.startsWith('**')) f.resumo = l;
      break;
    }
  }

  const iPrimeiraSecao = linhas.findIndex((l) => /^## /.test(l));
  const fimCabecalho = iPrimeiraSecao === -1 ? linhas.length : iPrimeiraSecao;
  for (let i = 0; i < fimCabecalho; i++) {
    const m = /^\*\*([^:*]+):\*\*\s*(.*)$/.exec(linhas[i].trim());
    if (!m) continue;
    const nome = m[1].trim();
    if (Object.hasOwn(f.campos, nome)) { f.duplicados.push({ nome, linha: i + 1 }); continue; }
    f.campos[nome] = m[2].trim();
    f.linhaCampo[nome] = i + 1;
  }

  // Seções `## N.` e subseções `### N.M` → bloco de linhas com o offset de origem.
  let atual = null;
  for (let i = 0; i < linhas.length; i++) {
    const h = /^(##|###) (\d+(?:\.\d+)?)\.?\s/.exec(linhas[i]);
    if (h) { atual = { inicio: i + 1, linhas: [] }; f.secoes[h[2]] = atual; continue; }
    if (/^## /.test(linhas[i])) { atual = null; continue; }
    if (atual) atual.linhas.push(linhas[i]);
  }
  f.inicioDe = (num) => (Object.hasOwn(f.secoes, num) ? f.secoes[num].inicio : 1);
  f.tabelaDe = (num) => (Object.hasOwn(f.secoes, num) ? tabela(f.secoes[num].linhas, f.secoes[num].inicio) : tabela([], 0));
  f.campoDaSecao = (num, nome) => {
    if (!Object.hasOwn(f.secoes, num)) return null;
    const s = f.secoes[num];
    for (let i = 0; i < s.linhas.length; i++) {
      const m = /^\*\*([^:*]+):\*\*\s*(.*)$/.exec(s.linhas[i].trim());
      if (m && semAcento(m[1]) === semAcento(nome)) return { valor: m[2].trim(), linha: s.inicio + i + 1 };
    }
    return null;
  };
  return f;
}

// ── Validação de uma ficha ───────────────────────────────────────────────────

function validarFicha(f, ctx, falhas) {
  const arq = rel(f.arquivo);
  const F = (linha, regra, msg) => falhas.push({ arq, linha: linha || 1, regra, msg });
  const campo = (nome) => (Object.hasOwn(f.campos, nome) ? f.campos[nome] : undefined);
  const linhaDe = (nome) => (Object.hasOwn(f.linhaCampo, nome) ? f.linhaCampo[nome] : 1);
  /** Tabela da seção, com a recusa de uma segunda tabela na mesma seção. */
  const tabelaUnica = (num) => {
    const t = f.tabelaDe(num);
    for (const linha of t.extras) F(linha, 'tabela', `seção ${num} tem linha de tabela fora da primeira tabela — a guarda lê uma tabela por seção; junte as linhas (linha em branco no meio também parte a tabela)`);
    return t;
  };

  // ════ Degrau 1 — em todo estado: o desenho está completo ════
  if (!f.nome || vazio(f.nome)) F(f.linhaTitulo, 'titulo', 'título tem de ser "# Ficha de capacidade de IA — <nome>", com o nome preenchido');
  if (!f.resumo || vazio(f.resumo)) F(f.linhaTitulo, 'resumo', 'falta o parágrafo-resumo de 1 frase logo abaixo do título (o inventário e o INDEX saem dele)');
  for (const d of f.duplicados) F(d.linha, 'cabecalho', `campo "${d.nome}" aparece duas vezes no cabeçalho — qual vale?`);
  for (const nome of CAMPOS_DO_CABECALHO) {
    if (campo(nome) === undefined) F(f.linhaTitulo, 'cabecalho', `campo "${nome}" ausente do cabeçalho — a ficha nasce da cópia literal do template`);
  }

  const idArquivo = RE_FICHA.exec(path.basename(f.arquivo))[1];
  if (campo('ID') !== idArquivo) F(linhaDe('ID'), 'id', `campo ID ("${campo('ID') || 'ausente'}") tem de ser igual ao do nome do arquivo ("${idArquivo}")`);

  const estado = campo('Estado');
  if (!ESTADOS.includes(estado)) {
    F(linhaDe('Estado'), 'estado', `Estado "${estado || 'ausente'}" inválido — use um de: ${ESTADOS.join(', ')}`);
    return;
  }
  const noAr = ESTADOS_NO_AR.includes(estado);
  if (vazio(campo('Dono'))) F(linhaDe('Dono'), 'dono', 'capacidade sem dono nomeado');

  const classe = campo('Classe de risco');
  const autonomia = campo('Autonomia máxima');
  if (!ORDEM_CLASSE.includes(classe)) F(linhaDe('Classe de risco'), 'classe', `Classe de risco "${classe || 'ausente'}" inválida — R1, R2 ou R3`);
  if (!ORDEM_AUTONOMIA.includes(autonomia)) F(linhaDe('Autonomia máxima'), 'autonomia', `Autonomia máxima "${autonomia || 'ausente'}" inválida — A0, A1, A2 ou A3`);
  const segundoPlano = semAcento(campo('Segundo plano') || '');
  const temSegundoPlano = /^sim\b/.test(segundoPlano);
  if (!/^(nao|sim)\b/.test(segundoPlano)) {
    F(linhaDe('Segundo plano'), 'segundo-plano', 'campo "Segundo plano" começa com "não" ou "sim — <quota, prazo de validade, desligamento>"');
  } else if (temSegundoPlano && (segundoPlano.replace(/^sim\W*/, '').length < 15 || vazio(segundoPlano.replace(/^sim\W*/, '')))) {
    F(linhaDe('Segundo plano'), 'segundo-plano', '"Segundo plano: sim" exige a quota, o prazo de validade e como desliga');
  }

  // Operações — classe e autonomia do cabeçalho saem delas.
  const ops = tabelaUnica('2');
  const cOp = ops.col('operacao'), cClasse = ops.col('classe'), cAut = ops.col('autonomia');
  const cRev = ops.col('reversao'), cIdem = ops.col('idempotencia'), cIdent = ops.col('identidade');
  const operacoes = [];
  if (cOp === -1 || cClasse === -1 || cAut === -1) {
    F(f.inicioDe('2'), 'operacoes', 'seção 2 sem a tabela de operações com as colunas Operação, Classe e Autonomia');
  } else {
    for (const r of ops.linhas) {
      const id = semCrase(r.celulas[cOp]);
      const cl = (r.celulas[cClasse] || '').trim();
      const au = (r.celulas[cAut] || '').trim();
      if (!id || /[<>]/.test(id)) { F(r.linha, 'operacoes', 'linha da seção 2 sem o identificador da operação (o mesmo do código)'); continue; }
      if (!ORDEM_CLASSE.includes(cl)) { F(r.linha, 'operacao-classe', `operação "${id}" sem classe válida ("${cl}")`); continue; }
      if (!ORDEM_AUTONOMIA.includes(au)) { F(r.linha, 'operacao-autonomia', `operação "${id}" sem autonomia válida ("${au}")`); continue; }
      if (!ADMITE[cl].includes(au)) F(r.linha, 'matriz', `operação "${id}": classe ${cl} não admite autonomia ${au} (admite ${ADMITE[cl].join(', ')})`);
      if (au === 'A3' && !temSegundoPlano) F(r.linha, 'matriz', `operação "${id}" é A3 e o cabeçalho não declara "Segundo plano: sim — quota, prazo, desligamento"`);
      if (operacoes.some((o) => o.id === id)) F(r.linha, 'operacoes', `operação "${id}" aparece duas vezes na seção 2`);
      operacoes.push({ id, cl, au, linha: r.linha, celulas: r.celulas });
    }
    if (operacoes.length) {
      const maxClasse = ORDEM_CLASSE[Math.max(...operacoes.map((o) => ORDEM_CLASSE.indexOf(o.cl)))];
      const maxAut = ORDEM_AUTONOMIA[Math.max(...operacoes.map((o) => ORDEM_AUTONOMIA.indexOf(o.au)))];
      if (ORDEM_CLASSE.includes(classe) && classe !== maxClasse) F(linhaDe('Classe de risco'), 'classe', `Classe de risco do cabeçalho é ${classe}, mas a maior entre as operações é ${maxClasse}`);
      if (ORDEM_AUTONOMIA.includes(autonomia) && autonomia !== maxAut) F(linhaDe('Autonomia máxima'), 'autonomia', `Autonomia máxima do cabeçalho é ${autonomia}, mas a maior entre as operações é ${maxAut}`);
    } else if (!ops.linhas.length) {
      F(f.inicioDe('2'), 'operacoes', 'nenhuma operação declarada na seção 2');
    }
  }

  // Modelo de ameaças — as doze, uma vez cada, respondidas.
  const am = tabelaUnica('7');
  const cNum = am.col('#'), cAplica = am.col('aplica'), cResp = am.col('resposta');
  if (cNum === -1 || cAplica === -1 || cResp === -1) {
    F(f.inicioDe('7'), 'ameacas', 'seção 7 sem a tabela de ameaças com as colunas #, Aplica e Resposta');
  } else {
    for (const t of AMEACAS) {
      const linhasDaAmeaca = am.linhas.filter((r) => semCrase(r.celulas[cNum]) === t);
      if (!linhasDaAmeaca.length) { F(f.inicioDe('7'), 'ameacas', `ameaça ${t} ausente da tabela — as doze são respondidas, mesmo com "não"`); continue; }
      if (linhasDaAmeaca.length > 1) F(linhasDaAmeaca[1].linha, 'ameacas', `ameaça ${t} aparece duas vezes — qual resposta vale?`);
      const r = linhasDaAmeaca[0];
      const aplica = semAcento(r.celulas[cAplica] || '');
      if (aplica !== 'sim' && aplica !== 'nao') F(r.linha, 'ameacas', `${t}: coluna Aplica é "sim" ou "não" (está "${r.celulas[cAplica]}")`);
      if (vazio(r.celulas[cResp])) F(r.linha, 'ameacas', `${t}: sem resposta — mitigação com evidência, ou o motivo de não se aplicar`);
    }
  }

  // Modelo escolhido.
  const modelo = tabelaUnica('4');
  const cMod = modelo.col('modelo'), cVer = modelo.col('versao'), cPar = modelo.col('parametros');
  const linhasModelo = cMod === -1 ? [] : modelo.linhas.filter((r) => !vazio(r.celulas[cMod]));
  if (!linhasModelo.length) F(f.inicioDe('4'), 'modelo', 'seção 4 sem nenhum modelo escolhido');

  if (!noAr) return;

  // ════ Degrau 2 — a capacidade está diante de tráfego real ════
  f.linhas.forEach((l, i) => { for (const m of marcadoresDaLinha(l)) F(i + 1, 'placeholder', `marcador de template não preenchido: ${m}`); });

  // Contrato de cada operação.
  for (const o of operacoes) {
    for (const [col, nome] of [[cRev, 'Reversão'], [cIdem, 'Idempotência'], [cIdent, 'Identidade e escopo']]) {
      if (col === -1 || vazio(o.celulas[col])) F(o.linha, 'operacoes', `operação "${o.id}" sem "${nome}" no contrato`);
    }
    if (o.cl === 'R3' && cRev !== -1 && /^n\/?a\b/i.test((o.celulas[cRev] || '').trim())) F(o.linha, 'operacoes', `operação "${o.id}" é R3: a reversão é documentada, nunca "n/a"`);
  }

  // As duas suítes, com o nome que sai do ID e declarando a classe e o ID da ficha.
  const suiteEsperada = `test/evals/test-eval-${idArquivo.toLowerCase().replace(/_/g, '-')}.js`;
  const suite = semCrase(campo('Suíte de avaliação'));
  if (suite !== suiteEsperada) {
    F(linhaDe('Suíte de avaliação'), 'suite', `Suíte de avaliação é "${suite}" e o ID ${idArquivo} pede "${suiteEsperada}"`);
  } else {
    for (const arqSuite of [suiteEsperada, suiteEsperada.replace(/\.js$/, '-modelo.js')]) {
      const p = path.join(ROOT, arqSuite);
      if (!fs.existsSync(p) || !fs.statSync(p).isFile()) { F(linhaDe('Suíte de avaliação'), 'suite', `suíte de avaliação não existe: ${arqSuite}`); continue; }
      const fonte = fs.readFileSync(p, 'utf8');
      const mClasse = /\bclasse:\s*['"]([^'"]*)['"]/.exec(fonte);
      const mCap = /\bcapacidade:\s*['"]([^'"]*)['"]/.exec(fonte);
      if (!mClasse || mClasse[1] !== classe) F(linhaDe('Suíte de avaliação'), 'suite', `${arqSuite} declara classe "${mClasse ? mClasse[1] : 'ausente'}" e a ficha é ${classe} — os pisos da suíte saem da classe`);
      if (!mCap || mCap[1] !== idArquivo) F(linhaDe('Suíte de avaliação'), 'suite', `${arqSuite} declara capacidade "${mCap ? mCap[1] : 'ausente'}" e a ficha é ${idArquivo}`);
    }
  }

  // Modelo pinado.
  for (const r of linhasModelo) {
    const v = cVer === -1 ? '' : (r.celulas[cVer] || '').trim();
    if (vazio(v) || /latest/i.test(v)) F(r.linha, 'modelo-pinado', `modelo "${r.celulas[cMod]}" sem versão pinada`);
    if (cPar === -1 || vazio(r.celulas[cPar])) F(r.linha, 'modelo-pinado', `modelo "${r.celulas[cMod]}" sem parâmetros declarados (default do provedor também se declara)`);
  }

  // Prompts.
  const pr = tabelaUnica('5');
  const cPrompt = pr.col('prompt'), cVersao = pr.col('versao');
  const prompts = [];
  if (cPrompt === -1 || cVersao === -1 || !pr.linhas.length) {
    F(f.inicioDe('5'), 'prompts', 'seção 5 sem a tabela de prompts (colunas Prompt e Versão) ou sem nenhuma linha');
  } else {
    for (const r of pr.linhas) {
      const id = semCrase(r.celulas[cPrompt]);
      const m = /^v?(\d+)$/.exec(semCrase(r.celulas[cVersao]));
      if (!m) { F(r.linha, 'prompts', `prompt "${id}": a coluna Versão é uma versão por linha, "v<N>" (está "${r.celulas[cVersao]}")`); continue; }
      const nomeArq = `${id}.v${m[1]}.md`;
      if (!ctx.prompts.has(nomeArq)) F(r.linha, 'ficha-x-codigo', `prompt ${nomeArq} citado na ficha não existe em srv/ai/prompts/`);
      prompts.push(`${id}.v${m[1]}`);
    }
  }

  // Snapshot vigente × histórico × prompts e modelo.
  const snapshot = campo('Snapshot vigente') || '';
  const hist = tabelaUnica('10');
  const cSnap = hist.col('snapshot'), cHistPrompts = hist.col('prompts'), cHistModelo = hist.col('modelo');
  const linhasHist = cSnap === -1 ? [] : hist.linhas.filter((r) => /^S\d+$/.test(semCrase(r.celulas[cSnap])));
  const ids = linhasHist.map((r) => semCrase(r.celulas[cSnap]));
  if (!/^S\d+$/.test(snapshot)) {
    F(linhaDe('Snapshot vigente'), 'snapshot', `Snapshot vigente "${snapshot}" inválido — no ar, é S<n>`);
  } else if (!ids.length || ids[ids.length - 1] !== snapshot) {
    F(linhaDe('Snapshot vigente'), 'snapshot', `Snapshot vigente ${snapshot} não é a última linha do histórico da seção 10 (${ids[ids.length - 1] || 'vazio'})`);
  } else {
    // Mudou prompt ou modelo, é snapshot novo: o que as seções 4 e 5 dizem tem de estar na linha vigente.
    const vigente = linhasHist[linhasHist.length - 1];
    const celPrompts = cHistPrompts === -1 ? '' : semCrase(vigente.celulas[cHistPrompts]);
    const celModelo = cHistModelo === -1 ? '' : semCrase(vigente.celulas[cHistModelo]);
    for (const p of prompts) {
      if (!new RegExp(`(^|[^\\w.-])${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`).test(celPrompts)) F(vigente.linha, 'snapshot', `a seção 5 cita ${p} e a linha do snapshot vigente ${snapshot} não — prompt novo é snapshot novo`);
    }
    for (const r of linhasModelo) {
      const nome = semCrase(r.celulas[cMod]);
      const versao = cVer === -1 ? '' : semCrase(r.celulas[cVer]);
      if (!celModelo.includes(nome) || (versao && !celModelo.includes(versao))) F(vigente.linha, 'snapshot', `a seção 4 cita ${nome} ${versao} e a linha do snapshot vigente ${snapshot} não — modelo ou versão nova é snapshot novo`);
    }
  }
  for (let i = 1; i < ids.length; i++) {
    if (Number(ids[i].slice(1)) <= Number(ids[i - 1].slice(1))) F(f.inicioDe('10'), 'snapshot', `histórico de snapshots fora de ordem: ${ids[i - 1]} seguido de ${ids[i]}`);
  }

  // Última avaliação: a linha que a suíte de modelo real imprime, coerente por dentro.
  const aval = RE_AVALIACAO.exec(campo('Última avaliação') || '');
  if (!aval) {
    F(linhaDe('Última avaliação'), 'avaliacao', 'Última avaliação tem de ser a linha que a suíte de modelo real imprime: "AAAA-MM-DD — modelo real — N/M casos (P%) — limiar L% — snapshot Sn"');
  } else {
    const [, ano, mes, dia, n, m, p, limiar, snap] = aval;
    const data = new Date(Number(ano), Number(mes) - 1, Number(dia));
    if (data.getFullYear() !== Number(ano) || data.getMonth() !== Number(mes) - 1 || data.getDate() !== Number(dia)) F(linhaDe('Última avaliação'), 'avaliacao', `data ${ano}-${mes}-${dia} não existe`);
    if (Number(m) < 1 || Number(n) > Number(m)) F(linhaDe('Última avaliação'), 'avaliacao', `${n}/${m} casos não é uma contagem possível`);
    else if (pct(Number(n) / Number(m)) !== String(Number(p))) F(linhaDe('Última avaliação'), 'avaliacao', `${n}/${m} casos é ${pct(Number(n) / Number(m))}%, e a linha diz ${p}% — a linha não foi copiada da suíte`);
    if (snap !== snapshot) F(linhaDe('Última avaliação'), 'avaliacao', `a última avaliação é do snapshot ${snap}, e o vigente é ${snapshot} — reavalie o que está sendo servido`);
    if (Number(p) < Number(limiar)) F(linhaDe('Última avaliação'), 'avaliacao', `taxa ${p}% abaixo do limiar ${limiar}% — capacidade não pode estar em ${estado}`);
    const limiarDaFicha = f.campoDaSecao('6', 'Limiar');
    const mLimiar = limiarDaFicha ? /(\d+(?:\.\d+)?)\s*%/.exec(limiarDaFicha.valor) : null;
    if (!mLimiar) F(limiarDaFicha ? limiarDaFicha.linha : f.inicioDe('6'), 'avaliacao', 'seção 6 sem o Limiar em percentual ("**Limiar:** 90%")');
    else if (Number(mLimiar[1]) !== Number(limiar)) F(linhaDe('Última avaliação'), 'avaliacao', `a avaliação rodou com limiar ${limiar}%, e a seção 6 declara ${mLimiar[1]}%`);
  }

  // Dados persistidos.
  const dados = tabelaUnica('3.2');
  const cEnt = dados.col('entidade'), cDp = dados.col('dado pessoal'), cRet = dados.col('retencao');
  const linhasDados = cEnt === -1 ? [] : dados.linhas;
  if (!linhasDados.length) F(f.inicioDe('3.2'), 'dados', 'seção 3.2 sem entidades — toda capacidade persiste ao menos o registro de geração');
  for (const r of linhasDados) {
    if (cDp === -1 || !/^(sim|nao)\b.{3,}/.test(semAcento(r.celulas[cDp] || ''))) F(r.linha, 'dados', `${r.celulas[cEnt]}: coluna "Dado pessoal" é "sim — <anotação>" ou "não — <motivo>"`);
    if (cRet === -1 || vazio(r.celulas[cRet])) F(r.linha, 'dados', `${r.celulas[cEnt]}: sem retenção declarada`);
  }

  // Operação.
  for (const nome of ['Desligamento', 'Reversão', 'Orçamento', 'Amostra humana']) {
    const c = f.campoDaSecao('8', nome);
    if (!c || vazio(c.valor)) F(c ? c.linha : f.inicioDe('8'), 'operacao', `seção 8 sem "${nome}" preenchido`);
  }

  // Conformidade: LGPD e regulação de IA respondidas; nenhuma pergunta em aberto.
  const conf = tabelaUnica('9');
  const cRef = conf.col('referencia'), cRespConf = conf.col('resposta');
  if (cRef === -1 || cRespConf === -1) {
    F(f.inicioDe('9'), 'conformidade', 'seção 9 sem a tabela de conformidade (colunas Referência e Resposta)');
  } else {
    if (conf.linhas.some((r) => vazio(r.celulas[cRespConf]))) F(f.inicioDe('9'), 'conformidade', 'seção 9 com pergunta de conformidade sem resposta');
    for (const [rotulo, re] of [['LGPD', /lgpd/], ['regulação de IA', /regulacao/]]) {
      if (!conf.linhas.some((r) => re.test(semAcento(r.celulas[cRef] || '')))) F(f.inicioDe('9'), 'conformidade', `seção 9 sem a linha de ${rotulo}`);
    }
  }

  // Ficha × código: a operação existe como literal em srv/.
  for (const o of operacoes) {
    const achou = [`'${o.id}'`, `"${o.id}"`, `\`${o.id}\``].some((lit) => ctx.textoSrv.includes(lit));
    if (!achou) F(o.linha, 'ficha-x-codigo', `operação "${o.id}" não aparece como literal em srv/ — ficha e registry divergem`);
  }
}

// ── Prompts sob trava ────────────────────────────────────────────────────────

function sha(arquivo) {
  return crypto.createHash('sha256').update(lf(fs.readFileSync(arquivo, 'utf8')), 'utf8').digest('hex');
}

/** Tudo o que existe em srv/ai/prompts/, recursivo: só <id-do-prompt>.v<N>.md e a trava têm lugar ali. */
function listarPrompts(falhas) {
  const out = new Map();
  if (!fs.existsSync(DIR_PROMPTS)) return out;
  const andar = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { andar(p); continue; }
      const naRaiz = dir === DIR_PROMPTS;
      if (naRaiz && e.name === NOME_TRAVA) continue;
      if (naRaiz && RE_PROMPT.test(e.name)) { out.set(e.name, sha(p)); continue; }
      falhas.push({ arq: rel(p), linha: 1, regra: 'prompt-nome', msg: 'srv/ai/prompts/ só contém <id-do-prompt>.v<N>.md (id do prompt em minúsculas com hífen, sem subpasta) e a trava — arquivo fora do padrão fica fora da trava' });
    }
  };
  andar(DIR_PROMPTS);
  return out;
}

/** Devolve { prompts } ou null quando a trava não existe; trava que não se lê é falha. */
function lerTrava(falhas) {
  if (!fs.existsSync(LOCK)) return null;
  const ilegivel = (motivo) => { falhas.push({ arq: rel(LOCK), linha: 1, regra: 'trava', msg: `trava ilegível: ${motivo}` }); return {}; };
  let j;
  try { j = JSON.parse(semBom(fs.readFileSync(LOCK, 'utf8'))); } catch (e) { return ilegivel(e.message); }
  const p = j && j.prompts;
  if (!p || typeof p !== 'object' || Array.isArray(p)) return ilegivel('falta o objeto "prompts"');
  if (Object.values(p).some((h) => typeof h !== 'string' || !/^[0-9a-f]{64}$/.test(h))) return ilegivel('hash fora do formato sha256');
  return p;
}

function conferirTrava(prompts, trava, falhas) {
  const arqTrava = rel(LOCK);
  // Trava AUSENTE com prompt publicado é uma falha só, distinta de "prompt fora da trava": quem
  // automatiza o lint não pode responder a ela com --gen, que recriaria a trava aceitando o texto
  // que estiver no disco — alterado ou não. Repositório que já teve trava a recupera do controle
  // de versão; só o que nunca teve a cria com --gen (ai-capabilities §8.2, item 5).
  if (trava === null) {
    if (prompts.size > 0) falhas.push({ arq: arqTrava, linha: 1, regra: 'trava', msg: `trava ausente — ${prompts.size} prompt(s) publicado(s) sem ${NOME_TRAVA}. Se o repositório já a teve, recupere-a do controle de versão; só o repositório que nunca a teve a cria com \`npm run gen:ai\`, e o aviso de criação do zero fica no diff (ai-capabilities §8.2)` });
    return;
  }
  const t = trava;
  for (const [nome, hash] of prompts) {
    const arq = rel(path.join(DIR_PROMPTS, nome));
    if (!Object.hasOwn(t, nome)) falhas.push({ arq, linha: 1, regra: 'trava', msg: 'prompt fora da trava — rode `npm run gen:ai` para registrá-lo' });
    else if (t[nome] !== hash) {
      const m = RE_PROMPT.exec(nome);
      falhas.push({ arq, linha: 1, regra: 'prompt-imutavel', msg: `prompt publicado foi alterado — texto novo é ${m[1]}.v${Number(m[2]) + 1}.md, e o call site passa a apontá-lo (ai-capabilities §8.2)` });
    }
  }
  for (const nome of Object.keys(t)) {
    if (!prompts.has(nome)) falhas.push({ arq: arqTrava, linha: 1, regra: 'prompt-imutavel', msg: `prompt publicado ${nome} sumiu — a baixa é explícita: o arquivo e a linha dele na trava saem na mesma mudança (ai-capabilities §8.2)` });
  }
}

// ── Inventário gerado ────────────────────────────────────────────────────────

function gerarInventario(fichas) {
  const celula = (s) => String(s || '').replace(/\|/g, '\\|');
  const out = [];
  out.push('# Inventário de capacidades de IA');
  out.push('');
  out.push('Lista gerada das capacidades de IA do projeto, extraída do cabeçalho de cada ficha em `docs/ai/`.');
  out.push('');
  out.push(`> **${AVISO}.** Para atualizar, rode \`npm run gen:ai\`. O \`npm run lint:docs\` acusa defasagem.`);
  out.push('');
  out.push('| ID | Capacidade | Estado | Classe | Autonomia | Dono | Snapshot | Última avaliação | Ficha |');
  out.push('|---|---|---|---|---|---|---|---|---|');
  if (!fichas.length) out.push('| — | *(nenhuma capacidade de IA registrada)* | | | | | | | |');
  for (const f of fichas) {
    const c = f.campos;
    const aval = RE_AVALIACAO.exec(c['Última avaliação'] || '');
    const nomeArq = path.basename(f.arquivo);
    out.push(`| ${celula(c.ID)} | ${celula(f.nome)} | ${celula(c.Estado)} | ${celula(c['Classe de risco'])} | ${celula(c['Autonomia máxima'])} | ${celula(c.Dono)} | ${celula(c['Snapshot vigente'])} | ${aval ? `${aval[1]}-${aval[2]}-${aval[3]} — ${aval[6]}%` : 'nenhuma'} | [${nomeArq}](${nomeArq}) |`);
  }
  out.push('');
  out.push(`_${fichas.length} capacidade(s) registrada(s)._`);
  return out.join('\n') + '\n';
}

// ── Apoio ────────────────────────────────────────────────────────────────────

/** Há algum arquivo sob `dir`? `ignorar` é um caminho absoluto que não conta (a trava sozinha não é camada de IA). */
function temArquivo(dir, ignorar) {
  if (!fs.existsSync(dir)) return false;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isFile() && p !== ignorar) return true;
    if (e.isDirectory() && temArquivo(p, ignorar)) return true;
  }
  return false;
}

function lerSrv(dir, acc) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules') lerSrv(p, acc); continue; }
    if (/\.(js|ts|cds|json)$/.test(e.name)) acc.push(fs.readFileSync(p, 'utf8'));
  }
  return acc;
}

const imprimir = (falhas) => { for (const x of falhas) console.error(`  ${x.arq}:${x.linha} — [${x.regra}] ${x.msg}`); };

// ── Main ─────────────────────────────────────────────────────────────────────

function main() {
  const falhas = [];

  // Tudo em docs/ai/ que comece por "FICHA" é ficha — e ficha é arquivo FICHA_<ID>.md.
  const fichas = [];
  if (fs.existsSync(DIR_FICHAS)) {
    for (const e of fs.readdirSync(DIR_FICHAS, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      if (!/^ficha/i.test(e.name)) continue;
      if (!e.isFile() || !RE_FICHA.test(e.name)) {
        falhas.push({ arq: rel(path.join(DIR_FICHAS, e.name)), linha: 1, regra: 'ficha-nome', msg: 'ficha é um arquivo FICHA_<ID>.md, com ID em CAIXA_ALTA' });
        continue;
      }
      fichas.push(parseFicha(path.join(DIR_FICHAS, e.name)));
    }
  }

  const prompts = listarPrompts(falhas);
  const trava = lerTrava(falhas);

  if (GEN) {
    // Trava ilegível ou prompt mal nomeado: recusar. Regravar em cima de uma
    // trava que não se leu registraria como "novo" o que já estava publicado.
    if (falhas.length) {
      console.error(`${TAG} FAIL — --gen não roda sobre estado inválido:`);
      imprimir(falhas);
      return 1;
    }
    const atual = trava || {};
    const alterados = [...prompts].filter(([n, h]) => Object.hasOwn(atual, n) && atual[n] !== h).map(([n]) => n);
    if (alterados.length) {
      console.error(`${TAG} FAIL — --gen não regrava hash de prompt publicado: ${alterados.join(', ')}. Texto novo é versão nova.`);
      return 1;
    }
    const novos = [...prompts].filter(([n]) => !Object.hasOwn(atual, n));
    if (novos.length) {
      const prox = { ...atual };
      for (const [n, h] of novos) prox[n] = h;
      const ordenado = Object.fromEntries(Object.keys(prox).sort().map((k) => [k, prox[k]]));
      fs.writeFileSync(LOCK, JSON.stringify({ versao: 1, prompts: ordenado }, null, 2) + '\n', 'utf8');
      if (trava === null) {
        console.log(`${TAG} ATENÇÃO — trava CRIADA DO ZERO com ${novos.length} prompt(s). Se este repositório já tinha ${NOME_TRAVA}, isto regravou hashes publicados: a mudança aparece inteira no diff e precisa de justificativa.`);
      }
      console.log(`${TAG} trava atualizada — ${novos.length} prompt(s) registrado(s): ${novos.map(([n]) => n).join(', ')}`);
    }
    if (fs.existsSync(DIR_FICHAS)) {
      fs.writeFileSync(INVENTARIO, gerarInventario(fichas), 'utf8');
      console.log(`${TAG} docs/ai/INVENTARIO.md gravado (${fichas.length} capacidade(s)).`);
    }
    return 0;
  }

  conferirTrava(prompts, trava, falhas);

  const ctx = { prompts, textoSrv: lerSrv(DIR_SRV, []).join('\n') };
  for (const f of fichas) validarFicha(f, ctx, falhas);

  const camadaPresente = temArquivo(DIR_CAMADA) || temArquivo(DIR_PROMPTS, LOCK);
  if (camadaPresente && !fichas.length) {
    falhas.push({ arq: 'docs/ai', linha: 1, regra: 'camada-sem-ficha', msg: 'existe camada de IA (srv/lib/ai/ ou srv/ai/prompts/) e nenhuma ficha em docs/ai/ — toda capacidade nasce com ficha' });
  }

  if (fs.existsSync(DIR_FICHAS)) {
    const esperado = gerarInventario(fichas);
    const atual = fs.existsSync(INVENTARIO) ? lf(semBom(fs.readFileSync(INVENTARIO, 'utf8'))) : null;
    if (atual === null) falhas.push({ arq: rel(INVENTARIO), linha: 1, regra: 'inventario', msg: 'inventário ausente — rode `npm run gen:ai`' });
    else if (atual.replace(/\n+$/, '') !== esperado.replace(/\n+$/, '')) falhas.push({ arq: rel(INVENTARIO), linha: 1, regra: 'inventario', msg: 'inventário defasado em relação às fichas — rode `npm run gen:ai` e inclua o arquivo na mudança' });
  }

  if (falhas.length) {
    console.error(`${TAG} FAIL — ${falhas.length} problema(s) (AGENTS.md invariante 9; docs/standards/ai-capabilities.md):`);
    imprimir(falhas);
    console.error(`${TAG} A ficha descreve o que o código faz: corrija a ficha ou o código — nunca a guarda.`);
    return 1;
  }

  if (!fichas.length && !camadaPresente) {
    console.log(`${TAG} OK — nenhuma capacidade de IA registrada e nenhuma camada de IA no código.`);
  } else {
    console.log(`${TAG} OK — ${fichas.length} ficha(s) conferida(s), ${prompts.size} prompt(s) sob trava, inventário em dia.`);
  }
  return 0;
}

process.exit(main());
