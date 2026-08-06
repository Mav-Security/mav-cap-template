# TEMPLATE_GUIDE — Esqueleto de guia-receita

Esqueleto copiável para guias-receita: documentos que ensinam a estender o sistema num ponto de extensão previsto (novo provedor, novo tipo, novo módulo).

## Como usar

1. Copie tudo a partir do marcador "INÍCIO DO ESQUELETO" para um arquivo novo na pasta do domínio documentado (ex.: `docs/runtime/GUIDE_<TEMA>.md`), em SCREAMING_SNAKE_CASE.
2. Substitua os `<PLACEHOLDERS>` e apague os comentários `<!-- ... -->` de instrução.
3. Guia-receita é **referência reutilizável**, não plano de execução: para uma implementação concreta, ele é insumo do par PLAN/PROMPT — ver [`../PLAN_GUIDE.md`](../PLAN_GUIDE.md) e [`../PROMPT_GUIDE.md`](../PROMPT_GUIDE.md).
4. A skill `/new-guide` automatiza a cópia deste template.

---

<!-- ======================= INÍCIO DO ESQUELETO ======================= -->

# GUIDE — <Título da receita, ex.: Adicionar novo provedor de integração>

**Tipo:** guia de referência (receita reutilizável, não um PLAN)
**Audiência:** <quem vai executar a receita>
**Última revisão:** <AAAA-MM-DD>

---

## 0. Sobre este documento

<!-- 2 a 4 frases: o que esta receita permite fazer, qual ponto de extensão
     do sistema ela usa e quais documentos ela alimenta (normalmente um par
     PLAN/PROMPT por implementação concreta). -->

## 1. O que muda e o que NÃO muda

<!-- Tabela das camadas do sistema tocadas pela receita. "Nenhuma" é tão
     importante quanto "Extensão": delimita o ponto de extensão previsto. -->

| # | Camada | Arquivo(s) | Intervenção |
|---|---|---|---|
| 1 | <camada> | `<caminho>` | **Nenhuma** — <por que não precisa mudar> |
| 2 | <camada> | `<caminho>` | **Extensão** — <o que acrescentar, ex.: 1 linha no registry> |
| 3 | <camada> | `<caminho>` | **Novo arquivo** — <o que criar> |

**Regra:** se a implementação exigir tocar uma camada marcada "Nenhuma", pare e reavalie — quase sempre existe um caminho via extensão. Se realmente não existir, a decisão é arquitetural: registre um ADR antes de prosseguir.

## 2. Contrato

<!-- A assinatura, formato ou interface que TODA implementação desta receita
     deve respeitar: função exportada, campos obrigatórios do objeto
     normalizado, eventos emitidos. Use bloco de código com comentários. -->

```javascript
// <caminho do novo arquivo>
async function <funcaoContrato>(opts) {
  // opts obrigatórios:
  //   <campo>  — <significado>
  //   <campo>  — <significado>
  // Retorno obrigatório: { <shape> }
}

module.exports = { <funcaoContrato> };
```

<!-- Se há normalização de dados, tabela de campos obrigatórios: -->

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| `<campo>` | String | SIM | <papel do campo no restante do pipeline> |

## 3. Receita de implementação

<!-- Etapas numeradas, cada uma com arquivos tocados e passos concretos.
     Onde couber, indicar como validar a etapa (comando + resultado). -->

### Etapa 1 — <Criar o arquivo principal>

**Arquivos:** `<caminho>`

<!-- passos -->

### Etapa 2 — <Registrar no ponto de extensão>

**Arquivos:** `<caminho do registry/configuração>`

<!-- normalmente 1 linha; mostrar o diff mínimo -->

### Etapa 3 — <Configuração/parâmetros, se aplicável>

<!-- onde vive a configuração (env var, parâmetro persistido, destination),
     e onde documentá-la -->

### Etapa 4 — <Documentar>

<!-- qual doc atualizar (docs/api, docs/runtime, registro de parâmetros)
     — receita sem etapa de documentação está incompleta -->

## 4. Checklist de validação

<!-- Verificável após a implementação. Incluir SEMPRE ao menos um item de
     validação em runtime com comando e output esperado — checklist só de
     código é a porta aberta para o "pronto que não roda". -->

- [ ] `<arquivo novo>` exporta o contrato da §2 com a assinatura padrão.
- [ ] Registro feito no ponto de extensão (`<arquivo>`).
- [ ] <validação estática: grep/compile que comprova o wiring>
- [ ] <validação em runtime: comando exato + output esperado>
- [ ] Documentação atualizada (<quais docs>).
- [ ] Nenhuma camada marcada "Nenhuma" na §1 foi alterada.
- [ ] O documento pode ser lido isoladamente por uma IA.

## 5. Anti-padrões (não faça)

| Anti-padrão | Por que evitar | Alternativa |
|---|---|---|
| <atalho tentador> | <consequência concreta> | <caminho correto> |
| Alterar camada genérica para caso específico | Polui o núcleo; próximas implementações herdam o débito | Usar o ponto de extensão da §1 |
| Documentar campo/comportamento que ainda não existe | Consumidor (humano ou IA) age sobre algo fabricado | Documentar somente após implementar; planejado é marcado como pendente |

## 6. Fontes normativas

<!-- Links relativos para os docs do repo que sustentam a receita. -->

- `<link para o guia editorial da pasta do domínio>`
- `<link para ADR ou doc de arquitetura que embasa o ponto de extensão>`
- `<link para arquivos-fonte canônicos (registry, facade, schema)>`

<!-- ======================= FIM DO ESQUELETO ======================= -->
