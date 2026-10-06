# ADR-0004 — Metodologia como template adaptável, com um acordo de entrega comum

A metodologia chega a cada repositório como cópia adaptável com origem registrada; só um acordo de entrega curto, com sede única, é comum a todos; e o plano que coordena mais de uma frente vive num repositório de planejamento separado da execução.

## Contexto

Uma família de repositórios precisa de duas coisas que puxam em sentidos opostos. Cada equipe, inclusive a contratada, precisa adaptar guias, templates e skills ao próprio jeito de trabalhar, sem esperar uma publicação central a cada ajuste. Ao mesmo tempo, entregas de frentes diferentes precisam se integrar e ser aceitas, o que exige um conjunto pequeno de regras iguais para todos.

Cópia sem registro de origem atende à primeira necessidade e falha na segunda: cada cópia diverge no seu ritmo, ninguém sabe o que foi adaptado de propósito, e a melhoria feita num lugar não chega aos outros. Sede única com cópias travadas atende à segunda e falha na primeira: qualquer ajuste local depende de publicação central, e uma equipe externa com processo próprio não consegue trabalhar.

A mesma tensão aparece no planejamento. O trabalho que cabe numa frente pede o plano junto do código, onde a execução o lê e as guardas conferem as referências. O trabalho que atravessa frentes pede um lugar comum, e esse lugar não pode estar dentro do repositório de nenhuma frente, porque o acesso a um repositório é concedido inteiro: quem recebe uma frente veria o planejamento das outras.

## Decisão

Adotamos três regras:

1. **Acordo de entrega comum, com sede única.** Um documento curto define só o necessário para integrar e aceitar uma entrega entre frentes: a sede e o responsável de cada artefato, o cabeçalho mínimo que permite acompanhar estado e responsável, o conteúdo mínimo do plano de uma frente executada por outra pessoa (escopo, interfaces e contratos com versão, dependências, aceite verificável, acesso necessário), a forma de citar outro repositório e o retorno a quem coordena das mudanças de escopo, contrato ou aceite. O acordo não se adapta localmente; mudança nele é versão nova da sede.
2. **Todo o resto é template com origem registrada.** Guias de processo, templates de documento, skills e agentes chegam ao repositório como cópia, cada uma registrada com a origem e a versão de onde veio, e o repositório as adapta livremente. Atualizar é comparar a cópia com a origem na versão registrada e decidir o que absorver; a sede nunca empurra mudança. Melhoria local útil a outros volta à sede por proposta revisável.
3. **O plano mora onde é executado.** O plano de uma frente vive no repositório da frente, junto do código. O plano que coordena mais de uma frente vive num repositório de planejamento, separado e com acesso restrito a quem planeja, e referencia o plano de cada frente pela versão. Uma execução edita só o repositório em que roda.

Componente de código compartilhado não é template: é consumido por versão declarada, com interface conhecida, e só é extraído quando houver consumidor real além da origem.

## Alternativas rejeitadas

### Pacote versionado com cópias idênticas travadas por guarda

- **Descrição:** a metodologia inteira é publicada como dependência versionada; as cópias nos consumidores são idênticas à publicação, e uma guarda reprova edição local; skills chegam por plugin.
- **Motivo da rejeição:** todo ajuste local depende de publicação central; uma equipe externa não usa o próprio processo; e o maquinário de release, sincronização e propagação custa mais do que entrega numa família pequena de repositórios.

### Cópia sem registro de origem

- **Descrição:** cada repositório copia o que quiser e evolui a cópia.
- **Motivo da rejeição:** a divergência fica invisível; nada diz o que foi adaptado nem o que falta absorver, e a melhoria não volta à sede.

### Template reaplicado por ferramenta externa de merge de três vias

- **Descrição:** uma ferramenta de projeto reaplica a diferença do template sobre cada consumidor a cada versão.
- **Motivo da rejeição:** introduz uma terceira ferramenta e outro ecossistema de execução, gera conflitos falsos e resolve só o esqueleto.

### Todos os planos no repositório de planejamento

- **Descrição:** o plano de qualquer frente vive no repositório de planejamento; só a execução fica na frente.
- **Motivo da rejeição:** o trabalho de uma frente só exige dois repositórios; o plano perde a conferência das referências ao código; e quem executa sem acesso ao planejamento precisa de uma cópia do plano, que é registro duplicado.

### Um repositório por produto juntando frentes com acessos distintos

- **Descrição:** backend, apps e módulos de um produto num único repositório, para que a mudança entre eles seja atômica.
- **Motivo da rejeição:** o acesso é concedido por repositório; quem executa uma frente receberia o código das outras.

## Consequências

### Positivas

- Equipes e terceiros adaptam o próprio processo sem publicação central; o que é comum é pequeno e explícito.
- O trabalho entre frentes tem casa e contrato, e o trabalho de uma frente só não paga por isso.
- A divergência entre cópias é visível e intencional, e atualizar é escolha de quem consome.

### Negativas e custos aceitos

- Cópias divergem por desenho; comparar com a origem é trabalho manual quando se quer atualizar.
- Mudança que atravessa frentes custa um plano de coordenação e um plano por frente, em vez de um só.
- O acordo de entrega precisa de dono e de versão; se crescer, volta o problema da sede travada.

## Status

Aceita — 2026-10-01.
