# Runbooks operacionais

Contrato editorial dos runbooks: cada procedimento documenta sintoma, diagnóstico, ação e verificação com comandos concretos e output esperado.

## 1. O que é um runbook (e quando criar)

Runbook é o procedimento operacional para diagnosticar e corrigir um problema recorrente ou executar uma operação arriscada em ambiente real. Crie um runbook quando:

- um incidente foi resolvido e pode voltar a acontecer;
- uma operação de manutenção exige passos em ordem exata (migração, limpeza, rotação de credenciais);
- um PLAN identificou risco operacional que precisará de intervenção manual.

Arquitetura, contrato de API e pipeline de componentes **não** vivem aqui — vivem em [docs/architecture](../../architecture/OVERVIEW.md), [docs/api](../../api/guide.md) e [docs/runtime](../../runtime/guide.md); o runbook linka para eles.

## 2. Estrutura obrigatória de cada runbook

Quatro seções fixas — sintoma, diagnóstico, ação, verificação — precedidas de um cabeçalho curto. Esqueleto copiável:

```md
# <TEMA> — Runbook

**Componente:** <módulo/serviço afetado>
**Severidade típica:** <baixa | média | alta>
**Última revisão:** <AAAA-MM-DD>

## 1. Sintoma

O que se observa quando o problema ocorre (mensagem de erro, métrica, reclamação),
em termos que permitam reconhecer o caso sem ambiguidade.

## 2. Diagnóstico

Passos numerados para confirmar a causa. Cada passo tem:
- comando exato (copy-paste executável);
- output esperado no caso confirmado E no caso descartado.

## 3. Ação

Passos numerados de correção, com comando exato por passo.
Ação destrutiva (DELETE, restart, rotação) vem marcada com aviso e pré-condição.

## 4. Verificação

Como confirmar que o problema foi resolvido: comando + output esperado.
"Deve funcionar" não é verificação — exigir evidência observável.

## 5. Causa-raiz e prevenção (opcional)

Link para a correção definitiva (PLAN, dívida técnica, pitfall registrado).
```

## 3. Princípios

1. Todo comando é copiável e executável como está; placeholders entre `<>` são explicados na primeira ocorrência.
2. Todo passo de diagnóstico e de verificação tem output esperado concreto.
3. Runbook descreve o estado real do sistema — se o procedimento depende de comportamento planejado, ele não está pronto.
4. Conhecimento genérico descoberto durante um incidente (armadilha de framework, contrato de lib) vai para [docs/standards/pitfalls.md](../../standards/pitfalls.md); o runbook referencia.

## 4. Nomenclatura

- `<TEMA>_RUNBOOK.md` em SCREAMING_SNAKE_CASE (ex.: `LIMPEZA_FILA_RUNBOOK.md`).
- Sem espaços nem acentos no nome do arquivo.
- Um runbook por problema/operação; procedimentos que compartilham diagnóstico podem viver no mesmo arquivo com seções separadas.

## 5. Checklist de qualidade

- [ ] Sintoma permite reconhecer o caso sem ambiguidade.
- [ ] Cada passo de diagnóstico tem comando exato e output esperado.
- [ ] Ações destrutivas estão marcadas com aviso e pré-condição.
- [ ] A verificação exige evidência observável, não suposição.
- [ ] Links para arquitetura, API e pitfalls são relativos e resolvem.
- [ ] O documento pode ser lido isoladamente por uma IA.

## 6. Fontes normativas

- [`../../runtime/guide.md`](../../runtime/guide.md) — documentação dos componentes que os runbooks operam
- [`../../api/guide.md`](../../api/guide.md) — contratos de API referenciados em diagnósticos
- [`../../standards/pitfalls.md`](../../standards/pitfalls.md) — armadilhas conhecidas (destino do conhecimento genérico)
