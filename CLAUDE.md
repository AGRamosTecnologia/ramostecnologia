# Instruções permanentes — Ramos Tecnologia V2

## 1. Contexto do projeto

- **Produto:** site institucional one-page da Ramos Tecnologia, estúdio digital brasileiro
  que desenvolve landing pages, sites institucionais, sistemas web, aplicativos, bots,
  automações e soluções digitais personalizadas.
- **Natureza:** projeto **greenfield**. A V2 foi construída do zero neste workspace.
  Nada foi copiado, importado, remodelado ou derivado da versão 1.
- **Proibição permanente:** não leia, não audite, não importe e não referencie
  `C:\Dev\ramos-tecnologia` (V1). Se algum fato comercial faltar, pergunte — não recupere da V1.
- **Frontend:** Next.js 16 (App Router) + React 19 + TypeScript 5 + Tailwind CSS 4.
- **Backend:** nenhum. Sem banco de dados, sem autenticação, sem API própria.
  A conversão acontece via `wa.me` (WhatsApp) montado no cliente.
- **Gerenciador de pacotes:** npm.
- **Desenvolvimento:** `npm run dev`
- **Lint:** `npm run lint`
- **Typecheck:** `npm run typecheck`
- **Formatter:** `npm run format` / `npm run format:check`
- **Build:** `npm run build`
- **Auditoria de motion:** `npm run audit:motion`
- **Testes:** não há suíte automatizada nesta fase. Não invente um comando de teste;
  se criar testes, registre o script real aqui.

Detecte e respeite a stack, a arquitetura e os componentes realmente existentes.
Não substitua tecnologias nem altere APIs públicas sem necessidade e autorização.

## 2. Formato e arquitetura da página

- O site é **one-page**. Detalhes de serviços e projetos abrem em **modais**.
- Não crie rotas ou páginas separadas para serviços e projetos.
- Ordem narrativa das seções (a progressão pode ser refinada, nunca quebrada):

  Header → Hero → Dores e Transformação → Faixa de posicionamento → Serviços
  (cards empilhados) → Portfólio imersivo → Processo → Ramos Tecnologia →
  Fundadores → Manutenção/Hospedagem/Domínio/Suporte → FAQ → Chamada final → Rodapé.

- Formulário inteligente para WhatsApp e modais são montados sobre a página.
- **Conteúdo centralizado:** todo fato comercial, serviço, projeto, FAQ, link e caminho de
  asset vive em módulos tipados sob `src/content/` e `src/config/`.
  Não espalhe fatos dentro de componentes. Componentes consomem dados, não os declaram.

## 3. Fatos reais — fonte única de verdade

Estes dados são verificados. Não altere, não expanda, não "melhore" com informação inventada.

- **Empresa:** Ramos Tecnologia.
- **Fundadores e desenvolvedores:** **Ana Luz** (fundadora e desenvolvedora) e
  **Paulo Luz** (fundador e desenvolvedor).
  - Use **somente** "Ana Luz" e "Paulo Luz" em toda a interface. Nomes civis completos são proibidos.
  - Mesma função, mesmo peso visual, mesma hierarquia, mesmo enquadramento, descrições equivalentes.
- **Atendimento:** todo o Brasil.
  - A estrutura de conteúdo está preparada para internacionalização futura (pt-BR agora, `en` depois).
  - **Não** crie seletor de idioma agora. **Não** afirme atendimento internacional atual.
- **Serviços principais:** landing pages; sites institucionais; sistemas web; aplicativos;
  bots e automações; soluções digitais personalizadas.
- **Serviços complementares:** manutenção; hospedagem; configuração e gerenciamento de domínio;
  suporte continuado mediante assinatura mensal.
- **Condições comerciais:** pagamento por Pix; pagamento por cartão; prazo variável conforme
  o projeto; suporte continuado condicionado à assinatura mensal.
- **Instagram:** `@ramostecnologia.ofc` — https://www.instagram.com/ramostecnologia.ofc/
- **Projetos reais (apenas dois):**
  - Elisângela Neri — Fisioterapia & Pilates · projeto de cliente · landing page ·
    https://elisangelaneri.com.br/
  - Douglas Brito — Fisioterapia · projeto de cliente · landing page ·
    https://douglasbritofisio.netlify.app/

### Pendências reais (não invente substitutos)

| Dado                | Estado                | Onde vive                     |
| ------------------- | --------------------- | ----------------------------- |
| Número de WhatsApp  | **não fornecido**     | `NEXT_PUBLIC_WHATSAPP_NUMBER` |
| Domínio / canonical | **não fornecido**     | `NEXT_PUBLIC_SITE_URL`        |
| E-mail profissional | **ainda será criado** | `NEXT_PUBLIC_CONTACT_EMAIL`   |

Quando uma variável está vazia, o site degrada com segurança: o formulário permanece
funcional e validável, mas o envio é bloqueado com um estado explícito de indisponibilidade.
Nunca gere uma URL `wa.me` inválida, um e-mail fictício ou um canonical inventado.

## 4. Conteúdo proibido

Nunca adicione: depoimentos, estudos de caso, métricas, contadores de resultado, clientes
fictícios, prêmios, certificações, valores, parcelamento, planos, prazos fixos, garantias,
descontos, equipe além de Ana Luz e Paulo Luz, escritório, departamentos, atendimento
internacional atual, pessoas genéricas, rostos gerados, telas falsas de projeto,
número de WhatsApp, e-mail ou domínio inventados.

Estrutura de depoimentos pode existir desativada e fora da renderização — nunca com texto fictício.

## 5. Skills obrigatórias

### `/ui-ux-pro-max` (`.claude/skills/ui-ux-pro-max/`)

Obrigatória em qualquer tarefa de UI, UX, landing, componente visual, design system,
tipografia, cor, layout, responsividade, acessibilidade, estados de interface ou revisão visual.

- Script: `.claude/skills/ui-ux-pro-max/scripts/search.py`.
- Pesquisa é lexical (BM25): **consulte em inglês**, combine produto + setor + público + tom,
  informe `--domain` quando houver ambiguidade.
- **Design system persistido em `design-system/ramos-tecnologia/MASTER.md`.** Leia antes de
  qualquer trabalho visual. Overrides de seção vão em `design-system/ramos-tecnologia/pages/`.
- O `MASTER.md` foi **deliberadamente adaptado**: a paleta gerada pela skill (roxo `#7C3AED`
  - verde `#22C55E`) foi rejeitada por conflitar com a identidade da Ramos e com a proibição
    de gradiente roxo genérico. A estrutura, o tier de motion e as regras de acessibilidade da
    skill foram mantidos. Não regenere o MASTER com `--force` sem autorização.

### `/build-cinematic-motion` (`.claude/skills/build-cinematic-motion/`)

Obrigatória em qualquer tarefa de motion, scroll, timeline, pin, scrub, parallax, revelação
ou diagnóstico de animação.

- A skill de UI/UX decide o **sistema visual**. A skill cinematográfica decide o
  **comportamento temporal**. Uma não anula a outra.
- Auditoria: `npm run audit:motion` (equivale a
  `node .claude/skills/build-cinematic-motion/scripts/audit-motion.mjs .`).
  Trate os achados como prompts de revisão, não como diagnóstico infalível.

Não replique, não modifique e não versione alterações nos arquivos internos das skills.

## 6. Direção visual

Estúdio digital premium, tecnológico e cinematográfico. Detalhe completo em
`design-system/ramos-tecnologia/MASTER.md`.

- **Base:** azul-marinho quase preto (nunca `#000000` puro).
- **Assinatura:** azul elétrico.
- **Acento raro e pontual:** dourado. Champanhe como suporte quente.
- **Texto:** branco e cinzas claros.
- Profundidade, contraste, iluminação controlada, composição assimétrica quando fizer sentido,
  áreas de respiro entre cenas intensas.

A Ramos **não** deve parecer: cripto, game, cassino, banco, joalheria, empresa espacial ou
template genérico de IA. A futura imagem espacial é atmosfera narrativa, não segmento.

**Evite:** excesso de glow; estrelas em todas as seções; borda azul em todo elemento; cards
idênticos; gradiente em todo texto; glassmorphism indiscriminado; cards dentro de cards;
ícones genéricos; código aleatório decorativo; robôs, cérebros digitais e circuitos clichê;
layout inteiro centralizado; elementos flutuando sem propósito; hero sempre centralizado;
seções repetitivas em três colunas; excesso de badges e pills; espaçamento exagerado sem função;
aparência reconhecível de template do 21st.

**Conteúdo textual:** botões com ações concretas, erros com causa e próximo passo, empty states
que orientam. A Ramos é a **protagonista** da narrativa — o cliente aparece com uma dificuldade,
a Ramos chega com conhecimento, direção e desenvolvimento. Sem estética literal de super-herói,
quadrinhos, capas ou personagens.

## 7. Sistema de motion

**Nível: Cinematic.** Três efeitos-assinatura obrigatórios, apoiados por movimento complementar discreto.

1. **Hero cinematográfico** — cena fixada (pin) com timeline de scrub que troca os momentos
   textuais e recompõe a cena. Funciona **sem vídeo e sem imagem real**.
   O fundo é uma **cena procedural de partículas em WebGL** que atravessa sete estados
   (globo → compressão → ampulheta → torção → coluna → abertura → paisagem galáctica),
   controlada pelo **mesmo** progresso da timeline do texto. Detalhe em
   `docs/V2-MOTION-MAP.md` §3.2.
2. **Serviços empilhados** — os seis serviços progridem como pilha de cards; o anterior reduz
   escala e luz enquanto o seguinte se posiciona sobre ele.
3. **Portfólio imersivo** — frames grandes, máscaras e progressão controlada pelo scroll.

### Motores e proibições

- **GSAP + ScrollTrigger são os únicos motores de motion da narrativa.**
- **Three.js / WebGL: AUTORIZADO em 2026-08-15, com escopo restrito.**
  A autorização cobre **exclusivamente** a cena procedural de partículas do fundo do Hero
  (`src/components/sections/hero/particles/`). Three.js **não** anima nenhuma outra seção,
  não controla scroll e não cria ScrollTrigger próprio — ele apenas **lê** o progresso da
  timeline do Hero. Estender WebGL a qualquer outra seção exige nova autorização.
- **Proibido sem autorização explícita:** Lenis, Framer Motion, Motion, GSAP duplicado,
  React Three Fiber, pós-processamento, qualquer segunda biblioteca de animação ou smooth-scroll.
- Plugins pagos do GSAP (SplitText, Flip Club) não são usados — revelação por linha/palavra
  é implementada de forma autoral.

### Regras técnicas invioláveis

- Uma atração focal por vez. Sem scroll-jacking. CTAs estáveis.
- `transform` e `opacity` para movimento frequente. Sem animar width/height/top/left/blur em área grande.
- **Nunca anime o próprio nó fixado (pinned).** Anime um filho interno.
- Use `gsap.matchMedia()`. `ScrollTrigger.matchMedia()` está depreciado e é proibido.
- Cleanup completo com `mm.revert()` / `ctx.revert()` no unmount. Comportamento correto sob React Strict Mode.
- **Nunca** `ScrollTrigger.killAll()` em cleanup de componente.
- Sem listeners pesados de scroll, sem `setState` do React por frame — escreva em refs ou CSS custom properties.
- Sem timelines duplicadas. Sem `markers` em produção.
- Sem movimento infinito próximo a formulário ou leitura longa.
- Sem dependência de cursor no mobile. Sem pin pesado imediatamente após outro pin.
- Seletores sempre escopados ao root do componente.

### Responsividade do motion

Comportamento próprio para desktop largo, notebook, tablet, celular grande, convencional e
pequeno. No mobile: distâncias e durações menores, pins simplificados, sem galeria horizontal
obrigatória, parallax reduzido, sem overflow horizontal, sem travar o scroll.
Não entregue desktop reduzido.

### `prefers-reduced-motion`

Estado alternativo **completo e projetado**, não `animation: none` global.
Remova scrub, grandes deslocamentos, parallax, pins longos, flashes e autoplay futuro.
Preserve hierarquia, textos, CTAs, formulários e modais — todo o conteúdo do Hero fixado
deve permanecer legível em fluxo normal.

## 8. Estratégia de assets (placeholders)

**Nesta fase, toda mídia é placeholder abstrato.** Imagens, fotografias, vídeos e capturas
reais entram depois, uma a uma, nos ajustes finos.

- Placeholders são composições abstratas de marca criadas com **CSS** (gradientes, formas,
  grid, luz, textura discreta). Nunca exibem a palavra "placeholder" ao visitante.
- **Proibido:** gerar imagens ou vídeos por IA, usar banco de imagens, pessoas genéricas,
  rostos fictícios, recriar telas falsas dos projetos, baixar mídia, capturar os sites dos clientes.
- Proporções e dimensões finais são preservadas desde já para evitar layout shift.
- Caminhos e estado de cada asset vivem em uma configuração tipada (`src/config/assets.ts`).
  Todo componente funciona corretamente com o asset ausente.
- Inventário completo em `docs/V2-ASSETS-PENDING.md`. Atualize-o ao adicionar ou substituir mídia.

### Vídeo do Hero

A arquitetura aceita futuramente poster + MP4 + WebM, isolada e documentada.
Nesta fase **não existe vídeo real**: não implemente vídeo fictício, não baixe mídia e
não afirme que seeking ou scrub de vídeo foi validado. O fallback abstrato é o estado corrente —
e a ausência de vídeo **não** justifica um Hero estático.

## 9. MCP 21st — fornecedor controlado

Hierarquia de decisão, nesta ordem: (1) fatos, objetivos e identidade da Ramos;
(2) `ui-ux-pro-max`; (3) `build-cinematic-motion`; (4) 21st como catálogo opcional de
componentes isolados.

- O 21st **não** define direção criativa, design system, arquitetura de página ou linguagem de motion.
- Padrão do projeto: **implementação autoral**. Zero instalações é o resultado preferido.
- Limites por etapa: shortlist ≤ 5 candidatos, ≤ 2 instalações.
- **Proibido:** geração por IA do 21st, templates completos, publicar componentes/temas/templates,
  comprar créditos, qualquer ação paga, e introduzir dependência redundante por causa de um componente.
- Nunca exponha a API key, tokens ou headers. `.mcp.json` referencia apenas `${API_KEY_21ST}`.

## 10. Acessibilidade

- HTML semântico, hierarquia correta de títulos, ordem de leitura coerente com a visual.
- Contraste mínimo 4.5:1 para texto, 3:1 para elementos gráficos — inclusive durante crossfades
  e sobre fundos em movimento.
- Navegação completa por teclado, foco sempre visível, alvos de toque ≥ 44×44px.
- Modais: `role="dialog"`, `aria-modal`, focus trap, fechamento por Esc e por overlay,
  restauração de foco no gatilho.
- Formulário: labels visíveis, `aria-invalid`, erro próximo ao campo com `role="alert"`,
  foco no primeiro campo inválido, mensagens com causa e próximo passo.
- Acordeão: `<button>` real, `aria-expanded`, `aria-controls`.
- Texto dividido para animação expõe um único nome acessível; fragmentos decorativos ficam `aria-hidden`.
- Nada essencial depende de cor isolada, de hover, de animação concluída ou do scroll.

## 11. Performance

- `transform` e `opacity` prioritários. Orçamento próximo de 16ms por frame.
- Fronteiras `"use client"` mínimas — estrutura e copy estática ficam em Server Components.
- Lazy loading abaixo da dobra; dimensões e `aspect-ratio` sempre definidos; CLS próximo de zero.
- Fontes otimizadas via `next/font` (self-hosted, sem requisição a CDN externa).
- Cleanup de timelines, listeners e observers. Sem múltiplos runtimes de animação.
- **WebGL apenas no fundo do Hero** (ver §7). Regras obrigatórias dessa cena:
  carregamento por `next/dynamic` com `ssr: false`, fora do bundle inicial; densidade
  adaptativa (40k desktop / 15k mobile); `devicePixelRatio` limitado; zero alocação no
  render loop; loop pausado fora da viewport e com `document.hidden`; `dispose()` completo
  de geometria, material e renderer no unmount; fundo estático sempre presente por baixo.
- Sem pós-processamento, sem bloom, sem sombras, sem texturas grandes.

## 12. Segurança e limites operacionais

- Não exponha segredos, chaves ou tokens. Segredos vivem em `.env.local` (ignorado pelo Git);
  `.env.example` documenta as variáveis **sem valores reais**.
- Apenas variáveis realmente públicas usam o prefixo `NEXT_PUBLIC_`.
- Não altere `.mcp.json`, credenciais, skills instaladas ou configurações globais da máquina.
- Não instale dependência de produção sem justificar a necessidade.
- Não publique o repositório, não faça push e não faça deploy sem autorização expressa.
- Não execute comandos destrutivos.

## 13. Qualidade antes da entrega

1. `npm run format` → `npm run lint` → `npm run typecheck` → `npm run build`.
2. `npm run audit:motion` e revisão manual dos apontamentos.
3. Inspecione a aplicação renderizada. Compilar não é concluir.
4. Percorra a página inteira em desktop largo, notebook, tablet e mobile estreito.
5. Verifique overflow horizontal, conteúdo cortado, pins, spacers e timelines duplicadas.
6. Verifique foco por teclado, contraste, labels e leitura por tecnologia assistiva.
7. Verifique loading, vazio, erro, sucesso, sem permissão e demais estados relevantes.
8. Teste `prefers-reduced-motion`, resize, back/forward, recarregamento e links externos.
9. Teste o formulário **com e sem** `NEXT_PUBLIC_WHATSAPP_NUMBER` configurado.
10. Verifique o console. Confirme que nenhum `markers: true` sobreviveu.
11. Corrija o que for encontrado e **registre o que não pôde ser validado**.

## 14. Comunicação final

Ao concluir uma tarefa, informe: arquivos criados e alterados; decisões principais;
comandos executados e seus resultados; o que não foi executado e por quê; dependências
adicionadas com justificativa; e limitações ou pendências reais. Não esconda limitações.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
