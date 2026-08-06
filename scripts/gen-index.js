#!/usr/bin/env node
'use strict';

/**
 * gen-index.js — gera docs/INDEX.md a partir dos próprios documentos.
 *
 * PROBLEMA QUE ESTE SCRIPT RESOLVE
 * --------------------------------
 * Índice mantido à mão defasa em silêncio: documento novo não aparece,
 * documento renomeado vira link morto, e ninguém percebe até precisar dele.
 * Aqui o INDEX é um ARTEFATO GERADO. A fonte de verdade são os próprios
 * arquivos .md, que por convenção do repositório começam com `# Título`
 * seguido de um parágrafo-resumo de 1 frase. Este script extrai esse par,
 * agrupa por subpasta e reescreve o índice inteiro — a invariante
 * "INDEX espelha docs/" deixa de ser disciplina e vira código executável.
 *
 * CONTRATO
 * --------
 * - Varre docs/**\/*.md, EXCETO:
 *     docs/INDEX.md        (o próprio artefato gerado);
 *     docs/work/done/**    (histórico — vira UMA linha com a contagem).
 * - `node scripts/gen-index.js`         → (re)grava docs/INDEX.md.
 * - `node scripts/gen-index.js --check` → NÃO grava; sai 1 se o INDEX
 *   existente difere do que seria gerado. É o modo usado por
 *   `npm run lint:docs` e pelo CI.
 * - Saída: 0 = em dia/gravado; 1 = defasado ou erro.
 * - Node puro, sem dependências externas, portável Windows/Linux.
 *
 * TOLERÂNCIAS DECLARADAS
 * ----------------------
 * - Documento sem `# Título` entra com o nome do arquivo e gera aviso em
 *   stderr (não derruba o build — o defeito fica visível no próprio INDEX).
 * - Links markdown dentro do resumo são convertidos para texto puro: o
 *   resumo é copiado para o INDEX, onde a base dos links relativos muda,
 *   e um link copiado às cegas quebraria o lint-doc-links.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');
const INDEX_PATH = path.join(DOCS_DIR, 'INDEX.md');
const DONE_DIR = path.join(DOCS_DIR, 'work', 'done');

const AVISO = 'GERADO por scripts/gen-index.js — não editar à mão';

function fail(msg) {
  console.error(`[gen-index] FAIL — ${msg}`);
  process.exit(1);
}

/** Caminho relativo a docs/, sempre com barras '/' (o INDEX vive em docs/). */
function relDocs(file) {
  return path.relative(DOCS_DIR, file).split(path.sep).join('/');
}

/** Lista .md sob `dir`, podando docs/work/done/ e o próprio INDEX.md. */
function listMarkdown(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (path.resolve(full) === path.resolve(DONE_DIR)) continue; // linha única, tratada à parte
      out.push(...listMarkdown(full));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      if (path.resolve(full) === path.resolve(INDEX_PATH)) continue; // não indexa a si mesmo
      out.push(full);
    }
  }
  return out;
}

/** Conta .md (recursivo) sob `dir`; -1 se a pasta não existe. */
function countMarkdown(dir) {
  if (!fs.existsSync(dir)) return -1;
  let n = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) n += Math.max(0, countMarkdown(full));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) n += 1;
  }
  return n;
}

/** `[texto](alvo)` / `![alt](alvo)` → `texto` (resumo vira texto puro). */
function stripLinks(s) {
  return s.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1');
}

/**
 * Extrai o par título+resumo da convenção do repositório:
 * primeiro heading `# …` e, na sequência, a primeira linha não-vazia
 * (se essa linha for outro heading, o documento não tem resumo).
 */
function extractHeader(file) {
  const lines = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
  let title = null;
  let summary = null;
  let i = 0;
  for (; i < lines.length; i++) {
    const m = lines[i].match(/^#\s+(.+?)\s*$/);
    if (m) { title = m[1].trim(); i++; break; }
  }
  if (title !== null) {
    for (; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line === '') continue;
      if (line.startsWith('#')) break; // heading antes do resumo → sem resumo
      summary = stripLinks(line);
      break;
    }
  }
  return { title, summary };
}

function buildIndex() {
  const files = listMarkdown(DOCS_DIR)
    .sort((a, b) => (relDocs(a) < relDocs(b) ? -1 : 1));
  const warnings = [];

  // Agrupamento por subpasta (chave = pasta relativa a docs/, '.' = raiz).
  const groups = new Map();
  for (const file of files) {
    const rel = relDocs(file);
    const dir = path.posix.dirname(rel);
    const { title, summary } = extractHeader(file);
    if (!title) warnings.push(`${rel}: sem heading "# Título" — usando o nome do arquivo no índice.`);
    if (title && !summary) warnings.push(`${rel}: sem parágrafo-resumo na linha não-vazia após o título.`);
    const entry = `- [${title || path.posix.basename(rel)}](${rel}) — ${summary || '(sem resumo)'}`;
    if (!groups.has(dir)) groups.set(dir, []);
    groups.get(dir).push(entry);
  }

  // Seções ordenadas pelo rótulo da pasta (raiz `docs/` vem primeiro).
  const sections = [];
  for (const [dir, entries] of groups) {
    const label = dir === '.' ? 'docs/' : `docs/${dir}/`;
    sections.push({ label, lines: entries });
  }

  // docs/work/done/ — histórico: uma linha única com a contagem.
  const doneCount = countMarkdown(DONE_DIR);
  if (doneCount >= 0) {
    sections.push({
      label: 'docs/work/done/',
      lines: [
        `- [work/done/](work/done/) — ${doneCount} arquivo(s) concluído(s): ` +
        'pares PLAN/PROMPT arquivados e DTs resolvidas (histórico, não indexado individualmente).'
      ]
    });
  }
  sections.sort((a, b) => (a.label < b.label ? -1 : 1));

  const out = [];
  out.push('# Índice da documentação');
  out.push('');
  out.push('Mapa de toda a pasta `docs/`, agrupado por subpasta, com título e resumo extraídos automaticamente de cada documento.');
  out.push('');
  out.push(`> **${AVISO}.** Para atualizar, rode \`npm run gen:index\`. O CI acusa defasagem via \`npm run lint:docs\`.`);
  for (const section of sections) {
    out.push('');
    out.push(`## ${section.label}`);
    out.push('');
    out.push(...section.lines);
  }
  out.push('');
  out.push(`_${files.length} documento(s) indexado(s)${doneCount > 0 ? ` + ${doneCount} arquivado(s) em docs/work/done/` : ''}._`);

  return {
    content: out.join('\n') + '\n',
    warnings,
    nFiles: files.length,
    nDone: Math.max(0, doneCount)
  };
}

/** CRLF→LF e fim-de-arquivo canônico, para comparação estável entre SOs. */
function normalize(s) {
  return s.replace(/\r\n/g, '\n').replace(/\n+$/, '') + '\n';
}

function main() {
  if (!fs.existsSync(DOCS_DIR)) {
    fail('pasta docs/ não encontrada — o script espera rodar na raiz do repositório (via npm run).');
  }
  const check = process.argv.includes('--check');
  const { content, warnings, nFiles, nDone } = buildIndex();
  for (const w of warnings) console.error(`[gen-index] aviso — ${w}`);

  if (check) {
    let current = null;
    try { current = fs.readFileSync(INDEX_PATH, 'utf8'); } catch (_e) { /* ausente */ }
    if (current === null) {
      fail('docs/INDEX.md não existe. Rode `npm run gen:index` e inclua o arquivo gerado na mudança.');
    }
    if (normalize(current) !== normalize(content)) {
      fail('docs/INDEX.md está defasado em relação aos documentos. Rode `npm run gen:index` e inclua o arquivo atualizado na mudança.');
    }
    console.log(`[gen-index] OK — docs/INDEX.md em dia (${nFiles} documento(s) + ${nDone} em work/done/).`);
    return;
  }

  fs.writeFileSync(INDEX_PATH, content, 'utf8');
  console.log(`[gen-index] docs/INDEX.md gravado (${nFiles} documento(s) + ${nDone} em work/done/).`);
}

main();
