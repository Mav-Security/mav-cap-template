# Capacidades de IA — fichas e inventário

Contrato editorial da pasta `docs/ai/`: a ficha que toda capacidade de IA mantém, os estados pelos quais ela passa e o que a guarda executável confere em cada um.

## 1. O que vive nesta pasta

- `FICHA_<ID>.md` — uma ficha por capacidade de IA do projeto. É a fonte de verdade de classe de risco, autonomia, operações, modelo, avaliação e snapshot.
- [INVENTARIO.md](INVENTARIO.md) — a lista das capacidades, **gerada** das fichas por `npm run gen:ai`. Nunca se edita à mão.
- Este README — o contrato da pasta.

O que **não** vive aqui: a norma (está em [../standards/ai-capabilities.md](../standards/ai-capabilities.md)), os casos de avaliação (`test/evals/casos/`), os prompts (`srv/ai/prompts/`) e procedimento de incidente (um runbook, conforme [../operations/runbooks/README.md](../operations/runbooks/README.md)).

Pasta sem nenhuma ficha é o estado normal de um projeto que não chama modelo de linguagem: a guarda passa e diz isso.

## 2. A ficha

- **Nome do arquivo:** `FICHA_<ID>.md`, com `<ID>` em CAIXA_ALTA. O mesmo identificador vai no campo `ID` do cabeçalho e no parâmetro `capacidade` das suítes de avaliação. O nome das suítes e do arquivo de casos usa o ID em minúsculas, com hífen no lugar do sublinhado: `RESUMO_DE_RECORTE` → `test-eval-resumo-de-recorte.js`.
- **Origem:** cópia literal de [../process/templates/TEMPLATE_FICHA_IA.md](../process/templates/TEMPLATE_FICHA_IA.md) — a skill `/new-ai-capability` faz a cópia e conduz o preenchimento. A guarda acha as seções pelo **número** e os campos e colunas pelo **nome**: não renumere seções, não renomeie campos nem colunas. Acrescente linhas, não colunas — e uma tabela por seção.
- **Uma capacidade, uma ficha.** Operação nova de uma capacidade existente é linha nova na seção 2, não ficha nova; capacidade nova é ficha nova.

| Seção da ficha | O que responde | Quem preenche |
|---|---|---|
| Cabeçalho | Identidade, estado, dono, classe, autonomia, snapshot, suíte e última avaliação | Os três chapéus |
| 1. Propósito e limites | Resultado, métrica de sucesso, baseline sem IA, o que não faz, fronteira de ação | Dono do domínio |
| 2. Operações | Contrato de cada operação: classe, autonomia, reversão, idempotência, identidade | Engenharia de IA |
| 3. Contexto e dados | O que chega ao modelo, o que é persistido, o que o provedor guarda | Plataforma |
| 4. Modelo | Modelo, versão, parâmetros, teto, filtro e o motivo da escolha | Engenharia de IA |
| 5. Prompts | Quais prompts, em que versão, para qual operação | Engenharia de IA |
| 6. Avaliação | Casos, graders, limiar, amostras, transcrições | Dono do domínio + engenharia de IA |
| 7. Modelo de ameaças | As doze perguntas, cada uma com mitigação e evidência ou motivo | Plataforma |
| 8. Operação | Desligamento, reversão, orçamento, painel, amostra humana, revisão periódica | Plataforma + dono do domínio |
| 9. Conformidade | LGPD, regulação europeia de IA, sistema de gestão de IA | Dono do domínio |
| 10. Histórico de snapshots | Cada liberação: o que mudou e a avaliação que a liberou | Engenharia de IA |

Os chapéus são os do [standard §10](../standards/ai-capabilities.md).

## 3. Estados

O campo `Estado` do cabeçalho diz onde a capacidade está no ciclo, e é ele que dosa o rigor da guarda (§4).

| Estado | O que significa | Quando muda |
|---|---|---|
| `Desenho` | Existe PLAN, em escrita ou aprovado; nada foi construído | Nasce com a ficha, no portão de desenho |
| `Construção` | O primeiro PROMPT está construindo a capacidade | Primeiro item da primeira ETAPA do PROMPT que cria código da capacidade — quem executa a ETAPA muda o campo |
| `Sombra` | Roda sobre tráfego real sem produzir efeito; o humano segue fazendo e a comparação é lida | ETAPA de avaliação e snapshot — obrigatória em R3, opcional em R1 e R2 |
| `Canário` | Ligada para um tenant ou grupo | ETAPA de avaliação e snapshot |
| `Ativa` | Ligada para todos os destinatários previstos | ETAPA de avaliação e snapshot, com as três portas atravessadas |
| `Desligada` | O desligamento está acionado | Incidente ou decisão do dono; volta a `Ativa` ou é aposentada |

Capacidade R1 ou R2 pode ir de `Construção` direto a `Ativa`; R3 passa por `Sombra` e `Canário`. `Construção` é só da primeira construção: capacidade **no ar** que recebe mudança (prompt, modelo, operação) fica no estado em que está, e a ficha segue descrevendo o snapshot vigente até a ETAPA de avaliação e snapshot trocar seções 4 e 5 junto com a linha nova do histórico ([PROMPT_GUIDE §5.6](../process/PROMPT_GUIDE.md)). Não existe estado "aposentada": capacidade aposentada tem a ficha removida junto com o código e todos os prompts ([standard §3](../standards/ai-capabilities.md), regra 4).

## 4. O que a guarda confere

[scripts/check-ai-capacidades.js](../../scripts/check-ai-capacidades.js) roda em `npm run lint:ai`, dentro de `npm run lint:docs`. Cada reprovação sai com `arquivo:linha` e uma etiqueta entre colchetes. O rigor tem dois degraus.

| Degrau | Estados | Conferência | Etiquetas |
|---|---|---|---|
| **Desenho completo** | Todos — é tudo o que se cobra em `Desenho` e `Construção` | Título e resumo; todos os campos do cabeçalho presentes, sem repetição; `ID` igual ao nome do arquivo; estado válido; dono nomeado; classe e autonomia válidas; "Segundo plano" começando com "não" ou com "sim" seguido de detalhe (a guarda cobra que haja texto depois do "sim"; que ele traga quota, prazo e desligamento é revisão), e obrigatório "sim" quando há operação A3; ao menos uma operação, sem repetição, cada uma dentro da matriz classe × autonomia; classe e autonomia do cabeçalho iguais à maior entre as operações; as doze ameaças, uma vez cada, respondidas; modelo escolhido; uma tabela por seção lida (2, 3.2, 4, 5, 7, 9, 10) | `titulo` `resumo` `cabecalho` `id` `estado` `dono` `classe` `autonomia` `segundo-plano` `operacoes` `operacao-classe` `operacao-autonomia` `matriz` `ameacas` `modelo` `tabela` |
| **No ar** | `Sombra`, `Canário`, `Ativa`, `Desligada` | Tudo do degrau anterior, mais: nenhum marcador de template, nem dentro de crase; contrato de cada operação preenchido, e reversão documentada nas de classe R3; as duas suítes existentes, com o nome que sai do ID, declarando a classe e o ID da ficha; modelo com versão e parâmetros; tabela de prompts com uma versão por linha; snapshot vigente igual à última linha do histórico, em ordem, e citando os prompts e o modelo das seções 4 e 5; última avaliação com modelo real, do snapshot vigente, no limiar da seção 6, com contagem, taxa e data coerentes; entidades persistidas com dado pessoal e retenção; desligamento, reversão, orçamento e amostra humana; conformidade respondida, com as linhas de LGPD e de regulação de IA; operações e prompts da ficha presentes em `srv/` | `placeholder` `operacoes` `suite` `modelo-pinado` `prompts` `snapshot` `avaliacao` `dados` `operacao` `conformidade` `ficha-x-codigo` |
| **Fora da ficha** | Sempre | Prompt publicado alterado, ou removido sem baixa; prompt fora da trava; arquivo fora do padrão em `srv/ai/prompts/`, inclusive em subpasta; trava ilegível; camada de IA no código sem ficha; inventário defasado ou ausente; nome de ficha fora do padrão | `prompt-imutavel` `trava` `prompt-nome` `camada-sem-ficha` `inventario` `ficha-nome` |

**Limites declarados.** A guarda lê texto, e há seis coisas que ela não prova — são do projeto, de teste próprio ou da revisão:

1. Que o registry do código tem **só** as operações da ficha, e qual versão de prompt cada call site usa. O elo é um teste que compara as chaves do registry com as operações das fichas.
2. Que a anotação de dado pessoal existe no modelo de dados e funciona — isso se prova em runtime, lendo a trilha de auditoria.
3. Que a operação "presente em `srv/`" é código vivo: o que ela confere é o literal, e um comentário o satisfaz.
4. Que a linha de `Última avaliação` saiu de uma execução: ela é conferida na coerência interna, não na origem. Digitá-la sem rodar a suíte é mentir para a ficha — classe `IA-3` da revisão.
5. Que a trava de prompts é a original: apagada, ela é recriada por `npm run gen:ai`, com aviso. A regravação aparece inteira no diff.
6. Que a capacidade R3 passou por `Sombra` e `Canário`, e que a quota do segundo plano é adequada: a ficha registra o estado atual, não o caminho.

## 5. Como criar e manter

1. **Criar a ficha:** `/new-ai-capability`, junto com o PLAN — a ficha nasce em `Desenho`, com o desenho completo.
2. **Criar as suítes:** a mesma skill, na ETAPA de avaliação e snapshot do PROMPT — as duas suítes e o arquivo de casos nascem dos esqueletos de `test/evals/support/`, com os casos que o PLAN desenhou.
3. **Editou a ficha:** `npm run gen:ai`, `npm run gen:index` se o arquivo é novo, e depois `npm run lint:docs`. O inventário e o INDEX entram na mesma mudança.
4. **Texto de prompt novo:** arquivo novo `srv/ai/prompts/<id-do-prompt>.v<N+1>.md`, call site apontando para ele e `npm run gen:ai` para registrar na trava — na ETAPA de código que o consome. A linha da seção 5 muda junto com o snapshot novo (passo 6), nunca antes. Nunca edite a versão publicada.
5. **Avaliou com modelo real:** cole no cabeçalho, sem alterar, a linha que a suíte imprime (`Linha para a ficha`). A skill `/run-evals` faz isso quando a avaliação é do snapshot vigente; quando é de um snapshot novo, quem registra é a ETAPA de avaliação e snapshot.
6. **Liberou:** linha nova no histórico da seção 10, citando os prompts e o modelo, e `Snapshot vigente` do cabeçalho apontando para ela.
7. **Baixa de prompt:** apague o arquivo **e** a linha dele em `prompts.lock.json`, na mesma mudança — só quando nenhuma ficha o cita e nenhum registro de geração dentro da retenção o referencia ([standard §8.2](../standards/ai-capabilities.md)).

## 6. Checklist de qualidade da ficha

- [ ] `npm run lint:ai` sai 0 no estado declarado.
- [ ] Toda operação do registry do código está na seção 2, com a mesma grafia.
- [ ] Cada resposta do modelo de ameaças cita evidência conferível: arquivo, caso de suíte ou teste.
- [ ] A métrica de sucesso da seção 1 é observável, e o baseline sem IA está escrito.
- [ ] O desligamento da seção 8 foi exercitado, não só descrito.
- [ ] A última avaliação é do snapshot vigente, a linha foi copiada da saída da suíte, e alguém que não construiu a capacidade leu as transcrições.
- [ ] O documento pode ser lido isoladamente por uma IA.

## 7. Fontes normativas

- [../standards/ai-capabilities.md](../standards/ai-capabilities.md) — a norma: princípios, arquitetura, classes, avaliação, snapshot, operação.
- [../process/templates/TEMPLATE_FICHA_IA.md](../process/templates/TEMPLATE_FICHA_IA.md) — esqueleto copiável da ficha.
- [../../scripts/check-ai-capacidades.js](../../scripts/check-ai-capacidades.js) — a guarda e o gerador do inventário.
- [../standards/testing.md](../standards/testing.md) — contrato das suítes, incluindo as de avaliação.
