# ADR-0006 — Apps UI5 no repositório do produto, em diretório próprio, com contrato exclusivamente pela API

Backend e apps UI5 de um mesmo produto vivem no mesmo repositório, em diretórios separados e implantáveis de forma independente; o único acoplamento permitido continua sendo a API dos serviços.

## Contexto

Backend e frontend de um produto mudam juntos o tempo todo: quase toda funcionalidade atravessa os dois. Quando vivem em repositórios diferentes, cada mudança vira dois conjuntos de alterações coordenados, o plano que descreve a mudança precisa citar arquivos de outro repositório, as decisões de arquitetura do produto ficam num lado e são citadas por número do outro, e a dívida técnica de um lado é registrada no outro. A fronteira de repositório está no lugar errado quando o trabalho a atravessa constantemente.

Ao mesmo tempo, a separação entre backend e frontend tem uma propriedade que vale preservar: o frontend não importa código do backend e o backend não conhece o frontend; o contrato entre eles é a API dos serviços e o contrato de erro. Essa propriedade não depende de repositórios distintos; depende de uma fronteira imposta por guarda.

Um repositório por produto, com um diretório para o backend e um para os apps, cada um com o seu descritor de implantação, concilia as duas coisas: mudanças atômicas de plano, decisão e dívida, e implantação independente de cada parte. É também o layout recomendado pela plataforma de desenvolvimento em que a casa trabalha.

Esta decisão substitui a [ADR-0002](../ADR-0002-apps-ui5-em-shell-separado.md), que põe os apps UI5 em repositório separado do backend. O que se preserva integralmente: o contrato entre os dois lados é só a API dos serviços e o contrato de erro, sem importação de código entre eles. O que muda: a topologia, de dois repositórios para um repositório com dois diretórios, com a fronteira imposta por guarda em vez de por repositório.

## Decisão

Adotamos, para todo produto instanciado do template, um único repositório contendo o backend e os apps UI5 do produto, com as regras:

1. O backend fica na raiz do repositório e os apps UI5 ficam num diretório próprio, com o seu descritor de implantação, o seu roteador e as suas guardas de frontend; cada lado é implantável separadamente.
2. O contrato entre os dois lados é **exclusivamente** a API dos serviços e o contrato de erro. Nenhum código é compartilhado por importação entre o diretório dos apps e o backend; uma guarda executável reprova qualquer importação que cruze essa fronteira, em qualquer sentido.
3. Plano, decisão e dívida do produto vivem uma vez só, no repositório do produto; um plano que muda backend e apps é um plano só, com validação em cada lado.
4. Portal, launchpad ou shell corporativo que hospede os apps continuam fora do repositório do produto quando forem compartilhados por mais de um produto; o que entra no repositório do produto são os apps do produto e o que os serve.

Esta decisão substitui a topologia de apps UI5 em repositório separado e preserva integralmente o seu princípio de contrato só pela API.

## Alternativas rejeitadas

### Apps UI5 em repositório separado do backend

- **Descrição:** o repositório do backend contém só modelo, serviços e testes; os apps vivem em repositório próprio, com contrato pela API.
- **Motivo da rejeição:** a fronteira de repositório fica onde o trabalho mais a atravessa; plano, decisão e dívida do produto se partem em dois lugares e passam a se citar por caminho relativo entre repositórios, sem guarda; o princípio do contrato só pela API não precisa de dois repositórios para ser mantido.

### Um repositório por app

- **Descrição:** cada app UI5 em repositório próprio.
- **Motivo da rejeição:** multiplica descritores de implantação, roteadores e configuração de portal por app; código de apresentação comum aos apps vira cópia; nenhuma das propriedades desejadas melhora.

### Monorepo de todos os produtos

- **Descrição:** todos os produtos, backend e apps, num único repositório.
- **Motivo da rejeição:** produtos têm ciclo de vida, requisitos de acesso e stack distintos; a unidade que muda junta é o produto, não o portfólio.

## Consequências

### Positivas

- Mudança de produto é atômica em plano, decisão, dívida e código; a citação entre backend e apps é intra-repositório e passa pelas guardas existentes.
- O princípio do contrato só pela API não depende da topologia: é imposto por guarda.
- O template descreve o caminho real do produto de referência e instancia backend e apps de uma vez.

### Negativas e custos aceitos

- O repositório do produto fica maior e carrega duas cadeias de build e implantação; o CI precisa saber o que pertence a cada lado.
- Um produto já dividido em dois repositórios só converge com uma operação de fusão de histórico e uma janela sem trabalho em execução; até lá convive com a topologia antiga sob protocolo próprio.

## Status

Rejeitada — 2026-10-01.
