#!/usr/bin/env node
'use strict';

/**
 * lint-regra-uma-sede.js — uma regra normativa tem UMA sede.
 *
 * PROBLEMA QUE ESTE LINT RESOLVE
 * ------------------------------
 * Duas cópias vigentes da mesma regra não são redundância inofensiva: são
 * ambiguidade sobre qual manda, e divergem na primeira correção que alcança
 * só uma delas. A norma (README de ADRs §6.1, regra 4: "grep no acervo antes
 * de escrever regra numerada; se existe, referencie a sede") era a única das
 * cinco regras de economia de contexto sem gate executável — e foi violada
 * exatamente por quem a conhecia. Prosa não segura reincidência.
 *
 * O QUE É "REGRA" AQUI (definição mecânica, não semântica)
 * ---------------------------------------------------------
 * Item de lista ou parágrafo que começa com um lead em negrito — é a forma
 * com que este acervo escreve norma (`11. **Nada sem consumidor...**`,
 * `- **Uma regra tem UMA sede.**`). O lint NÃO entende paráfrase: pega cópia
 * e quase-cópia. Reenunciação com outras palavras continua sendo julgamento
 * de revisão — o grep manual que a regra 4 manda fazer.
 *
 * O QUE É DUPLICATA
 * -----------------
 * Duas regras em documentos DIFERENTES do corpus que satisfaçam um dos dois:
 *   (a) lead normalizado idêntico, com >= LEAD_MIN_TOKENS palavras de conteúdo
 *       (rótulos como "Descrição:" e "Motivo da rejeição:" ficam abaixo do piso
 *       de propósito — aparecem em toda ADR e não são regra);
 *   (b) Jaccard >= JACCARD_MIN entre os conjuntos de palavras de conteúdo do
 *       item inteiro (lead + corpo), com >= ITEM_MIN_TOKENS em cada lado.
 *
 * O QUE NÃO É DUPLICATA (isenções, todas mecânicas)
 * --------------------------------------------------
 *   - o item REFERENCIA a sede: link markdown para o outro documento, menção
 *     ao nome-base dele (`cap-backend`, `PROMPT_GUIDE`, `ADR-0024`) ou
 *     `invariante N` quando o outro documento é o AGENTS.md. Referenciar é
 *     exatamente o que a regra 4 pede no lugar de reenunciar;
 *   - as duas ocorrências estão no MESMO arquivo (repetição interna é outro
 *     problema, não este);
 *   - par listado em ALLOWLIST, com motivo.
 *
 * CORPUS (só documentos vivos e normativos)
 * -----------------------------------------
 * AGENTS.md, docs/ONBOARDING.md, docs/standards/*.md, docs/process/*.md,
 * docs/architecture/OVERVIEW.md, docs/architecture/adr/{ADR-*.md,README.md},
 * docs/<área>/{README.md,guide.md}.
 * Fora, e por quê: docs/work/** (PLAN/PROMPT são artefato, e restatam
 * premissas por desenho), adr/archived/** e work/done/** (arquivo),
 * docs/process/templates/** (esqueleto copiável — espelhar o guia é a função
 * dele), docs/process/CHANGELOG.md (história cita regras), docs/INDEX.md
 * (gerado), docs/business/** (não é norma), runbooks individuais
 * (procedimento, não norma).
 *
 * CONTRATO
 * --------
 *   node scripts/lint-regra-uma-sede.js            # corpus real; exit 0/1
 *   node scripts/lint-regra-uma-sede.js --root D   # outra raiz (o teste usa)
 *   node scripts/lint-regra-uma-sede.js --report   # top pares por Jaccard,
 *                                                  # abaixo do limiar inclusive
 *                                                  # (calibração; nunca falha)
 * Roda dentro de `npm run lint:docs`. Em falso positivo o remédio é
 * REFERENCIAR a sede no item (link ou `invariante N`) ou, se o texto é mesmo
 * a mesma regra, apagar a cópia — nunca afrouxar o limiar.
 */

const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const iRoot = args.indexOf('--root');
const ROOT = iRoot !== -1 && args[iRoot + 1] ? path.resolve(args[iRoot + 1]) : path.resolve(__dirname, '..');
const REPORT = args.includes('--report');

const LEAD_MIN_TOKENS = 4;
const ITEM_MIN_TOKENS = 8;
const JACCARD_MIN = 0.75;      // item inteiro parecido = duplicata, mesmo com lead diferente
const JACCARD_LEAD_MIN = 0.5;  // lead idêntico só conta se o corpo também se parece

/** Pares aceitos com motivo. Chave: `arquivoA::arquivoB::leadNormalizado`. */
const ALLOWLIST = new Map([
  // (vazio — toda entrada nova precisa de motivo aqui)
]);

// Palavras sem carga normativa. Negações ficam FORA da lista de propósito:
// "nunca", "não", "sem", "só" mudam o sentido de uma regra.
const STOPWORDS = new Set(('a o os as um uma uns umas de do da dos das em no na nos nas ao aos à às por para com que se e ou ' +
  'é são foi ser está estão ele ela eles elas isso isto este esta esse essa aquele aquela seu sua seus suas ' +
  'mais como quando onde qual quais cada todo toda todos todas outro outra até já também entre sobre antes depois ' +
  'the of and to in is are be it this that for with as by or an at').split(/\s+/));

// ── Corpus ───────────────────────────────────────────────────────────────────

function corpus(root) {
  const out = [];
  const add = (rel) => { const p = path.join(root, rel); if (fs.existsSync(p) && fs.statSync(p).isFile()) out.push(rel.replace(/\\/g, '/')); };
  const addDir = (relDir, filtro) => {
    const d = path.join(root, relDir);
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.isFile() && e.name.endsWith('.md') && filtro(e.name)) add(path.join(relDir, e.name));
    }
  };
  add('AGENTS.md');
  add('docs/ONBOARDING.md');
  add('docs/architecture/OVERVIEW.md');
  addDir('docs/standards', () => true);
  addDir('docs/process', (n) => n !== 'CHANGELOG.md');
  addDir('docs/architecture/adr', (n) => /^ADR-\d{4}-.*\.md$/.test(n) || n === 'README.md');
  const docs = path.join(root, 'docs');
  if (fs.existsSync(docs)) {
    for (const e of fs.readdirSync(docs, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name === 'work' || e.name === 'business') continue;
      add(path.join('docs', e.name, 'README.md'));
      add(path.join('docs', e.name, 'guide.md'));
    }
  }
  return [...new Set(out)].sort();
}

// ── Extração de regras ───────────────────────────────────────────────────────

const RE_ITEM = /^(\s*)(?:[-*]|\d+[a-c]?\.)\s+\*\*(.+?)\*\*\s*(.*)$/;
const RE_PARA = /^\*\*(.+?)\*\*\s*(.*)$/;
const RE_NOVO_BLOCO = /^(\s*(?:[-*]|\d+[a-c]?\.)\s+|#{1,6}\s|\||```|>)/;

// Seções de ADR que registram ciclo de vida, não norma: `## Status` e
// `## Observações` (adendos datados, idênticos por construção em toda ADR
// normalizada no mesmo ato). Mesmo recorte do lint-adr-principle.
const SECOES_EXEMPTAS = /^(status|observa)/i;
// Lead que é só data/número é carimbo de adendo, nunca regra.
const RE_LEAD_CARIMBO = /^[\d\s\-./:]+$/;

function extrair(rel, texto) {
  const linhas = texto.split(/\r?\n/);
  const regras = [];
  let emCodigo = false;
  let secao = '';
  for (let i = 0; i < linhas.length; i++) {
    const l = linhas[i];
    if (/^\s*```/.test(l)) { emCodigo = !emCodigo; continue; }
    if (emCodigo) continue;
    const h = /^##\s+(.+)/.exec(l);
    if (h) { secao = h[1].trim(); continue; }
    if (SECOES_EXEMPTAS.test(secao)) continue;
    const m = RE_ITEM.exec(l) || RE_PARA.exec(l);
    if (!m) continue;
    const lead = m[m.length - 2];
    if (RE_LEAD_CARIMBO.test(lead)) continue;
    let corpo = m[m.length - 1];
    // continuação: linhas seguintes até linha em branco ou novo bloco
    let j = i + 1;
    while (j < linhas.length && linhas[j].trim() !== '' && !RE_NOVO_BLOCO.test(linhas[j])) {
      corpo += ' ' + linhas[j].trim(); j++;
    }
    regras.push({ arquivo: rel, linha: i + 1, lead, corpo, bruto: lead + ' ' + corpo });
  }
  return regras;
}

// ── Normalização ─────────────────────────────────────────────────────────────

function tokens(s) {
  const semLinks = s.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/https?:\/\/\S+/g, ' ');
  const plano = semLinks.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[`*_~>#]/g, ' ').replace(/[^a-z0-9\s-]/g, ' ');
  return plano.split(/\s+/).filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

function jaccard(a, b) {
  const A = new Set(a), B = new Set(b);
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  const uni = A.size + B.size - inter;
  return uni ? inter / uni : 0;
}

// ── Isenção por referência ───────────────────────────────────────────────────

function referencia(item, outroArquivo) {
  const t = item.bruto;
  const base = path.basename(outroArquivo, '.md');
  // Menção por PALAVRA INTEIRA e nome com >= 3 caracteres: `includes` puro
  // fazia um arquivo `x.md` isentar qualquer item que contivesse a letra "x"
  // ("exato") — pego por teste, não pelo corpus, cujos nomes são longos.
  if (base.length >= 3) {
    const esc = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(^|[^\\w-])${esc}(\\.md)?(?![\\w-])`, 'i').test(t)) return true; // "cap-backend §4", "ADR-0024", "AGENTS.md"
  }
  if (/AGENTS\.md$/.test(outroArquivo) && /invariante\s+\d+[a-c]?/i.test(t)) return true;
  const dirItem = path.posix.dirname(item.arquivo);
  const re = /\]\(([^)#]+)(?:#[^)]*)?\)/g;
  let m;
  while ((m = re.exec(t)) !== null) {
    const alvo = path.posix.normalize(path.posix.join(dirItem, m[1]));
    if (alvo === outroArquivo) return true;
  }
  return false;
}

// ── Verificação (pura) ───────────────────────────────────────────────────────

function verificar(regras) {
  const pares = [];
  const enriquecidas = regras.map((r) => ({
    ...r,
    leadTok: tokens(r.lead),
    itemTok: tokens(r.bruto),
  }));
  for (let i = 0; i < enriquecidas.length; i++) {
    for (let j = i + 1; j < enriquecidas.length; j++) {
      const A = enriquecidas[i], B = enriquecidas[j];
      if (A.arquivo === B.arquivo) continue;
      const jac = (A.itemTok.length >= ITEM_MIN_TOKENS && B.itemTok.length >= ITEM_MIN_TOKENS)
        ? jaccard(A.itemTok, B.itemTok) : 0;
      // Lead idêntico só é duplicata se o CORPO também se parece: rótulo de
      // seção repetido por convenção ("Escopo — onde a decisão NÃO vale:") tem
      // lead igual e corpos sem relação — não é regra copiada.
      const leadIgual = A.leadTok.length >= LEAD_MIN_TOKENS &&
        A.leadTok.join(' ') === B.leadTok.join(' ') && jac >= JACCARD_LEAD_MIN;
      const duplicata = leadIgual || jac >= JACCARD_MIN;
      const ref = referencia(A, B.arquivo) || referencia(B, A.arquivo);
      const chave = `${A.arquivo}::${B.arquivo}::${A.leadTok.join(' ')}`;
      pares.push({ A, B, jac, leadIgual, duplicata, ref, allow: ALLOWLIST.has(chave), chave });
    }
  }
  const falhas = pares.filter((p) => p.duplicata && !p.ref && !p.allow);
  return { pares, falhas, total: regras.length };
}

// ── Main ─────────────────────────────────────────────────────────────────────

function main() {
  const arquivos = corpus(ROOT);
  if (!arquivos.length) {
    console.log('[lint:regra-uma-sede] OK — corpus vazio (nenhum documento normativo na raiz).');
    return 0;
  }
  const regras = [];
  for (const rel of arquivos) regras.push(...extrair(rel, fs.readFileSync(path.join(ROOT, rel), 'utf8')));
  const { pares, falhas, total } = verificar(regras);

  if (REPORT) {
    const top = pares.filter((p) => p.jac > 0 || p.leadIgual).sort((a, b) => b.jac - a.jac).slice(0, 25);
    console.log(`[lint:regra-uma-sede] --report — ${total} regra(s) em ${arquivos.length} documento(s); top pares por Jaccard:`);
    for (const p of top) {
      const tag = p.duplicata ? (p.ref ? 'DUP+ref' : p.allow ? 'DUP+allow' : 'DUP     ') : '        ';
      console.log(`  ${p.jac.toFixed(2)} ${p.leadIgual ? 'L' : ' '} ${tag}  ${p.A.arquivo}:${p.A.linha} ↔ ${p.B.arquivo}:${p.B.linha}  "${p.A.lead.slice(0, 60)}"`);
    }
    return 0;
  }

  if (falhas.length) {
    console.error(`[lint:regra-uma-sede] FAIL — ${falhas.length} regra(s) reenunciada(s) em dois documentos sem referência à sede (README de ADRs §6.1, regra 4):`);
    for (const p of falhas) {
      console.error(`  ${p.A.arquivo}:${p.A.linha} ↔ ${p.B.arquivo}:${p.B.linha} — "${p.A.lead.slice(0, 70)}" (${p.leadIgual ? 'lead idêntico' : 'Jaccard ' + p.jac.toFixed(2)})`);
    }
    console.error('[lint:regra-uma-sede] O remédio é REFERENCIAR a sede no item (link ou `invariante N`) ou apagar a cópia — nunca afrouxar o limiar.');
    return 1;
  }
  console.log(`[lint:regra-uma-sede] OK — ${total} regra(s) em ${arquivos.length} documento(s); nenhuma reenunciada sem referência à sede.`);
  return 0;
}

process.exit(main());
