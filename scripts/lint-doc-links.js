#!/usr/bin/env node
'use strict';

/**
 * lint-doc-links.js — todo link markdown relativo precisa resolver.
 *
 * PROBLEMA QUE ESTE LINT RESOLVE
 * ------------------------------
 * Um link relativo quebrado é um documento que mente: aponta para um arquivo
 * movido, renomeado ou que nunca existiu, e o leitor (humano ou IA) só
 * descobre no clique. Este lint torna a convenção "todo link relativo
 * resolve" executável: roda no CI (`npm run lint:docs`) e qualquer link
 * morto derruba o build com `arquivo:linha` acionável.
 *
 * CONTRATO
 * --------
 * - Varre TODOS os .md do repositório, ignorando node_modules/, .git/,
 *   gen/, dist/ e mta_archives/ (artefatos de build, nunca fonte).
 * - Valida links inline `[texto](alvo)`, imagens `![alt](alvo)` e
 *   definições de referência `[ref]: alvo`.
 * - IGNORA (não são links de arquivo local):
 *     alvos com esquema — http://, https://, mailto:, tel:, data: etc.;
 *     âncoras puras — `#secao`.
 * - Em `arquivo.md#secao`, valida SÓ a existência do arquivo; a âncora em
 *   si não é verificada (limitação declarada, não escondida).
 * - FALHA também para: caminho absoluto (`/x`, `c:/x`) e alvo que resolve
 *   para FORA do repositório — a convenção exige links relativos internos.
 * - Trechos em code fence (```/~~~) e code spans (`…`) não contam: exemplo
 *   de link em bloco de código não é link.
 * - Saída: 0 = OK (resumo de 1 linha); 1 = FAIL listando arquivo:linha.
 * - Node puro, sem dependências externas, portável Windows/Linux.
 *
 * SEGUNDA CHECAGEM — ADR substituída fora do diretório ativo (invariante 7)
 * ------------------------------------------------------------------------
 * O eixo "link resolve" não enxerga ADR morta: link para um ADR substituído
 * que ficou em `docs/architecture/adr/` resolve normalmente. Sem esta guarda a
 * política do README §4 (arquivar no MESMO ato da marcação de Status) fica sem
 * call site executável e a próxima substituição recria o estado em silêncio.
 * Regra: ADR no diretório ATIVO cuja seção `## Status` diga `Substituída por`
 * derruba o build — o lugar dela é `adr/archived/`.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SKIP_DIRS = new Set(['node_modules', '.git', 'gen', 'dist', 'mta_archives']);

// `[texto](alvo)`, `![alt](alvo)`, com título opcional e alvo entre <>.
const INLINE_LINK_RE = /!?\[[^\]]*\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g;
// `[ref]: alvo` no início da linha (definição de link por referência).
const REF_DEF_RE = /^\s{0,3}\[[^\]]+\]:\s+(<[^>]+>|\S+)/;

function relRoot(file) {
  return path.relative(ROOT, file).split(path.sep).join('/');
}

function listMarkdown(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listMarkdown(full));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) out.push(full);
  }
  return out;
}

/** Extrai [{line, target}] de um .md, pulando code fences e code spans. */
function extractTargets(text) {
  const targets = [];
  let inFence = false;
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  lines.forEach((raw, idx) => {
    if (/^\s*(```|~~~)/.test(raw)) { inFence = !inFence; return; }
    if (inFence) return;
    // Code spans viram espaços (preserva colunas, elimina falsos links).
    const line = raw.replace(/`+[^`]*`+/g, (m) => ' '.repeat(m.length));
    let m;
    INLINE_LINK_RE.lastIndex = 0;
    while ((m = INLINE_LINK_RE.exec(line)) !== null) {
      targets.push({ line: idx + 1, target: unwrap(m[1]) });
    }
    const ref = line.match(REF_DEF_RE);
    if (ref) targets.push({ line: idx + 1, target: unwrap(ref[1]) });
  });
  return targets;
}

function unwrap(raw) {
  return raw.startsWith('<') && raw.endsWith('>') ? raw.slice(1, -1) : raw;
}

const ADR_DIR = path.join(ROOT, 'docs', 'architecture', 'adr');

/**
 * Invariante 7: ADR marcada como substituída não vive no diretório ativo.
 * Devolve a lista de infrações [{file, line}] — vazia quando tudo em ordem.
 * Só ADR-NNNN-*.md do primeiro nível: README/TEMPLATE são metadocumentos (a
 * frase "Substituída por" aparece neles como REGRA, não como status) e
 * `archived/` é justamente o destino correto.
 */
function checkArchivedAdrs() {
  if (!fs.existsSync(ADR_DIR)) return [];
  const offenders = [];
  for (const name of fs.readdirSync(ADR_DIR)) {
    if (!/^ADR-\d{4}-.*\.md$/.test(name)) continue;
    const file = path.join(ADR_DIR, name);
    const lines = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
    const start = lines.findIndex((l) => /^##\s+Status\b/i.test(l));
    if (start < 0) continue;
    for (let i = start + 1; i < lines.length && !/^##\s/.test(lines[i]); i++) {
      if (/Substitu[ií]d[ao]\s+por/i.test(lines[i])) {
        offenders.push({ file, line: i + 1 });
        break;
      }
    }
  }
  return offenders;
}

function main() {
  const files = listMarkdown(ROOT).sort((a, b) => (relRoot(a) < relRoot(b) ? -1 : 1));
  const broken = [];
  let checked = 0;
  let ignored = 0;

  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    for (const { line, target } of extractTargets(text)) {
      // Âncora pura dentro do próprio documento.
      if (target.startsWith('#')) { ignored++; continue; }
      // Caminho absoluto de drive Windows (c:/… ou C:\…) — proibido.
      if (/^[a-zA-Z]:[\\/]/.test(target)) {
        broken.push({ file, line, target, motivo: 'caminho absoluto — use link relativo' });
        continue;
      }
      // Qualquer esquema (http:, https:, mailto:, tel:, data:…) — fora do escopo.
      if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(target)) { ignored++; continue; }
      // Caminho absoluto POSIX — proibido pela convenção do repositório.
      if (target.startsWith('/')) {
        broken.push({ file, line, target, motivo: 'caminho absoluto — use link relativo' });
        continue;
      }

      // `arquivo.md#secao` → valida só a parte do arquivo.
      const filePart = target.split('#')[0];
      if (filePart === '') { ignored++; continue; }
      let decoded = filePart;
      try { decoded = decodeURIComponent(filePart); } catch (_e) { /* usa cru */ }

      checked++;
      const resolved = path.resolve(path.dirname(file), decoded);
      const outside = path.relative(ROOT, resolved).split(path.sep)[0] === '..';
      if (outside) {
        broken.push({ file, line, target, motivo: 'resolve para fora do repositório' });
      } else if (!fs.existsSync(resolved)) {
        broken.push({ file, line, target, motivo: 'alvo inexistente' });
      }
    }
  }

  if (broken.length > 0) {
    const nFiles = new Set(broken.map((b) => b.file)).size;
    console.error(`[lint:doc-links] FAIL — ${broken.length} link(s) quebrado(s) em ${nFiles} arquivo(s):`);
    for (const b of broken) {
      console.error(`    ${relRoot(b.file)}:${b.line} — ${b.target} (${b.motivo})`);
    }
    console.error('[lint:doc-links] corrija o alvo ou o link — todo link relativo precisa resolver a partir do arquivo que o contém.');
    process.exit(1);
  }

  const adrOffenders = checkArchivedAdrs();
  if (adrOffenders.length > 0) {
    console.error(`[lint:adr-archived] FAIL — ${adrOffenders.length} ADR substituída no diretório ativo:`);
    for (const o of adrOffenders) {
      console.error(`    ${relRoot(o.file)}:${o.line} — Status diz "Substituída por"; o lugar é docs/architecture/adr/archived/`);
    }
    console.error('[lint:adr-archived] arquive no MESMO ato da marcação de Status — os 4 passos em docs/architecture/adr/README.md §4.');
    process.exit(1);
  }

  console.log(`[lint:doc-links] OK — ${checked} link(s) relativo(s) válidos em ${files.length} arquivo(s) .md (${ignored} ignorado(s): esquema/âncora).`);
  console.log('[lint:adr-archived] OK — nenhuma ADR substituída no diretório ativo (invariante 7).');
}

main();
