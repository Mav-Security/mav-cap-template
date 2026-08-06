# ADR-0003 — PostgreSQL como banco de dados

O banco de produção é PostgreSQL no BTP, acessado pelo plugin oficial @cap-js/postgres; testes rodam com SQLite em memória.

## Contexto

Um serviço CAP em produção no BTP (Cloud Foundry) precisa de banco relacional persistente e gerenciado. O caminho-padrão da SAP é o HANA Cloud com HDI, mas o custo de uma instância HANA é desproporcional para produtos de pequeno e médio porte — a classe de produto para a qual este template existe. O BTP oferece PostgreSQL como serviço gerenciado (hyperscaler option), com custo muito inferior, e a família de plugins oficiais `@cap-js` dá suporte de primeira classe ao PostgreSQL: deploy de schema a partir do modelo CDS, pool de conexões configurável e integração transparente com o runtime CAP.

A experiência da MAV valida essa combinação em produção real com `@sap/cds` 9 e `@cap-js/postgres` 2, incluindo pool dimensionado para os limites de conexão do serviço e perfil de teste com SQLite em memória para a suíte rodar sem serviço externo.

## Decisão

Adotamos PostgreSQL como banco de produção de todo projeto instanciado deste template:

1. **Produção:** `cds.requires.db` com `kind: postgres` e `impl: @cap-js/postgres`, binding à instância PostgreSQL do BTP declarada no `mta.yaml`.
2. **Pool explícito no perfil `[production]`** — ponto de partida: `{ min: 0, max: 5, acquireTimeoutMillis: 10000 }`, ajustável por projeto conforme o plano do serviço e o número de instâncias da aplicação.
3. **Perfil `[test]`:** `@cap-js/sqlite` com `url: ":memory:"` — a suíte de testes de integração sobe sem infraestrutura externa (ver [testing.md](../../standards/testing.md)).
4. **Schema:** `db/schema.cds` é a fonte única do modelo; o deploy de schema usa `cds deploy --to postgres` (script `npm run deploy`), com scripts SQL de inicialização versionados quando o projeto precisar deles.
5. **Versões de referência** (geração 1.0.0 do template): `@sap/cds` ^9, `@cap-js/postgres` ^2, `@cap-js/sqlite` ^2 em dev — fixadas no `package.json` do esqueleto.

## Alternativas rejeitadas

### SAP HANA Cloud

- **Descrição:** Banco padrão do ecossistema CAP, com HDI e artefatos nativos.
- **Motivo da rejeição:** Custo de instância desproporcional ao porte dos produtos-alvo do template. Os recursos exclusivos (HDI, artefatos calculados nativos, integração analítica) não são requisito desses produtos; pagar por eles seria decisão de exceção, não de padrão — um projeto que precise de HANA deve registrar ADR próprio substituindo este.

### SQLite em produção

- **Descrição:** Levar o banco de desenvolvimento/teste para produção.
- **Motivo da rejeição:** Sem concorrência multiusuário nem alta disponibilidade adequadas; em Cloud Foundry o filesystem é efêmero, o que torna a persistência em arquivo inviável.

### Banco gerenciado fora do BTP (ex.: RDS contratado diretamente)

- **Descrição:** PostgreSQL em hyperscaler contratado fora da plataforma.
- **Motivo da rejeição:** Perde o binding nativo do BTP (injeção e rotação de credenciais via serviço), adiciona superfície de rede e segurança a gerenciar por fora e fragmenta a operação entre dois provedores.

## Consequências

### Positivas

- Custo de operação compatível com produtos de pequeno/médio porte.
- SQL padrão e ecossistema amplo de ferramentas e conhecimento PostgreSQL.
- Plugin oficial mantido pela SAP (`@cap-js/postgres`) — sem fork nem camada caseira de acesso.
- Suíte de testes rápida e autossuficiente com SQLite em memória.

### Negativas e custos aceitos

- O dialeto de produção difere do SQLite dos testes: certos comportamentos só se reproduzem contra PostgreSQL real — a porta de runtime do DoD (ADR-0001) cobre exatamente essa lacuna.
- SQL cru tem particularidades de adaptador (ex.: nomes de coluna retornados em minúsculas, contrato de retorno distinto para DML) — catalogadas em [pitfalls.md](../../standards/pitfalls.md) e normatizadas em [cap-backend.md](../../standards/cap-backend.md).
- Credenciais do serviço podem rotacionar em operações de plataforma (redeploy/rebind), exigindo reextração de ambiente em diagnósticos e túneis.
- Sem HDI: artefatos nativos HANA e integrações que os exigem ficam indisponíveis por padrão.

## Status

Aceita — 2026-08-04.
