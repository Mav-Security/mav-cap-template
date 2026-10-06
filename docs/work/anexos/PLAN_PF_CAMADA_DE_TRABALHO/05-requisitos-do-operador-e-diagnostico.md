# Anexo 5 — Requisitos do operador e diagnóstico (2026-10-01)

As ressalvas do operador à revisão anterior do PLAN, o diagnóstico que as avaliou e a decisão do operador que orienta a revisão atual; o texto do operador está na íntegra no §2.

## 1. Decisão do operador

- O operador concordou com as recomendações do diagnóstico (§3), inclusive com as duas divergências e com a forma proposta para cada uma.
- O operador esclareceu o RQ07: a restrição a terceiros vale só para o código-fonte dos projetos. O desenvolvedor de uma frente acessa a instância DEV integrada, as APIs e a configuração; só não vê o código das outras frentes. O backend simulado que o diagnóstico sugeria para o terceiro não é necessário.

## 2. Requisitos, riscos e DoD do operador (texto integral)

### Requisitos riscos e DoD para revisar a camada de trabalho (título original)

Este documento orienta a revisão do PLAN de ajuste de camadas para viabilizar a divisão de projetos e atividades, o reaproveitamento de conhecimento e a execução com baixo acoplamento e custo proporcional.

**Data:** 1 de outubro de 2026.  
**Referência:** [PLAN_PF_CAMADA_DE_TRABALHO.md](../../done/PLAN_PF_CAMADA_DE_TRABALHO.md).  
**Finalidade:** preparar o prompt de diagnóstico arquitetural; os requisitos e critérios abaixo não representam uma migração aprovada.

### Objetivo

Permitir planejar e analisar vários projetos em conjunto, executar cada frente na sua própria casa e compartilhar somente os componentes e conhecimentos necessários. A organização deve facilitar a contratação de terceiros por módulo e a evolução futura para serviços independentes, preservando a produtividade atual.

A revisão deve aproveitar limites, guias e verificações que já funcionam. Qualquer controle adicional precisa responder a uma lacuna concreta e justificar seu custo em manutenção, tempo e tokens.

### Separação entre planejamento e execução

A proposta do usuário é uma alternativa a avaliar expressamente no diagnóstico:

| Local | Conteúdo e responsabilidade |
|---|---|
| Projeto dedicado ao planejamento | PLANs, análises entre projetos, dependências e decisões de engenharia. O planejador consulta os projetos autorizados e define as entregas de cada frente. |
| Projeto ou módulo executável | Código, testes, documentação local, `PROMPT_GUIDE`, PROMPTs e guias e skills adotados pela equipe responsável. A execução acontece nesse projeto. |
| Referências compartilhadas | Componentes, contratos e conhecimento reutilizável, consumidos conforme a necessidade. Sua localização deve aproveitar a estrutura existente quando possível. |

Esses são papéis; a tabela não exige criar um repositório para cada linha.

O executor recebe o PLAN da sua frente ou um recorte suficiente para trabalhar, com escopo, contratos, dependências e aceite. Uma referência de origem e versão liga essa entrega ao planejamento. Se o PLAN completo for restrito, o conteúdo necessário deve estar disponível localmente, sem exigir acesso ao planejamento global. Cada especificação tem uma fonte oficial; o material entregue ao executor identifica de onde veio e como receber atualizações.

O desenvolvedor pode adaptar seus guides e skills e propor ajustes na execução. Os acordos comuns devem se limitar ao que permite integrar e aceitar a entrega: escopo, interfaces, acesso e critérios de qualidade. Alterações internas seguem o fluxo local; alterações nesses acordos voltam ao responsável pelo planejamento.

No GitHub, os papéis de leitura e escrita são concedidos por repositório. Portanto, a entrega de um PLAN específico a um terceiro deve preservar a restrição de acesso ao restante do planejamento. [Permissões de repositório do GitHub](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization).

### Esclarecimento do RS01

Se o PLAN delimita a frente, o PROMPT contém as instruções e referências necessárias ao próprio projeto e os comandos executam dentro desse limite, **o RS01 está tratado por essa delimitação**. Isso não justifica criar outra revisão ou validação de escopo.

O risco só se aplica quando houver uma lacuna concreta: por exemplo, uma instrução genérica para atualizar todos os módulos ou um script utilizado pela tarefa que também grava em um projeto vizinho. Nesse caso, corrige-se a instrução ou o comando responsável.

O acesso a informações de outras frentes é uma questão distinta, coberta pelo RS02: um escopo de tarefa bem definido pode coexistir com permissões de leitura amplas demais para um terceiro.

### Requisitos

#### RQ01 Planejamento produtivo entre projetos

Criar, localizar, modificar e acompanhar PLANs de vários projetos com sede, responsável e estado identificáveis. A organização pode centralizar o planejamento e manter a execução local, com um fluxo simples para mudanças pequenas.

#### RQ02 Análise transversal de vários PLANs

Uma mesma análise deve poder consultar vários PLANs autorizados, identificar dependências, conflitos e reaproveitamento e encaminhar propostas à frente correspondente. Referenciar a origem consultada quando necessária para entender ou reproduzir a conclusão.

#### RQ03 Execução delimitada pelo PLAN e pelo PROMPT

O PLAN define a frente e o PROMPT traduz esse limite em instruções locais suficientes. Impactos em outra frente geram uma entrega coordenada para ela. Aproveitar os controles existentes; investigar efeitos externos de comandos somente quando houver indicação de que ultrapassam o escopo.

#### RQ04 Responsabilidade e autonomia sobre os artefatos

Definir a sede e o responsável pelos PLANs, PROMPTs, EFs, código, testes, contratos, guides, agentes e skills. Permitir guias e skills próprios por projeto, compatíveis com os acordos da entrega. EF significa Especificação Funcional. Uma regra comum deve ter uma fonte oficial, com espaço explícito para escolhas locais.

#### RQ05 Reutilização sustentável de lógica

Compartilhar lógica por interfaces e versões conhecidas quando houver benefício de manutenção ou consumo. Distinguir componentes compartilhados de templates destinados à adaptação local. Cópias que precisem acompanhar a origem devem ter uma forma de atualização; a revisão deve evitar tanto duplicação recorrente quanto abstrações sem uso.

#### RQ06 Possibilidade de evolução para microserviços

Preservar limites de módulo, interfaces e responsabilidade pelos dados para permitir separação futura. A necessidade de implantação, escala, acesso ou evolução independente orienta a extração. Viabilizar essa escolha não exige criar microserviços nesta etapa.

#### RQ07 Terceiros com acesso restrito e autonomia

Entregar ao terceiro o projeto necessário, o PLAN da frente e contratos, dependências, dados de teste e definições suficientes para trabalhar. As permissões devem preservar as demais frentes. Ele pode usar seus próprios guides e skills respeitando os acordos de integração e aceite.

#### RQ08 Desenvolvimento e aprendizado de IA entre projetos

Organizar EFs, bases de conhecimento, agentes, skills, prompts, MCPs, testes, avaliações e materiais de treinamento para facilitar descoberta, adaptação e uso. Registrar origem, versão e limitações na medida necessária ao consumo. Especificar treinamento de modelos apenas quando esse for efetivamente o trabalho pretendido.

#### RQ09 Reaproveitamento entre BTP e Azure

Permitir aproveitar padrões de contextualização de informações para segurança, componentes, EFs, testes e aprendizados do BTP em módulos semelhantes no Azure. Explicitar as adaptações de domínio, identidade, dados e provedor. Reutilizar as avaliações aplicáveis e acrescentar cobertura para os comportamentos e limites que mudarem.

#### RQ10 Conhecimento encontrável com contexto enxuto

Facilitar a localização de definições e referências técnicas por finalidade. O agente deve carregar o contexto necessário à tarefa, usando referências para aprofundamento. Melhorias úteis retornam à fonte adequada, respeitando o acesso e a especificidade de cada projeto.

#### RQ11 Atualizações com independência entre consumidores

Definir como componentes, contratos e ativos compartilhados recebem e distribuem melhorias. Permitir adoção por projeto, com versões e incompatibilidades identificáveis quando relevantes. Ajustes locais em guias e skills devem ser possíveis sem depender de uma publicação central a cada mudança.

#### RQ12 Custo proporcional e adoção gradual

Preservar o trabalho em andamento e entregar benefícios por etapas. Aproveitar ferramentas, referências e verificações existentes. Evitar leituras completas recorrentes, registros duplicados e rodadas fixas de revisão. A proposta deve explicar o que simplifica na rotina e o custo recorrente que acrescenta.

### Riscos condicionais e tratamento proporcional

A tabela orienta a análise quando a condição ocorrer. Ela não constitui uma lista de verificações obrigatórias para cada PLAN ou execução. Riscos já tratados podem ser registrados com uma referência ao controle existente.

| Risco | Quando se aplica | Tratamento proporcional |
|---|---|---|
| RS01 Execução com escopo incompleto | Uma instrução ou comando concreto ultrapassa a frente delimitada. | Corrigir o ponto responsável. Com delimitação suficiente, considerar tratado. RQ03 e RQ04. |
| RS02 Acesso de terceiros amplo demais | O projeto ou PLAN entregue revela outras frentes restritas. | Ajustar a unidade de acesso e o material entregue ao conceder ou alterar permissões. RQ07. |
| RS03 Análise que amplia a execução | Consultar outro projeto passa a ser interpretado como autorização para modificá-lo. | Manter análise e entrega local com escopos explícitos. RQ02 e RQ03. |
| RS04 Duplicação com manutenção recorrente | Cópias da mesma lógica precisam receber as mesmas correções. | Definir fonte e modo de consumo ou atualização. RQ04, RQ05 e RQ11. |
| RS05 Componente preso à origem | O consumo exige detalhes internos do produto ou provedor original. | Corrigir a dependência que dificulta o consumo ou a futura separação. RQ05, RQ06 e RQ09. |
| RS06 Reuso de IA com premissas incompatíveis | Mudam o domínio, os dados, as permissões ou o comportamento relevante. | Reutilizar testes pertinentes e avaliar as diferenças introduzidas. RQ08 e RQ09. |
| RS07 Conhecimento compartilhado expõe outra frente | O material distribuído contém informações restritas desnecessárias ao destinatário. | Adequar o conteúdo e seu acesso na publicação ou atualização. RQ07 e RQ10. |
| RS08 Processo e arquitetura custam mais do que entregam | Crescem releases, leituras, revisões e dependências sem benefício concreto. | Simplificar a proposta e manter autonomia local; justificar novos controles e serviços. RQ06 e RQ12. |
| RS09 Planejamento e execução divergem | A entrega usa escopo ou contrato superado pelo planejamento. | Identificar a referência recebida e comunicar mudanças relevantes ao executor. RQ01, RQ02 e RQ11. |
| RS10 Migração perde trabalho ou referências | Há movimentação de artefatos ou substituição de componentes existentes. | Conferir somente os artefatos afetados e prever recuperação adequada ao impacto. RQ04 e RQ12. |
| RS11 Fechamento promete benefício ainda pendente | A etapa inicial é apresentada como solução de requisitos entregues apenas depois. | Declarar o benefício entregue e encaminhar o restante ao sucessor. RQ07, RQ09 e RQ12. |

### DoD enxuto da futura revisão

DoD significa critérios para considerar o diagnóstico concluído. Uma análise consolidada deve entregar os cinco itens abaixo:

- [ ] **Cobertura de RQ01 a RQ12:** tabela curta com uma linha por requisito, situação no desenho e ajuste necessário, se houver. Citar controles existentes quando suficientes; a mesma evidência pode atender a vários requisitos.
- [ ] **Divisão de trabalho clara:** proposta de onde ficam planejamento, execução e conhecimento, como o executor recebe sua frente e como o terceiro trabalha com acesso restrito e autonomia local. Avaliar expressamente a separação sugerida pelo usuário.
- [ ] **Reaproveitamento e possibilidade de separação:** indicar contratos e dependências relevantes para compartilhar lógica e IA, atualizar consumidores e permitir extração futura de módulos. Detalhar somente os pontos que exigirem decisão ou mudança.
- [ ] **Correções justificadas:** listar lacunas concretas, seção do PLAN a ajustar e prioridade. Conflitos com premissas anteriores devem aparecer. Cada controle novo deve apontar qual falha resolve e por que os controles existentes são insuficientes.
- [ ] **Próximo incremento viável:** definir a menor entrega útil, o que fica para depois e a validação proporcional à entrega. Declarar o contexto necessário ao agente e eventuais etapas recorrentes acrescentadas à rotina.

#### Limites de esforço da revisão

- Fazer uma revisão consolidada. Reabrir um ponto quando surgir contradição, mudança ou falha relevante, sem rodadas adicionais predefinidas.
- Ler o PLAN e aprofundar apenas as referências necessárias às decisões. Reutilizar conclusões que continuam válidas.
- Usar a tabela de cobertura e a lista de correções como resultado. Não produzir relatórios paralelos para cada requisito ou risco.
- O diagnóstico pode concluir pela existência de uma lacuna. Provas práticas entram quando uma incerteza técnica decisiva impede escolher o desenho, com escopo restrito ao ponto incerto.
- Durante a implementação, aplicar as verificações já exigidas pelo projeto e pertinentes à mudança. Acrescentar validação apenas para comportamento, contrato ou permissão alterados que ainda não tenham cobertura.

### Exemplos para orientar o diagnóstico

Estes exemplos ajudam a avaliar a proposta e podem compartilhar as mesmas evidências. Não são três novas baterias obrigatórias de validação.

| Situação | O que o desenho precisa permitir |
|---|---|
| Planejar entre projetos e executar localmente | Consultar vários PLANs, distribuir entregas claras e executar cada uma com contexto suficiente no próprio projeto. RQ01, RQ02, RQ03, RQ04, RQ10 e RQ12. |
| Entregar uma frente a um terceiro | Fornecer projeto e PLAN pertinentes, preservar a restrição de acesso às demais frentes e permitir guias e skills locais com acordos de integração conhecidos. RQ03, RQ04, RQ07 e RQ11. |
| Reutilizar IA do BTP no Azure | Consumir componentes e conhecimento, adaptar diferenças relevantes, reaproveitar avaliações e manter a possibilidade de extrair um serviço quando necessário. RQ05, RQ06, RQ08, RQ09, RQ10 e RQ11. |

### Pontos do PLAN atual a reconsiderar

- **§3.1 e §3.7:** avaliar a alternativa de centralizar PLANs mantendo PROMPTs e execução locais. A revisão deve considerar esse fluxo específico ao examinar a rejeição anterior da centralização do trabalho.
- **§3.3:** confrontar a fusão do CTX com a necessidade de dividir atividades e acesso por módulo. A organização deve sustentar a autonomia desejada e justificar as fronteiras escolhidas.
- **Q15 e §3.4:** avaliar a autonomia dos projetos para guides e skills frente à proposta de evolução exclusiva na sede central. Definir o mínimo comum necessário à integração.
- **§3.5 e §3.7:** conferir se os critérios de extração e cópia favorecem o reaproveitamento e a separação futura com custo proporcional.
- **§8.3:** explicitar os requisitos atendidos pela entrega inicial e os benefícios dependentes de etapas posteriores.

## 3. Diagnóstico

### 3.1 O que a revisão do operador melhora no desenho

- **Terceiros com acesso restrito.** A revisão anterior não considerava esse requisito. No GitHub, leitura e escrita são concedidas por repositório, então a fronteira de repositório precisa acompanhar a fronteira de acesso.
- **A fusão do CTX sai.** Com um repositório de planejamento, a mudança que toca backend e shell vira um PLAN de coordenação com uma entrega em cada repositório. A fusão era o passo mais caro e arriscado da revisão anterior, com janela de congelamento, subtree e reescrita de âncoras. Manter os dois repositórios preserva o acesso por módulo e a extração futura de serviços. A ADR-0002 do template segue vigente e a ADR-0006 perde a razão de existir.
- **O contrato com o executor é o PLAN da frente.** O PROMPT pertence a quem executa e fica no repositório dele. Isso separa o que entregar e como aceitar de como fazer, segue o modelo de KEP e RFC e viabiliza terceiros.
- **Autonomia local de guias e skills.** A revisão anterior travava as cópias por hash e reprovava edição local. Guias e skills se comportam como template: copiados uma vez, com origem e versão, e adaptados.
- **Componente compartilhado não é template.** Componente é código consumido por versão; template é o que cada projeto adapta, como guias, skills, EFs, prompts e casos de avaliação.
- **RS01 tratado pela delimitação.** A lacuna medida nasceu de uma instrução escrita, a linha do PROMPT_GUIDE que admite caminho absoluto entre repositórios. Corrigir a linha resolve; o lint novo e o campo de repositório por ETAPA da revisão anterior ficam dispensáveis.
- **Custo proporcional e revisão consolidada.** As rodadas de revisão da versão anterior acharam sobretudo incoerências de um documento grande demais para ficar coerente.
- **O primeiro incremento precisa dizer o que entrega.** A revisão anterior prometia benefícios sem ligá-los a requisitos.

### 3.2 Divergências e a forma adotada

- **Todos os PLANs no repositório de planejamento.** Onera o trabalho mais comum, que cabe num repositório: cada tarefa abriria dois repositórios, o fechamento gravaria estado nos dois e as referências do PLAN ao código sairiam do alcance do lint. Forma adotada: o PLAN mora onde a execução acontece; o repositório de planejamento guarda o que coordena mais de uma frente, as análises e as decisões; a visão de todos os PLANs vem de um índice gerado, sem mover arquivos.
- **O recorte do PLAN como cópia.** Uma cópia por executor cria o registro duplicado que o RQ12 quer evitar e abre o RS09 por construção. Forma adotada: o recorte é o próprio PLAN da frente, com sede no repositório dela e referência de versão à coordenação; quem muda o acordo é o responsável pela coordenação, por pull request, e CODEOWNERS o torna revisor obrigatório onde houver terceiro.
- **O mínimo comum precisava de mais um item.** Sem cabeçalho comum de estado, responsável e coordenação, e sem convenção para citar outro repositório, o índice e a coordenação não se automatizam. Regras internas da casa, como git ser ato do operador, valem para o time interno e não são acordo de integração.
- **Autonomia precisa de caminho de volta.** Sem registro de origem, as cópias divergem e volta o problema que originou o PLAN. Basta origem e versão registradas e a comparação quando se quer atualizar; sem job e sem publicação obrigatória.

### 3.3 O que saiu do desenho anterior

| Saiu ou ficou sob gatilho | Ficou ou entrou |
|---|---|
| Fusão do CTX e janela de congelamento | Repositório de planejamento restrito, com coordenação, análises e decisões |
| Renomear o template | O template atual como casa das referências compartilhadas |
| Pacote com cópias travadas por hash, sincronização, scorecard, job semanal e marketplace de plugins | Templates com origem e versão, adaptáveis por projeto |
| Lints novos de referência entre repositórios e campo de repositório por ETAPA | Correção da linha do PROMPT_GUIDE |
| Seis decisões de portfólio escritas de antemão | Decisão registrada quando surgir; a da distribuição da metodologia na ADR-0004 |
| Migração em lote das notas de memória | Nota levada à sede quando for usada |
| Vinte e um PLANs filhos | Quatro no primeiro incremento e três sob gatilho |
