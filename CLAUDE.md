# Instruções permanentes — {{PROJECT_NAME}}

## Contexto do projeto

- Produto: {{PRODUCT_DESCRIPTION}}
- Frontend: {{FRONTEND_STACK}}
- Backend: {{BACKEND_STACK}}
- Banco de dados: {{DATABASE}}
- Gerenciador de pacotes: {{PACKAGE_MANAGER}}
- Desenvolvimento: `{{DEV_COMMAND}}`
- Lint: `{{LINT_COMMAND}}`
- Testes: `{{TEST_COMMAND}}`
- Build: `{{BUILD_COMMAND}}`
- O desenvolvimento ocorre com Claude Code.
- Detecte e respeite a stack, a arquitetura e os componentes realmente existentes. Não substitua tecnologias nem altere APIs públicas sem necessidade e autorização.

## Skill obrigatória para UI/UX

Use explicitamente `/ui-ux-pro-max`, localizada em `.claude/skills/ui-ux-pro-max/`, em qualquer tarefa que envolva UI, UX, landing pages, dashboards, sistemas administrativos, SaaS, componentes visuais, design system, tipografia, cores, layout, responsividade, acessibilidade, animações, microinterações, estados de interface ou revisão visual.

Não replique a skill neste arquivo nem modifique seus arquivos internos. Ao executar sua busca no Claude Code, resolva o script a partir de `.claude/skills/ui-ux-pro-max/scripts/search.py`.

### Pesquisa interna

A pesquisa da skill é lexical e baseada em BM25:

- Traduza internamente as consultas para inglês.
- Combine termos específicos de produto, público, setor e interface.
- Informe o domínio explicitamente quando houver ambiguidade e consulte domínios separados quando necessário.
- Não baseie todo o design em uma consulta genérica.
- Avalie criticamente os resultados e valide a adequação de qualquer default.

### Processo antes da implementação visual

Antes de escrever componentes visuais:

1. Identifique produto, público e objetivo da página ou tela.
2. Detecte a stack realmente instalada.
3. Consulte `/ui-ux-pro-max` em inglês e gere ou recupere o design system.
4. Verifique `MASTER.md` e eventuais overrides da página.
5. Defina cores, tipografia, tokens, espaçamento, densidade, layout e anti-patterns.
6. Defina responsividade, movimento e estados relevantes do produto.
7. Informe resumidamente a direção escolhida antes de implementar, exceto em mudanças visuais pequenas e bem delimitadas.

## Direção visual e conteúdo

A interface deve ter direção deliberada, coerente com o produto e o público, e continuar operacional. Evite aparência genérica de geração automática, especialmente:

- gradientes roxos ou azuis sem relação com a marca;
- glassmorphism indiscriminado, arredondamento excessivo, cards dentro de cards e excesso de sombras ou brilhos;
- hero sempre centralizado e seções repetitivas em três colunas;
- excesso de badges, pills e ícones decorativos em títulos;
- tipografia sem direção, textos genéricos e espaçamento exagerado sem função;
- estatísticas, depoimentos, clientes, resultados ou logos não autorizados;
- layouts bonitos, mas pouco operacionais.

Não invente métricas, depoimentos, clientes ou resultados. Quando faltarem informações, use conteúdo claramente provisório. Prefira textos ligados à função real do produto, botões com ações concretas, erros com causa e próximo passo e empty states que orientem o usuário.

## Movimento

Animações devem orientar atenção, explicar relações, fornecer feedback ou melhorar a percepção de qualidade.

- Sistemas e dashboards: intensidade de motion entre 3 e 5.
- Landing pages: entre 5 e 7.
- Acima de 7 somente com justificativa explícita.
- Priorize microinterações; use `transform` e `opacity` sempre que possível.
- Respeite `prefers-reduced-motion` e dispositivos móveis ou menos potentes.

Evite animar tudo, repetir `fade-up` em todas as seções, scroll hijacking, parallax excessivo, transições lentas, movimento decorativo, layout shift e uso indiscriminado de `pin`, `scrub` ou efeitos de texto.

Não adicione GSAP, Motion, Lenis ou outra dependência de produção sem verificar as dependências existentes. Para uma nova dependência, justifique a necessidade e peça autorização.

## Estados do produto

Quando aplicável, cubra loading, skeleton, vazio, erro, sucesso, sem permissão, resultado parcial, offline, confirmação destrutiva, conteúdo longo, paginação, filtros sem resultados e layouts desktop, tablet e mobile.

## Desenvolvimento e segurança

- Preserve a arquitetura e reutilize componentes existentes; evite componentes monolíticos e variações desnecessárias.
- Use tokens em vez de valores arbitrários repetidos.
- Não exponha segredos ou chaves privadas.
- No backend e no banco de dados, respeite autenticação, autorização e políticas de acesso.
- Não instale dependências de produção sem justificar a necessidade.
- Não altere configurações globais da máquina sem autorização.

## Qualidade antes da entrega

Antes de considerar uma tarefa concluída, conforme aplicável:

1. Execute os comandos configurados de lint, testes e build, além de typecheck quando disponível.
2. Abra ou inspecione a aplicação renderizada; não conclua apenas porque compilou.
3. Verifique desktop e mobile, overflow e conteúdo cortado.
4. Verifique foco por teclado, contraste, labels e acessibilidade.
5. Verifique loading, vazio, erro, sucesso e demais estados relevantes.
6. Revise animações, console e erros de runtime.
7. Corrija os problemas encontrados e registre o que não pôde ser validado.

## Comunicação final

Ao concluir, informe arquivos alterados, decisões principais, testes executados e não executados, dependências adicionadas e limitações ou pendências.
