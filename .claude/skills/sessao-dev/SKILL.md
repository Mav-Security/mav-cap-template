---
name: sessao-dev
description: Abre uma sessão autenticada de usuário temporário no DEV e exercita o artefato DEPLOYADO — serviço pela rota pública, dados pelo caminho da tela e os arquivos que o navegador baixa de dist/ conferidos contra a fonte. Use sempre que houver credencial de DEV na conversa ou o operador pedir verificação em ambiente real.
---

# /sessao-dev — exercitar o que está no ar, como o usuário

Abre a sessão e roda a bateria. **Quando** isto se aplica e **o que** tem de provar está em [PROMPT_GUIDE.md](../../../docs/process/PROMPT_GUIDE.md) §5.4; esta skill é o **como**, e não repete a norma.

## Entrada exigida

- Usuário e senha de um usuário **temporário de DEV**, informados pelo operador. Sem credencial, esta skill não se aplica: volte ao degrau de sonda.
- Nome do app CF do serviço (padrão `<produto>-srv`) e o do approuter (padrão `<produto>-shell`).
- Login no CF já feito (`cf apps` responde). Se não responder, **pare** e peça ao operador — `cf login` é ato dele.

## FASE 0 — Higiene, antes de qualquer requisição

1. A senha vai por **variável de ambiente** na invocação, nunca em arquivo e nunca repetida em várias linhas de comando.
2. O token pode ser cacheado no diretório de rascunho da sessão, e **é apagado na FASE 5**.
3. Nada de credencial entra no repositório. Se algo já estiver lá, isso é finding, não detalhe.

## FASE 1 — Rotas e credenciais do XSUAA

1. `cf apps` → anotar a rota do serviço e as **duas** do approuter. A que importa é a do **assinante** (prefixo do subdomínio); a do provider não carrega o tenant.
2. Ler `clientid`/`clientsecret`/`url` do bloco `xsuaa` de `cf env <app do serviço>` **em memória**, sem gravar.

## FASE 2 — Token direto, para falar com o serviço

*Password grant* no subdomínio **do assinante** (`https://<subdominio>.authentication.<região>.hana.ondemand.com/oauth/token`), com `grant_type=password`. Conferir no payload do JWT: `zid` é o tenant esperado e os escopos do produto estão lá.

- `invalid_grant` → **senha expirada ou errada**, não limitação do fluxo. Peça a senha nova; não conclua que o grant não é suportado.
- No subdomínio do **provider** a mesma chamada falha, e isso é esperado.

## FASE 3 — Sessão de navegador, para falar com o approuter

O approuter quer cookie, não *bearer*. Cookie jar por host, `redirect: 'manual'`, seguindo os saltos à mão:

1. `GET /<app>/` devolve um *kickoff* de ~750 bytes que grava três cookies **por JavaScript** (`signature`, `locationAfterLogin`, `fragmentAfterLogin`) e aponta a URL de `/oauth/authorize`. Esses três **não** vêm em `Set-Cookie`: grave-os no jar à mão.
2. Seguir `/oauth/authorize` cai na tela de login do XSUAA, que **não tem formulário local** — ela só traz um link para o tenant de Cloud Identity Services.
3. A tela do IdP tem `j_username`/`j_password` e campos ocultos de anti-CSRF e de contexto. **O POST vai para a URL COMPLETA da página, com a query do OAuth**, não para o caminho nu do atributo `action`. No caminho nu o IdP autentica (grava `IDP_USER`) e mesmo assim devolve `Missing parameters`, porque a sessão pré-login é rotacionada no login e leva o contexto junto; o sintoma no lado do serviço é `state_not_verified`.
4. Os redirecionamentos correm sozinhos até `/login/callback`, que abre `JSESSIONID` no approuter. Só então o app responde de verdade.

## FASE 4 — A bateria

1. **Autorização é real:** o serviço responde **401** sem token e 200 com ele.
2. **Dados pelo caminho da tela:** as mesmas leituras que o controller faz, em `/<app>/odata/v4/main/`, atravessando o approuter. `POST` exige buscar o `x-csrf-token` antes.
3. **Artefatos que o navegador baixa:** puxar da sessão o `manifest.json`, as views, os fragments, os controllers, os módulos compartilhados e os bundles. O `Component.js` servido é **minificado** e rastrear referências dentro dele não alcança view nem controller — use inventário explícito do app. As variantes `-dbg` são as legíveis. Receber a página de *kickoff* no lugar de um `.js` significa que a sessão caiu, não que o arquivo sumiu.
4. **Roteiro sobre o código servido**, não o do working tree: carregue os módulos baixados pelo molde AMD-em-node e rode as afirmações da entrega contra os dados reais.
5. **Cruzamento que cobre a vizinhança da renderização**, em cinco lentes, cada achado com um cético independente: paridade servido × `dist/` × fonte; bundles de idioma **depois de desescapar `\uXXXX`**, caçando mojibake e chave faltante; coluna×célula de cada tabela, em número e em ordem semântica; todo `{modelo>caminho}` da view contra quem o escreve no controller; e os namespaces de controle das views contra as libs do `manifest.json`.

Afirmação condicional mede-se **nos dois sentidos**: provar só "desligado → aviso" deixa passar a guarda paranoica que diria isso sempre.

## FASE 5 — Fecho

1. Apagar o token cacheado. Confirmar que sumiu.
2. Findings novos entram na tabela do PROMPT em execução e, quando forem dívida de produto, nos dois registries no mesmo ato — a dança é de [`/close-dt`](../close-dt/SKILL.md) e do [DT_GUIDE](../../../docs/process/DT_GUIDE.md).
3. No relatório, separar em duas frases o que foi **medido** e o que **continua sem prova**. A renderização continua sem prova, e a dívida de runtime **reduz** de escopo em vez de fechar. O juízo continua sem prova; o comportamento passa ao degrau de navegador quando ele existir (§5.4).

## O que esta skill NÃO faz

- Não executa `cf login` — é ato do operador. Não executa `npm run build` nem `cf deploy` porque eles são passo da [`/run-prompt`](../run-prompt/SKILL.md) (FASE 3, item 6), que a invoca **depois** de deployar; esta skill exercita o que já está no ar.
- Não grava nada no tenant: toda chamada da bateria é de leitura. Escrita só dentro de um PROMPT que a declare.
- Não executa operação git.
- Não conclui nada sobre renderização nem sobre juízo.
