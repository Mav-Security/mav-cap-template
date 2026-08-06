# Dívidas Represadas — trabalho deliberadamente adiado por gatilho externo

Recorte das DTs cuja execução hoje seria prematura ou impossível, cada uma com a condição de disparo conferível que a destrava.

> **Isto NÃO é backlog.** Nada aqui deve ser "pego para fazer". Cada entrada é uma DT **real e aberta** cuja execução depende de uma condição do mundo (escala, carga, GA, piloto, demanda de cliente, versão de terceiro) que ainda não aconteceu. A única ação correta sobre este arquivo é **conferir os gatilhos periodicamente** — e, quando um disparar, mover a DT de volta para [`DIVIDAS_PENDENTES.md`](./DIVIDAS_PENDENTES.md).

**Registro canônico:** cada DT daqui continua existindo em [`DIVIDA_TECNICA_CONSOLIDADA.md`](./DIVIDA_TECNICA_CONSOLIDADA.md), marcada `[⏸️ represada]`. Este arquivo é um **recorte por gatilho**, não uma segunda fonte de verdade. Regras completas: [`../process/DT_GUIDE.md`](../process/DT_GUIDE.md) (gatilhos conferíveis na §5).

**Como usar este arquivo:**

1. **Cadência:** conferir os gatilhos na virada de marcos (fim de ciclo longo, pré-deploy grande, decisão de release) — não a cada semana. Gatilho que o sistema produz sozinho precisa de **data de reconferência**, não de espera passiva.
2. **Ao registrar:** todo gatilho precisa ser **conferível** — uma query, um número medível ou um evento datado. Se o número veio da própria DT, marque **VERIFICÁVEL**; se foi derivado do texto, marque **(limiar proposto)**.
3. **Quando um gatilho disparar:** mover a linha para `DIVIDAS_PENDENTES.md` na faixa de severidade correta e remover o marcador `[⏸️ represada]` da CONSOLIDADA. **Não** apagar daqui sem registrar lá.
4. **Conforme o volume crescer:** agrupar as entradas por classe de gatilho (volume/escala, carga de infra, demanda de cliente, dependência de terceiro, regra de N consumidores, maturação em runtime) e manter no topo um **painel de conferência** com as queries/comandos que destravam a maioria.

---

## Registro — 0 DTs

| DT | Sev | Área | § origem | Condição de disparo |
|---|---|---|---|---|

*Registro vazio — nenhuma DT registrada até 2026-08-04.*

---

## O que este arquivo NÃO cobre

- **DTs bloqueadas por decisão** (o fix é conhecido, falta alguém escolher) → seção 2 de [`DIVIDAS_PENDENTES.md`](./DIVIDAS_PENDENTES.md), marcadas `⛔`. Elas destravam com uma conversa, não com um evento do mundo.
- **DTs acionáveis** → seção 1 de [`DIVIDAS_PENDENTES.md`](./DIVIDAS_PENDENTES.md).
- **DTs resolvidas** → [`../work/done/DIVIDA_TECNICA_RESOLVIDA.md`](../work/done/DIVIDA_TECNICA_RESOLVIDA.md).

> **Nota de honestidade editorial.** Represar não é resolver: separar estas entradas tira ruído da leitura de quem chega, **sem** transformar dívida em vitória — cada uma continua aberta e íntegra na CONSOLIDADA.
