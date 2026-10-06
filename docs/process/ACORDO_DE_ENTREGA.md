# Acordo de entrega entre frentes

O pouco que é comum a todos os repositórios: o necessário para integrar e aceitar uma entrega entre frentes. Todo o resto da metodologia é adaptável em cada repositório.

**Versão do acordo:** 1, publicada pelo template na versão 1.9.0. Este arquivo não se adapta localmente: cada repositório guarda a cópia, registrada no seu `docs/process/ORIGEM.md`, e mudança aqui é versão nova do template. Ele não tem link relativo de propósito, porque é copiado para repositórios com outra árvore; outro documento é citado em crase.

## 1. Sede e responsável de cada artefato

| Artefato | Sede | Responsável | Adaptação local |
|---|---|---|---|
| PLAN de coordenação, análise entre projetos, decisão que afeta mais de um repositório, PR/FAQ | Repositório de planejamento | Quem planeja | Não se aplica |
| PLAN da frente | Repositório da frente | Quem planeja escreve; quem executa propõe mudanças | Este acordo fixa o mínimo |
| PROMPT | Repositório da frente | Quem executa | Livre |
| EF de produto | Repositório do produto | Dono do produto | Não se aplica |
| EF, ficha ou caso de avaliação reutilizável entre produtos | Template, como template | Dono do template | Copia e adapta |
| Código, testes e dívida | Repositório da frente | Quem executa | Não se aplica |
| Contrato entre frentes | Repositório do produtor, servido pela instância DEV | Produtor | O consumidor não altera; guarda cópia com origem quando precisa ler sem acesso ao produtor |
| Este acordo | Template, `docs/process/` | Dono do template | Não se adapta |
| Guias, templates de documento, skills, agentes | Cópia no repositório, com a origem em `docs/process/ORIGEM.md` | Dono do repositório | Livre |
| Componente compartilhado | Repositório ou pacote do produtor | Produtor | Consumido por versão |
| Aprendizado | `pitfalls` do produto; o genérico vira proposta ao template | Quem descobre | A memória do agente só aponta a sede |

**Roteamento:** o PLAN mora onde a execução acontece; o que coordena mais de uma frente mora no repositório de planejamento. Uma execução edita só o repositório em que roda.

## 2. Cabeçalho de todo PLAN da frente

Os campos do template de PLAN do repositório, mais dois:

- `**Responsável:**` — pessoa ou equipe que responde pela frente.
- `**Coordenação:**` — `PLAN_PF_<SLUG>@<sha7>`, o PLAN de coordenação que a frente executa, ou `nenhuma`. Sem coordenação, é trabalho de uma frente só.

## 3. Contrato da frente

Obrigatório quando o PLAN da frente tem coordenação ou é executado por alguém de fora do time interno; dispensado no PLAN de uma frente só executado pelo time interno. Cinco itens, em qualquer formato:

1. Escopo e fora de escopo.
2. Interfaces e contratos de que a frente depende ou que ela altera, cada um com versão.
3. Dependências: o que precisa estar pronto antes, e em qual repositório.
4. Aceite verificável: comandos ou testes que rodam no CI do repositório e decidem se a entrega está pronta.
5. Acesso necessário: por exemplo, a instância DEV integrada e os dados de teste.

## 4. PLAN de coordenação

- Vive no repositório de planejamento e traz a tabela **Frentes**: repositório, frente, estado, versão aceita.
- Cita cada PLAN da frente pela versão, na forma `<id>@<sha7>:docs/work/PLAN_<DOMINIO>_<SLUG>.md`.
- Com produtor e consumidor, a ordem é *expand → migrate → contract*: o produtor passa a aceitar o novo sem tirar o velho, cada consumidor migra, e só então o velho sai.
- Fecha quando todas as frentes fecham e nunca promete atomicidade entre repositórios.
- Frente do time interno que a coordenação já especifica por inteiro recebe só o PROMPT, que aponta a coordenação como o seu PLAN. Frente de terceiro sempre tem PLAN da frente no repositório dela.

## 5. Referência a outro repositório

- Em documento vivo, outro repositório se cita por `<id>:caminho` em crase, com o `id` do manifesto do repositório de planejamento, ou por permalink com SHA. ID de dívida ou de ADR citado fora do seu repositório leva o mesmo prefixo, como `ctx:ADR-0013`.
- Nunca `../<repositório>/` nem caminho absoluto.
- Toda execução roda com cwd na raiz do repositório onde o PROMPT vive, inclusive quando a sessão abre numa pasta acima dele. Outro repositório é lido, nunca editado; a mudança que ele exigir vira entrega coordenada.

## 6. Mudança de acordo

- Escopo, contrato ou aceite de um PLAN da frente ligado a uma coordenação só muda com o responsável pela coordenação.
- Em repositório com terceiro, o responsável é revisor obrigatório de `docs/work/PLAN_*` e dos arquivos de contrato: por CODEOWNERS com proteção de branch, quando o plano da organização no GitHub oferecer revisão obrigatória por caminho; sem isso, o responsável revisa o pull request antes do merge.

## 7. Entrega a um terceiro

- O acesso é controlado por repositório: o terceiro recebe escrita só no repositório da frente, e o repositório de planejamento nunca é compartilhado.
- O repositório da frente se lê sozinho. Os documentos vivos não apontam para repositório que o terceiro não lê; o que ele precisa de outra frente está escrito no próprio repositório, com a origem registrada em `docs/process/ORIGEM.md`.
- Integração e teste usam a instância DEV, a que o terceiro tem acesso; a API vale pela versão que a coordenação fixa.
- Guias e skills do terceiro são dele. O aceite é o do PLAN da frente, no CI do repositório, mais a revisão do responsável no pull request.

## 8. O que não é acordo

O formato do PROMPT, o DoD de três portas, git como ato do operador, revisores de leitura e o ciclo de dívida são padrão do template para o time interno, adaptáveis em cada repositório. Um terceiro segue o próprio processo e entrega por pull request, com o aceite do PLAN da frente.
