# Instruções permanentes — Ramos Tecnologia V2

## 1. Contexto do projeto

- **Produto:** site institucional one-page da Ramos Tecnologia, estúdio digital brasileiro
  que desenvolve landing pages, sites institucionais, sistemas web, aplicativos, bots,
  automações e soluções digitais personalizadas, e faz gerenciamento de redes sociais.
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
- **Build:** `npm run build` (export estático em `out/`, por `output: "export"`)
- **Auditoria de motion:** `npm run audit:motion`
- **Testes:** não há suíte automatizada nesta fase. Não invente um comando de teste;
  se criar testes, registre o script real aqui.
- **Hospedagem (desde 2026-12-15):** Hostinger, como site estático em `public_html` de
  `ramostecnologia.net`. Redirecionamentos e cache vivem em `public/.htaccess`,
  `public/videos/.htaccess` e `public/brand/.htaccess` (`headers()` do Next não vale no
  export estático). DNS na Cloudflare, em "Somente DNS". Registro completo em
  `docs/V2-DIAGNOSTICO-FINAL.md` §10, "Hospedagem".
- **Deploy:** automático a cada push no `main`, por `.github/workflows/deploy-hostinger.yml`
  (build no GitHub Actions + FTP com TLS). **Push no `main` publica o site.**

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
- **Atendimento:** todo o Brasil, de forma remota. Reuniões, quando necessárias, são feitas
  por Google Meet.
  - A estrutura de conteúdo está preparada para internacionalização futura (pt-BR agora, `en` depois).
  - **Não** crie seletor de idioma agora. **Não** afirme atendimento internacional atual.
- **Serviços principais (7):** landing pages; sites institucionais; sistemas web; aplicativos;
  bots e automações; soluções digitais personalizadas; gerenciamento de redes sociais.
  - **Redes sociais — escopo informado pelo dono (2026-12-15 e 2026-12-17):** hoje só
    Instagram. Criação de posts, imagens e artes; edição de vídeo quando o post precisa;
    publicação e agendamento; gestão do perfil, incluindo a edição da biografia para deixar o
    perfil mais profissional. O cliente pode contratar um pacote de postagens. Não afirme nada
    além disso: sem quantidade de posts, valor ou plano do pacote, sem anúncios pagos, sem
    métricas, sem número de seguidores, sem resultados prometidos, sem outras redes.
- **Como o projeto é feito (informado pelo dono, 2026-12-15):** o projeto é construído conforme
  o que o cliente informa na reunião. Depois da criação, são feitos testes sobre o que foi pedido.
  Uma funcionalidade nova, fora do que foi pedido, pode ou não ser cobrada — é avaliada caso a caso.
  Não transforme isso em garantia, prazo ou promessa de correção gratuita.
- **Informado pelo dono (2026-12-17):**
  - **Prazo:** estimado depois da conversa com o cliente, quando o tipo de projeto já foi
    entendido; então é definido e informado ao cliente. Não escreva "junto com a proposta".
  - **Testes:** acontecem antes da publicação. O projeto só é finalizado e entregue depois de
    todos os testes necessários, funcionando como deve.
  - **Entrega e suporte:** sem a assinatura mensal, o cliente recebe o serviço contratado
    funcionando, mas sem suporte. Com a assinatura, tem suporte sempre que precisar.
  - **Hospedagem:** gratuita por 12 meses, sem condição, para todo cliente que fecha projeto.
    Não diga nada sobre o que acontece depois dos 12 meses.
  - **Domínio:** se o cliente já tem um domínio, a Ramos usa esse domínio no projeto.
  - **Textos e imagens:** preparados pela Ramos. Não há sessão de fotos nem ida ao local.
  - **Anúncios pagos:** a Ramos não trabalha com eles. Não mencione anúncios em lugar nenhum.
- **Serviços complementares:** manutenção; hospedagem; configuração e gerenciamento de domínio;
  suporte continuado mediante assinatura mensal.
- **Condições comerciais:** pagamento por Pix; pagamento por cartão; prazo variável conforme
  o projeto; hospedagem gratuita por 12 meses em todo projeto fechado (informado pelo dono,
  2026-12-17); suporte continuado condicionado à assinatura mensal.
- **Instagram:** `@ramostecnologia.ofc` — https://www.instagram.com/ramostecnologia.ofc/
- **Projetos reais (apenas dois):**
  - Elisângela Neri — Fisioterapia & Pilates · projeto de cliente · landing page ·
    https://elisangelaneri.com.br/
  - Douglas Brito — Fisioterapia · projeto de cliente · landing page ·
    https://dbfisioterapia.com.br/
  - As capas em vídeo do portfólio são gravações dos sites desses dois clientes. Os dois
    clientes autorizaram o uso (confirmado pelo dono em 2026-12-15).

### Dados de contato e pendências (não invente substitutos)

| Dado                | Estado                                            | Onde vive                     |
| ------------------- | ------------------------------------------------- | ----------------------------- |
| Número de WhatsApp  | **fornecido** (2026-12-15)                        | `NEXT_PUBLIC_WHATSAPP_NUMBER` |
| Domínio / canonical | **fornecido** (2026-12-15): `ramostecnologia.net` | `NEXT_PUBLIC_SITE_URL`        |
| E-mail profissional | **ainda será criado**                             | `NEXT_PUBLIC_CONTACT_EMAIL`   |
| Direct do Instagram | alternativa de contato quando não há envio        | `src/content/site.ts`         |

O número real vive só em `.env.local` (não versionado) e no secret `NEXT_PUBLIC_WHATSAPP_NUMBER`
do GitHub Actions, que o deploy usa no build. Não o copie para código, docs ou commits.
O domínio entra no build pelo workflow de deploy e, localmente, pelo `.env.local`.

Quando uma variável está vazia, o site degrada com segurança: o formulário permanece
funcional e validável e, em vez de enviar, monta a mensagem e oferece copiá-la ou abrir o
Direct do Instagram, com um estado explícito de indisponibilidade junto à ação.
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
- **CTA primário (decisão D5, 2026-12-15):** fundo `#2563EB` (`--color-cta`) com texto branco
  (5,17:1); hover `#1D4ED8` (6,70:1); active `#1E40AF`. `--color-blue` (`#2E7BFF`) continua
  sendo o azul elétrico de progresso, foco e estados — não é fundo de botão com texto branco.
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
   textuais e percorre o vídeo real do Hero (versões desktop e mobile). A mesma timeline
   conduz texto e vídeo. A composição abstrata em CSS continua obrigatória como primeira
   pintura e como fallback se o vídeo faltar ou falhar.
2. **Serviços empilhados** — os sete serviços principais progridem como pilha de cards; o
   anterior reduz escala e luz enquanto o seguinte se posiciona sobre ele.
3. **Portfólio imersivo** — frames grandes, máscaras e progressão controlada pelo scroll.

### Motores e proibições

- **GSAP + ScrollTrigger são os donos de todo motion ligado à rolagem** (pin, scrub,
  parallax, revelações por scroll, timelines de cena).
- **Pacote `motion` (gratuito) — autorizado em 2026-12-15 (decisão D4)** apenas para
  interações de componente: hover, press, entrada e saída de modal, layout e gestos.
  Salvaguardas obrigatórias:
  - nunca anima nada ligado à rolagem;
  - nunca anima o mesmo nó que o GSAP;
  - import por componente, com `LazyMotion` para conter o peso;
  - estado de `prefers-reduced-motion` projetado também nesses componentes;
  - justificar a instalação na entrega em que ele entrar (ainda não está instalado).
- **Plugins do GSAP:** no `gsap` 3.15 instalado, `SplitText` e `Flip` vêm no próprio pacote,
  sob a licença padrão gratuita da GreenSock. Podem ser usados sem nova dependência.
  `ScrollSmoother` continua proibido (é smooth-scroll).
- **Proibido sem autorização explícita:** Lenis, Framer Motion (`framer-motion`), Motion+
  (pago), Anime.js, GSAP duplicado, Three.js, WebGL, qualquer outra biblioteca de animação
  ou de smooth-scroll.
- **Legado a remover:** a aurora WebGL da chamada final (`soft-aurora.tsx`, dependência `ogl`)
  viola esta seção. Decisão D3 (2026-12-15): trocar pelo fallback em CSS que já existe e
  remover `ogl` do `package.json`. Não crie nada novo sobre ela.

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

## 8. Estratégia de assets

**Mídia real já em uso (estado de 2026-12-15):**

- vídeo do Hero, em duas versões: desktop (≥ 1024px) e mobile (< 1024px);
- capas em vídeo dos dois projetos do portfólio — gravações dos sites dos clientes, com uso
  autorizado por eles;
- símbolo da marca e os ícones `icon.png` / `apple-icon.png`.

Os demais slots continuam como placeholders abstratos. Mídia real nova entra uma a uma.

- Placeholders são composições abstratas de marca criadas com **CSS** (gradientes, formas,
  grid, luz, textura discreta). Nunca exibem a palavra "placeholder" ao visitante.
- **Proibido:** gerar imagens ou vídeos por IA, usar banco de imagens, pessoas genéricas,
  rostos fictícios, recriar telas falsas dos projetos, baixar mídia de terceiros.
  Gravar ou capturar o site de um cliente só com autorização dele.
- **Permitido (decisão D13):** gerar a imagem de prévia de link (Open Graph) com `next/og`,
  usando só a tipografia, as cores e o símbolo da marca.
- Proporções e dimensões finais são preservadas para evitar layout shift.
- Caminhos e estado de cada asset vivem em uma configuração tipada (`src/config/assets.ts`).
  Todo componente funciona corretamente com o asset ausente.
- Inventário completo em `docs/V2-ASSETS-PENDING.md`. Atualize-o ao adicionar, substituir ou
  remover mídia. Vídeos sem referência no código não ficam em `public/` (decisão D12).

### Vídeo do Hero

O vídeo real é percorrido pela timeline de scrub do Hero, com fontes separadas para desktop e
mobile. Regras:

- a composição abstrata em CSS é a primeira pintura e o fallback se o vídeo faltar ou falhar;
- sob `prefers-reduced-motion` o vídeo não é baixado e o Hero fica legível em fluxo normal;
- não afirme que seeking ou scrub foi validado em aparelho real sem ter testado nele
  (iOS e Android, inclusive no navegador interno do Instagram).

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
- Sem Three.js e sem WebGL nesta implementação (a aurora `ogl` é legado a remover — ver §7).
- O tráfego principal é celular, no navegador interno do Instagram: mídia abaixo da dobra não
  baixa antes de ser necessária, e o peso do primeiro carregamento é tratado como requisito.

## 12. Segurança e limites operacionais

- Não exponha segredos, chaves ou tokens. Segredos vivem em `.env.local` (ignorado pelo Git);
  `.env.example` documenta as variáveis **sem valores reais**.
- Apenas variáveis realmente públicas usam o prefixo `NEXT_PUBLIC_`.
- Não altere `.mcp.json`, credenciais, skills instaladas ou configurações globais da máquina.
- Não instale dependência de produção sem justificar a necessidade.
- Não publique o repositório, não faça push e não faça deploy sem autorização expressa.
  Lembre que push no `main` dispara o deploy na Hostinger.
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
9. Teste o formulário **com e sem** `NEXT_PUBLIC_WHATSAPP_NUMBER` configurado. Para o caso
   sem número, rode o dev server com a variável vazia só no processo; nunca apague o valor
   real do `.env.local` para testar.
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
