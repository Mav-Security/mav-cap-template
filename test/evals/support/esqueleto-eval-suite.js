#!/usr/bin/env node
'use strict';

/**
 * ESQUELETO de suíte de avaliação de uma capacidade de IA.
 *
 * Este arquivo NÃO é executado pelo runner (o nome não começa com `test-`). A
 * skill /new-ai-capability o copia duas vezes e troca o que está marcado TROQUE:
 *
 *   test/evals/test-eval-<id>.js          MODO = 'duble'   roda sempre em `npm test` — Porta 2
 *   test/evals/test-eval-<id>-modelo.js   MODO = 'modelo'  opt-in, modelo real      — Porta 3
 *   test/evals/casos/<id>.jsonl           os casos (partir de support/casos-exemplo.jsonl)
 *
 * `<id>` é o ID da ficha em minúsculas, com hífen no lugar do sublinhado — a
 * guarda confere o nome. As duas suítes leem O MESMO arquivo de casos: a
 * primeira prova o perímetro (contexto, validação de plano, conferência de
 * referências, recusa, envelope quebrado), a segunda prova o comportamento do
 * modelo sobre os mesmos casos.
 *
 * Depois de copiar, substitua este bloco pelo cabeçalho da suíte — cenários
 * cobertos, comando de execução e pré-condições (docs/standards/testing.md §6).
 * Norma: docs/standards/ai-capabilities.md §7. Nenhum TROQUE pode sobrar.
 *
 *   node test/evals/test-eval-<id>.js
 *   AI_EVAL=1 node test/evals/test-eval-<id>-modelo.js
 */

const path = require('node:path');
const { avaliar, skipSeAusente } = require('./support/eval-harness');

// TROQUE: 'duble' na suíte de Porta 2, 'modelo' na suíte de Porta 3.
const MODO = 'duble';

// ── Pré-condição de AMBIENTE — só a suíte de modelo real tem ─────────────────
// Ausente, a suíte sai com 42 e o motivo aparece no sumário do `npm test`:
// SKIP declarado, nunca PASS disfarçado.
if (MODO === 'modelo') {
  // TROQUE: acrescente à lista as variáveis de credencial que a porta de modelo exige,
  // e diga na mensagem onde o projeto documenta como obtê-las.
  skipSeAusente(['AI_EVAL'], 'Para habilitar: AI_EVAL=1 mais as credenciais da porta de modelo no ambiente.');
}

// ── A capacidade sob avaliação ───────────────────────────────────────────────
// O ponto de entrada REAL — a mesma função que o handler chama. Avaliar uma
// cópia, ou um atalho que pula a montagem de contexto, mede outra coisa.
// O `require` fica no topo: módulo que não carrega derruba a suíte inteira,
// em vez de virar exceção dentro de cada caso.
// TROQUE: módulo e função da capacidade.
const capacidade = require(path.resolve(__dirname, '..', '..', 'srv', 'lib', 'ai', 'TROQUE-pelo-modulo.js')).TROQUE_pela_funcao;

// ── Dublê do transporte (modo 'duble') ───────────────────────────────────────
// O dublê RECUSA o que o serviço real recusa: toda recusa medida na plataforma
// é ensinada aqui, não só afirmada num caso (ai-capabilities §7.8). Para um caso
// afirmar sobre o que foi ENVIADO ao modelo, devolva o payload junto da saída.
async function transporteDublado(requisicao) {
  // TROQUE: uma resposta por operação, no MESMO shape do provedor (conteúdo,
  // os três contadores de consumo, motivo de término) — e as recusas medidas.
  throw new Error(`TROQUE: o dublê ainda não responde a requisição ${JSON.stringify(requisicao).slice(0, 80)}`);
}

async function alvo(entrada /* , { caso, amostra } */) {
  // Dependências entram por PARÂMETRO até a folha: transporte, banco, relógio.
  // Módulo que usa a dependência importada no topo do arquivo escapa do dublê.
  return capacidade(entrada, {
    transporte: MODO === 'duble' ? transporteDublado : undefined, // TROQUE: o seam real da porta de modelo
  });
}

// Pisos de casos e número de amostras saem da CLASSE (ai-capabilities §4.4): não
// os declare aqui. Para ficar abaixo do piso, o harness exige `minimos`/`amostras`
// mais `excecaoDePiso` nomeando o PLAN que justifica.
avaliar({
  capacidade: 'TROQUE_PELO_ID', // TROQUE: o ID da ficha em docs/ai/
  classe: 'TROQUE', // TROQUE: R1, R2 ou R3 — a classe de risco do cabeçalho da ficha
  modo: MODO,
  snapshot: 'TROQUE', // TROQUE: o snapshot que está sendo avaliado, S<n> (só conta em modo 'modelo')
  arquivoDeCasos: path.join(__dirname, 'casos', 'TROQUE-pelo-id.jsonl'), // TROQUE
  alvo,
  // Graders próprios da capacidade somam-se aos embutidos do harness. Avalie o
  // RESULTADO, não o caminho; o que dá para conferir por código é conferido por código.
  graders: {},
  limiar: 0, // TROQUE: o limiar declarado na seção 6 da ficha, em (0, 1]
});
