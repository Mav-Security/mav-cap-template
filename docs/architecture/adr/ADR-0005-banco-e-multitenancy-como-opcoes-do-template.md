# ADR-0005 — Banco de dados e multitenancy como opções do template, decididos por ADR do produto

O template não fixa um banco de dados único: banco e modelo de multitenancy são opções escolhidas na instanciação, e a decisão de cada produto vive em ADR do próprio produto.

## Contexto

Um golden path é o caminho opinativo e suportado para começar um sistema; ele precisa ser fiel ao que os produtos vivos de fato fazem, senão o caminho documentado e o caminho real divergem e o primeiro perde a confiança. Banco de dados e multitenancy são as duas decisões de plataforma que mais variam entre produtos do mesmo ecossistema: dependem de porte, de custo por instância, de requisito de isolamento por cliente e de recursos que só um dos bancos oferece.

Fixar um banco no template força a escolha de duas formas ruins: ou o produto que precisa de outro banco abandona o template nesse ponto e passa a carregar uma decisão que o template nega, ou o template é reescrito a cada produto. Um template que oferece as opções suportadas, com os artefatos de cada uma prontos e testados, e que exige do produto o registro da escolha, mantém o caminho único sem mentir sobre a diversidade real.

A tensão a conciliar é entre padrão e escolha: o template precisa continuar opinativo (um default, artefatos testados, nada "a definir") e ao mesmo tempo admitir mais de uma resposta certa.

Esta decisão substitui a [ADR-0003](ADR-0003-postgresql-como-banco.md), que fixa PostgreSQL como banco de todo projeto instanciado. O que muda: banco e modelo de tenancy viram opções de instanciação com um default, e a escolha de cada produto é registrada em ADR do próprio produto; o que se preserva: um caminho único e opinativo, com artefatos completos e testados para cada opção.

## Decisão

Adotamos banco de dados e modelo de multitenancy como **opções de instanciação** do template, com as regras:

1. O template oferece um conjunto fechado de combinações suportadas, cada uma com os artefatos completos e verificados pelo próprio template (modelo de dados, configuração de implantação, testes de integração e documentação de operação).
2. A instanciação escolhe uma combinação; o gerador não deixa marcador "a definir".
3. A combinação escolhida é registrada como ADR do produto, com as alternativas rejeitadas e os custos aceitos; a decisão de banco e de tenancy é do produto, não do template.
4. O template mantém um default para quem não tem requisito que o afaste, e o default é a combinação usada pelo produto vivo de referência, para que o golden path descreva o caminho real.
5. Trocar de combinação depois da instanciação é decisão nova do produto, com ADR nova; o template não assume migração automática entre combinações.

Esta decisão substitui a fixação de um banco único para todo projeto instanciado. Não decide qual combinação um produto usa; isso é do produto.

## Alternativas rejeitadas

### Manter um banco único fixado pelo template

- **Descrição:** todo projeto instanciado nasce com o mesmo banco e o mesmo modelo de tenancy; quem precisa de outro registra ADR de exceção.
- **Motivo da rejeição:** a exceção vira a regra assim que o produto de referência usa outra combinação; o template passa a descrever um caminho que ninguém percorre, e a exceção não vem com artefatos testados.

### Um template por combinação

- **Descrição:** manter templates separados, um por banco e modelo de tenancy.
- **Motivo da rejeição:** multiplica sedes da mesma metodologia e do mesmo esqueleto; a parte comum, que é a maior, passa a divergir entre templates.

### Deixar a escolha para o primeiro plano de execução do produto

- **Descrição:** o template nasce sem banco e o produto decide no primeiro ciclo de trabalho.
- **Motivo da rejeição:** um esqueleto sem banco não é executável nem testável; adia para a execução uma decisão estrutural que precisa estar tomada antes de existir código.

## Consequências

### Positivas

- O golden path descreve o caminho real dos produtos, com mais de uma resposta suportada e nenhuma "a definir".
- A decisão de banco e tenancy fica onde deve ficar, no ADR do produto, com as alternativas e os custos daquele produto.
- Produtos com requisitos diferentes compartilham o mesmo template e a mesma metodologia.

### Negativas e custos aceitos

- O template mantém e testa mais de uma combinação; cada combinação suportada tem custo de verificação a cada versão.
- Um default existe, e quem o segue sem pensar herda uma decisão que talvez não sirva ao seu porte; a exigência de ADR do produto é o que obriga a escolha consciente.

## Status

Proposta — 2026-09-30.
