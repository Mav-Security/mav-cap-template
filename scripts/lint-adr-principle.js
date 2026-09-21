#!/usr/bin/env node
'use strict';

/**
 * lint-adr-principle.js — ADR contém APENAS princípio lógico e arquitetural.
 *
 * PROBLEMA QUE ESTE LINT RESOLVE
 * ------------------------------
 * A norma (AGENTS.md, invariante "ADR é princípio") existia só em prosa e o
 * defeito continuou reincidindo: ADRs novas nasciam ancoradas em "processos
 * vivos" — estado do projeto, medições datadas, arquivo:linha, artefatos de
 * PLAN — virando "o sumário de um PLAN" (defeito nomeado pelo operador).
 * Prosa não segura reincidência; gate executável segura. Este lint torna a
 * norma mecânica: roda dentro de `npm run lint:docs` (portanto em TODO fluxo
 * de /new-adr, /new-plan, /run-prompt e no CI) e reprova o build nomeando
 * arquivo:linha, detector e trecho.
 *
 * CONTRATO
 * --------
 * - Varre `docs/architecture/adr/ADR-*.md` (só o diretório ativo; `archived/`
 *   é histórico e fica fora).
 * - ALLOWLIST CONGELADA: ADRs de número <= GRANDFATHER_MAX nasceram antes da
 *   norma endurecida e têm corpo imutável (Aceitas) — são puladas e contadas
 *   no resumo. A lista NUNCA cresce: ADR nova é sempre verificada.
 * - Seções EXEMPTAS por contrato: `## Status` (a data é metadado de ciclo de
 *   vida) e `## Observações` (adendos datados são o mecanismo oficial de
 *   ADR aceita — README §4).
 * - Detectores (o que NÃO pode existir no corpo de uma ADR):
 *     data de calendário; âncora arquivo:linha; artefato de processo
 *     (PLAN_/PROMPT_/DT-/TC-/docs/work/temp/healthcheck/levantamento);
 *     linguagem temporal ("hoje", "atualmente", "estado atual", "passa a
 *     ser", "antes … agora", família de "medição", "corpus");
 *     nome de ambiente vivo (DEV/PRD/HML em maiúsculas).
 *   Falso positivo legítimo = o texto pertence ao PLAN, não à ADR — mover é
 *   exatamente o remédio; não afrouxar o detector.
 * - Referenciar OUTRA ADR é permitido (princípio referencia princípio) e não
 *   dispara nenhum detector.
 * - EXCEÇÃO ÚNICA: ADR cujo OBJETO é a própria metodologia (ADR_DE_PROCESSO)
 *   é isenta SÓ do detector de artefato-de-processo — lá esses nomes são o
 *   vocabulário que a decisão cria, não ancoragem. Os demais detectores valem.
 * - Saída: 0 = OK (resumo de 1 linha); 1 = FAIL listando cada ocorrência.
 * - Node puro, sem dependências, portável Windows/Linux.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ADR_DIR = path.join(ROOT, 'docs', 'architecture', 'adr');

// ZERADA em 2026-08-21: todos os ADRs foram normalizados para a forma nova, então
// nenhum é isento por antiguidade. O mecanismo permanece porque um repositório
// instanciado deste template pode herdar ADRs pré-norma; NUNCA aumentar este
// número para acomodar ADR nova — o remédio é normalizar o documento.
const GRANDFATHER_MAX = 0;
// Invariante de agente que esta checagem executa (mensagem de erro).
const INVARIANTE = 'AGENTS.md 7b — "ADR contém APENAS o princípio lógico e arquitetural"';

const SECOES_EXEMPTAS = /^(status|observa)/i;

/**
 * EXCEÇÃO ÚNICA E ESTREITA — ADR cujo OBJETO é a própria metodologia.
 *
 * Nela, `docs/work/`, `PLAN_<X>`, `DT-...` não são ancoragem em processo alheio:
 * são o VOCABULÁRIO que a decisão cria e define — atemporal como qualquer outro
 * nome de contrato. Isentar aqui é reconhecer o objeto do documento, não
 * afrouxar a norma: os demais detectores (data, âncora de código, linguagem
 * temporal, ambiente) continuam valendo integralmente para estes arquivos, e a
 * lista não cresce sem que o novo arquivo tenha, também ele, a metodologia por
 * objeto.
 */
const ADR_DE_PROCESSO = new Set(['ADR-0001-metodologia-plan-prompt-dt.md']);
const DETECTOR_ISENTO_EM_ADR_DE_PROCESSO = 'artefato-de-processo';

const DETECTORES = [
  {
    id: 'data-de-calendario',
    re: /\b20\d{2}(?:-\d{2}(?:-\d{2})?)?\b/,
    dica: 'data/ano no corpo — fato datado pertence ao PLAN que materializa a ADR',
  },
  {
    id: 'ancora-arquivo-linha',
    re: /[\w./-]+\.(?:js|ts|cds|json|ya?ml|md|xml|http|properties)(?::\d+|#L\d+)/i,
    dica: 'âncora de código (arquivo:linha) — localização viva pertence ao PLAN',
  },
  {
    id: 'artefato-de-processo',
    re: /\b(?:PLAN|PROMPT)_[A-Z0-9_]+|\bDT-[A-Z][A-Z0-9-]*\b|\bTC-[A-Z0-9]+-\d+\b|docs\/work\/|(?:^|[\s(`])temp\/|\bhealthcheck\b|\blevantamento\b|\bmaster §/i,
    dica: 'referência a artefato de processo (PLAN/PROMPT/DT/TC/levantamento) — ADR não conhece o processo que a materializa',
  },
  {
    id: 'linguagem-temporal',
    re: /\bhoje\b|\batualmente\b|\bestado atual\b|\bna data d[ae]\b|\bpassa(?:m)? a ser\b|\bdeixa(?:m)? de ser\b|\bantes\b.{0,50}\bagora\b|\bmedi[çc][ãa]o\b|\bmedi[çc]ões\b|\bfoi medid|\bmedid[oa] (?:em|no|na)\b|\bmedimos\b|\bcorpus\b|\bvalidad[oa]s? em produção\b/i,
    dica: 'linguagem temporal/medição — a ADR declara o princípio; a foto do momento vive no PLAN',
  },
  {
    id: 'ambiente-vivo',
    re: /\b(?:DEV|PRD|HML)\b/,
    dica: 'nome de ambiente vivo — infraestrutura de momento pertence ao PLAN/runbook',
  },
];

function main() {
  if (!fs.existsSync(ADR_DIR)) {
    console.log('[lint:adr-principle] OK — sem diretório de ADRs.');
    return 0;
  }

  const arquivos = fs.readdirSync(ADR_DIR, { withFileTypes: true })
    .filter((e) => e.isFile() && /^ADR-\d{4}-.*\.md$/.test(e.name))
    .map((e) => e.name)
    .sort();

  const falhas = [];
  let verificadas = 0;
  let herdadas = 0;

  for (const nome of arquivos) {
    const numero = Number(/^ADR-(\d{4})-/.exec(nome)[1]);
    if (numero <= GRANDFATHER_MAX) { herdadas++; continue; }
    verificadas++;

    const linhas = fs.readFileSync(path.join(ADR_DIR, nome), 'utf8').split(/\r?\n/);
    let secao = '(preâmbulo)';
    linhas.forEach((linha, i) => {
      const h = /^##\s+(.+)/.exec(linha);
      if (h) { secao = h[1].trim(); return; }
      if (SECOES_EXEMPTAS.test(secao)) return;
      for (const d of DETECTORES) {
        if (d.id === DETECTOR_ISENTO_EM_ADR_DE_PROCESSO && ADR_DE_PROCESSO.has(nome)) continue;
        const m = d.re.exec(linha);
        if (m) {
          falhas.push(`  docs/architecture/adr/${nome}:${i + 1} — [${d.id}] "${m[0]}" — ${d.dica}`);
        }
      }
    });
  }

  if (falhas.length) {
    console.error(`[lint:adr-principle] FAIL — ${falhas.length} ocorrência(s) violando ${INVARIANTE}:`);
    for (const f of falhas) console.error(f);
    console.error('[lint:adr-principle] O remédio é MOVER o conteúdo para o PLAN que materializa a ADR — nunca afrouxar o detector.');
    return 1;
  }

  console.log(`[lint:adr-principle] OK — ${verificadas} ADR(s) verificadas como princípio puro (${herdadas} pré-norma puladas, allowlist congelada <= ${String(GRANDFATHER_MAX).padStart(4, '0')}).`);
  return 0;
}

process.exit(main());
