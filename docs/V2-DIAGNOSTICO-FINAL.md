# Diagnóstico para os ajustes finais — Ramos Tecnologia V2

- **Data:** 2026-12-15 (fases 0 e 1 concluídas no mesmo dia — ver §10)
- **Fase:** estudo. Nenhum arquivo de código foi alterado.
- **Objetivo dos ajustes finais:** colocar o site no link da bio do Instagram (`@ramostecnologia.ofc`) e entregá-lo a clientes para divulgação.
- **Consequência:** o tráfego principal será mobile, dentro do navegador interno do Instagram, e a prévia do link precisa aparecer bem quando ele for colado no WhatsApp.
- **Fontes:** quatro estudos feitos por subagentes (motion e arquitetura; conteúdo, SEO e acessibilidade; QA de build e renderização; instalação de skills) e o grafo do graphify. Os achados de severidade alta foram conferidos no código pelo diretor.

Este documento é o ponto de partida de toda sessão nova desta fase. Atualize as seções 6 e 9 conforme as decisões forem tomadas e as fases concluídas.

---

## 1. Estado atual

- **Stack confirmada:** Next 16.3.1 (App Router, Turbopack), React 19.2.8, Tailwind 4, GSAP 3.15 + ScrollTrigger. Há também `ogl` (WebGL) na chamada final, o que o CLAUDE.md proíbe — ver §3.
- **Seções em `src/app/page.tsx` (nesta ordem):** Hero, Transformation, Services, Portfolio, Process, Company, Founders, Faq, FinalCta.
- **Seções exigidas pelo CLAUDE.md §2 que não existem:** "Faixa de posicionamento" e "Manutenção/Hospedagem/Domínio/Suporte". Os serviços complementares aparecem só no rodapé e no select do formulário.
- **Mídia real já em uso:**
  - vídeo do Hero, desktop 6,95 MB (≥ 1024px) e mobile 4,67 MB (< 1024px);
  - capas em vídeo dos dois projetos, 3,52 MB e 2,34 MB;
  - símbolo da marca.
- **Mídia sem uso:** cerca de 39,6 MB de vídeos em `public/videos/` não são referenciados pelo código, mas são publicados (`fragmentacao-*`, `sistema-organizado-*`, `poster-fragmentacao-*`, `poster-sistema-organizado-*`).

### Verificações de base

| Verificação                   | Resultado                                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run format:check`        | Passou                                                                                                                                |
| `npm run lint`                | Passou                                                                                                                                |
| `npm run typecheck`           | Passou                                                                                                                                |
| `npm run build`               | Falhou duas vezes com o cache do Turbopack corrompido (`next/font/google`, Inter). Passou com o cache limpo e passou com `--webpack`. |
| `npm run audit:motion`        | Nenhum achado real bloqueante. Parte do ruído vem dos próprios arquivos da skill.                                                     |
| Console (5 viewports)         | Sem erros nem warnings                                                                                                                |
| Overflow horizontal           | Nenhum em 1440, 1280, 768, 390 e 360                                                                                                  |
| `prefers-reduced-motion`      | Conteúdo do Hero e das cenas fixadas legível em fluxo normal; nenhum vídeo baixado                                                    |
| User agent do Instagram (iOS) | Sem erros; o scrub do vídeo avança. Testado em Chrome e WebKit no Windows, **não** em aparelho real.                                  |
| Lighthouse mobile (local)     | Performance 53 · Acessibilidade 96 · Boas práticas 100 · SEO 100 · LCP 4,6 s · TBT 1.950 ms · CLS 0                                   |
| Lighthouse desktop (local)    | Performance 69 · Acessibilidade 96 · Boas práticas 100 · SEO 100 · LCP 1,2 s · TBT 770 ms · CLS 0                                     |

Capturas e relatórios brutos do QA ficaram na pasta temporária da sessão de estudo e não são versionados. Rode o QA de novo quando precisar de evidência.

### Grafo do projeto (graphify)

- Saída em `graphify-out/` (fora do git, via `.git/info/exclude`): 373 nós, 662 arestas, 37 comunidades.
- Consulta: `graphify query "<pergunta>" --budget 2000`, `graphify path "A" "B"`, `graphify explain "Nó"`.
- Depois de mudanças no código: `/graphify . --update`.
- `netlify.toml` e `.env.example` não entram no grafo, porque o detector não reconhece esses tipos.

---

## 2. Bloqueios de lançamento (P0)

Estes itens impedem que o link da bio funcione como canal de venda.

1. **Conversão bloqueada.** Sem `NEXT_PUBLIC_WHATSAPP_NUMBER`, o botão flutuante não aparece. Um formulário válido não dá retorno nenhum: `if (!url) return;` em `src/components/form/project-form-modal.tsx:146` e `:164`. O aviso de indisponibilidade fica fora da área visível do modal e o foco não se move.
   - **Direção:** número real configurado; estado de indisponibilidade junto ao botão; alternativa "copiar mensagem" e DM do Instagram (`ig.me/m/ramostecnologia.ofc`).
2. **Nenhum CTA na primeira dobra do celular.**
   - O header mobile só tem o menu: `hidden md:inline-flex` em `src/components/layout/site-header.tsx:100`.
   - O CTA do Hero só aparece a partir de 75% da timeline (`src/components/sections/hero/hero.tsx:215-219`) e fica visível por cerca de 300px de rolagem.
   - **Direção:** CTA compacto no header mobile e CTA presente desde o primeiro momento do Hero.
3. **Proposta de valor tardia.** A primeira tela diz "Seu negócio enfrenta um problema." (`src/content/narrative.ts:27-35`). O H1, com o que a Ramos faz, só aparece no fim do Hero.
   - **Direção:** uma linha com serviço e público já na primeira tela, sem perder a narrativa.
4. **Peso no celular: 7,7 a 11 MB no carregamento** (Lighthouse mobile mediu 10.997 KiB).
   - As capas dos projetos têm `autoPlay`, o que anula o `preload="metadata"` (`src/components/sections/portfolio/project-cover.tsx:93-106`). Elas começam a baixar antes do vídeo do Hero, mesmo abaixo da dobra e mesmo com reduced-motion.
   - O vídeo do Hero usa `preload="auto"` com `load()` imediato (`hero-video-backdrop.tsx:29`, `hero-video-scene.ts:55-56`).
   - **Direção:** capas com `preload="none"` e `src` atribuída pelo IntersectionObserver que já existe; vídeo do Hero com `preload="metadata"` e carga completa após a primeira interação ou em idle.
5. **Abertura do WhatsApp frágil.** `window.open(url, "_blank", "noopener,noreferrer")` (`project-form-modal.tsx:148`) sempre retorna `null`, então o código não sabe se foi bloqueado. Mesmo assim, a linha 149 marca envio feito e a 223 diz "aberta em outra aba". No navegador interno do Instagram a nova aba costuma falhar.
   - **Direção:** navegação de topo no celular ou um `<a href>` real depois da validação. Testar em iOS e Android reais.
6. **Prévia de link inexistente.** Em `src/app/layout.tsx:45-63` faltam `openGraph.images`, `twitter.card` e `metadataBase` (depende do domínio). Não existem `opengraph-image`, `sitemap.ts`, `robots.ts` nem `manifest`. O link colado no WhatsApp ou numa DM sai sem imagem.
7. **Build frágil no Netlify.** O cache persistente do Turbopack corrompido quebra `next/font/google`, e o Netlify restaura `.next/cache` entre deploys.
   - **Direção:** validar o build no Netlify antes de divulgar. Plano B: `next build --webpack` ou limpar o cache no deploy.

---

## 3. Achados P1 (antes de entregar o link aos clientes)

### Acessibilidade e interação

- **Contraste do CTA primário.** Branco sobre `#2E7BFF` dá 3,89:1, e 2,77:1 no hover, abaixo dos 4,5:1 exigidos para texto de 15px. Está em `src/app/globals.css:353-356` e afeta todos os botões primários. Foi uma decisão de marca aceita numa etapa anterior; o MASTER §1.5 pede texto `--rt-void`. Ver decisão D5.
- **Trava de scroll compartilhada.** O atributo `data-scroll-locked` é o mesmo em todos os modais (`src/components/ui/modal.tsx:91-96`, `site-header.tsx:62-66`). Ao abrir o formulário a partir do modal de serviço ou de projeto, a saída do modal anterior remove a trava com o formulário ainda aberto. **Direção:** contador de travas.
- **Foco perdido.** Ao fechar o formulário aberto a partir de outro modal ou do menu mobile, o foco cai no `<body>` (`modal.tsx:78-88`).
- **Pilha de serviços no desktop:**
  - o card "06 / 6" aparece sob o card ativo durante toda a pilha, porque todos começam com `yPercent: 108` e o último no DOM fica por cima;
  - os botões dos cards ainda não revelados recebem foco por Tab e ficam cobertos;
  - há entradas de layout shift de 1,0 e 0,91 em `rt-stack-frame` quando a pilha é fixada.
  - Arquivo: `src/components/sections/services/services.tsx`.
- **Tela vazia de cerca de uma viewport depois do Hero**, causada pelo véu de saída (`data-hero-exit`) somado ao respiro do topo da Transformação.
- **Altura do modal.** `max-h-[88vh]` (`modal.tsx:157`) pode esconder o rodapé com os botões no webview. **Direção:** `dvh`.
- **Contraste de `ink-dim` sobre `navy-700`:** cerca de 4,3:1. Afeta as dicas e o "(opcional)" do formulário (`form-fields.tsx:46`, `:69`) e a nota em `project-modal.tsx:70`.
- **Vídeos em loop sem controle de pausa** (WCAG 2.2.2), em `project-cover.tsx`.
- **"Conhecer nossos projetos"** parece link, mas é texto `aria-hidden` com seta animada (`hero.tsx:376-381`). O Storyboard pede um link para o portfólio.
- **Alvos de toque pequenos:** navegação do header desktop com 41–42px e links do rodapé com 19px.

### Motion e performance

- **Aurora WebGL na chamada final** (`src/components/sections/final-cta/soft-aurora.tsx`, dependência `ogl`):
  - é proibida pelo CLAUDE.md §7 e §11;
  - roda em RAF infinito ao lado do CTA final;
  - usa cores fora dos tokens (`#2563EB`, `#D6A84B` em `final-cta.tsx:39-40`) e dourado em área grande.
  - O fallback em CSS já existe (`.rt-final-layer-a/b`). Ver decisão D3.
- **Scrub do vídeo do Hero.** Há um seek de `currentTime` por tick, sem guarda de `video.seeking` (`hero-video-scene.ts:71-80`). Não há handler de `error`/`stalled`; se os metadados não chegarem, a cena fica presa no poster.
- **Poster do Hero é o último quadro** (`hero-video-backdrop.tsx:28`, `src/config/assets.ts:175`). A primeira pintura mostra o "sistema organizado" e depois salta para o caos.
- **Custo invisível sob o vídeo.** Camadas de parallax, `--scene-heat`, `blur(2px)` e grão continuam rodando sob o vídeo opaco (`hero-backdrop.tsx:21-69`, `hero.tsx:187-209`).
- **Salto de layout na hidratação.** O Hero sai do servidor em modo `flow` e só vira `cinematic` depois da hidratação (`hero.tsx:287-294`). Num webview lento isso salta.
- **Regras técnicas violadas:**
  - `width` animado em scrub (`globals.css:1100`) — usar `scaleX`;
  - `transition` de CSS sobre `--card-light`, que já é animado pelo scrub (`globals.css:1215`);
  - transição de `height` no header (72→62px) deixa uma faixa de 10px sob o sticky do Hero (`globals.css:951`).
- **Easing fora do contrato:** o GSAP usa `power1/2/3`, enquanto o MASTER §6 define a família expo.
- **Orçamento de dourado estourado:** cantos dourados duplos por painel no portfólio (`globals.css:1447-1467`) e índice dourado em todos os cards de serviço.
- **Cache:** os vídeos saem com `Cache-Control: public, max-age=0`, e o `netlify.toml` não define headers.

### Conteúdo e fatos

- `src/content/faq.ts:80` diz "fundadoras e desenvolvedoras do projeto". **Direção:** "fundadores e desenvolvedores da Ramos Tecnologia".
- **Link do Douglas Brito divergente.** `src/content/projects.ts:43` usa `https://dbfisioterapia.com.br/`, mas o CLAUDE.md §3 registra `https://douglasbritofisio.netlify.app/`. Ver decisão D2.
- **Promessas fora dos fatos verificados:**
  - `faq.ts:62`: correção "dentro do escopo original", que soa como garantia;
  - `services.ts:108`: "ajustes após o período de uso real";
  - `faq.ts:20`: atendimento "remoto, sem reunião presencial";
  - `faq.ts:44`, `faq.ts:68` e `services.ts:139`.
- **Marcas de texto de IA:**
  - excesso de "transformar" (`site.ts:20`, `narrative.ts:70`, `79`, `181`, `182`);
  - tríades forçadas (`narrative.ts:50-52`, `69-71`);
  - frases de efeito (`transformation.tsx:115`, `process.tsx:83`, `services.ts:102`, `services.ts:117`);
  - contrastes "não X" repetidos (`services.ts:73`, `narrative.ts:146`).
- **Dor e solução que não se respondem:** `narrative.ts:121-125`. Jargão em `narrative.ts:104-119`.
- **CTA final longo e negativo** (`narrative.ts:176-182`). O botão "Transformar minha presença digital" é vago.
- **Texto sem acento em conteúdo exposto:** "Elisangela" vira `aria-label` (`assets.ts:100`, consumido em `portfolio.tsx:180`), e há outros em `assets.ts:51`, `66`, `108`, `118`.
- **Fatos duplicados fora de `src/content`:** URL do Instagram em `project-form-modal.tsx:203` e `:208`; nomes dos fundadores em `site-footer.tsx:108` e `layout.tsx:52`.
- **Textos fixos em componentes:** títulos, leads, CTAs, textos do formulário e dos modais. **Direção:** `src/content/ui.ts`, preparado para i18n.

### SEO

- Não há JSON-LD. **Direção:** `ProfessionalService`/`Organization`, com `sameAs` do Instagram, `areaServed` BR e `founder` Ana Luz e Paulo Luz, mais `WebSite`.
- O título e o H1 não têm termos de busca. Exemplo de direção: "Ramos Tecnologia | Sites, landing pages e sistemas sob medida".

---

## 4. P2 (polimento)

- **FAQ:** respostas fechadas continuam no leitor de tela (11 `role=region`) e, sem JS, não abrem. Considerar `<details>` ou `hidden="until-found"`.
- **HTML inválido:** um `<span>` é filho direto de `<ol>` em `process.tsx:89`.
- **Títulos vazios:** os títulos dos modais ficam vazios durante a animação de saída (`service-modal.tsx:29`, `project-modal.tsx:32`).
- **Nomes acessíveis repetidos:** os dois projetos têm o mesmo nome acessível, "Ver detalhes".
- **Texto pequeno:** há texto abaixo de 16px, contra o MASTER §2.
- **Atrito no formulário:** "Melhor horário" é obrigatório e poderia ser opcional.
- **Origem do contato:** a mensagem do WhatsApp não diz de onde o visitante veio. Uma opção é ler o UTM da bio.
- **Campos sem uso:** `heroBeats[].mobile` e `assets.og` não são consumidos.
- **Categoria fixa:** `project-modal.tsx:49` chama `openForm("landing-pages")` fixo, em vez de derivar a categoria do projeto.
- **Vídeos órfãos:** os 39,6 MB de vídeos sem uso em `public/videos/` (ver §1).

---

## 5. Documentação desatualizada em relação ao código

- **CLAUDE.md §8:** afirma que não há vídeo nem mídia real. Já existem vídeo do Hero, capas em vídeo dos projetos e símbolo da marca. O §8 também proíbe "capturar os sites dos clientes", mas as capas são gravações desses sites.
- **CLAUDE.md §7 e §11:** proíbem WebGL, mas o `ogl` está em `dependencies`.
- **CLAUDE.md §7 — plugins "pagos" do GSAP.** Diz que SplitText e Flip são pagos e não são usados. No `gsap` 3.15 instalado, `SplitText.js`, `Flip.js` e `ScrollSmoother.js` vêm no próprio pacote, sob a licença padrão gratuita da GreenSock. Usar SplitText não exige nova dependência; ScrollSmoother continua vetado pela regra de smooth-scroll.
- **CLAUDE.md §2 e §3:** o texto "seis serviços" muda se entrar o serviço de redes sociais (D1).
- **`docs/V2-MOTION-MAP.md`:**
  - §3.2 e §8 descrevem 2 vídeos, outro scrub e outra distância;
  - §3.5, §3.7 e §3.8 têm valores diferentes do código;
  - §3.10 e §4 não mencionam a aurora.
- **`docs/V2-ASSETS-PENDING.md`:**
  - §2.2 diz que não existe vídeo;
  - §2.10 diz que o favicon é do scaffold, mas `icon.png` e `apple-icon.png` já existem;
  - §2.11 contradiz o MOTION-MAP.
- **Comentários de "ponto futuro"** em `src/config/assets.ts:4` e `hero-backdrop.tsx:11`.

Atualizar o CLAUDE.md exige autorização do dono (decisão D9).

---

## 6. Decisões do dono

| #   | Decisão                                                                                     | Recomendação do diretor                                                                                                                                      | Estado                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D0  | Número de WhatsApp, domínio final e e-mail                                                  | Indispensáveis para o lançamento. Sem o número não há conversão; sem o domínio não há prévia de link.                                                        | **Decidido em parte (2026-12-15):** número de WhatsApp fornecido; vive só em `.env.local` (não versionado) e precisa ir também para as variáveis do Netlify. Domínio e e-mail continuam pendentes.                                                                                                                                                                                                                                                                                                                |
| D1  | "Gerenciamento de redes sociais" entra no site? Como principal (7º card) ou complementar?   | Confirmar o que inclui (criação de conteúdo? anúncios?). Não há projeto de portfólio que sirva de prova e é o nicho com mais tentação de métricas proibidas. | **Decidido (2026-12-15):** serviço principal, 7º card da pilha. Escopo informado pelo dono: criação de posts e artes, publicação, agendamento e gestão do perfil. Nada além disso: sem anúncios pagos, métricas, seguidores ou resultados prometidos. Executar na Fase 4.                                                                                                                                                                                                                                         |
| D2  | URL correta do Douglas Brito                                                                | Confirmar qual está no ar                                                                                                                                    | **Decidido (2026-12-15):** `https://dbfisioterapia.com.br/`. O código já usava esta URL; o CLAUDE.md foi corrigido.                                                                                                                                                                                                                                                                                                                                                                                               |
| D3  | Aurora WebGL (`ogl`) na chamada final                                                       | Substituir por CSS, que já existe como fallback, e remover a dependência                                                                                     | **Decidido (2026-12-15):** trocar por CSS e remover `ogl` do `package.json`.                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| D4  | Libs que dependem de Motion/Framer Motion, Anime.js, Motion+ (pago)                         | Manter GSAP como único motor e usar essas libs só como referência portada para GSAP/CSS                                                                      | **Decidido (2026-12-15):** o dono autorizou o pacote gratuito `motion` para componentes específicos, convivendo com o GSAP. Continuam fora: Motion+ (pago), Anime.js, Lenis, Three.js/WebGL. Salvaguardas confirmadas com a D9 e registradas no CLAUDE.md §7: GSAP + ScrollTrigger donos de todo motion ligado à rolagem; `motion` só para interações de componente; nunca os dois no mesmo nó; import por componente e `LazyMotion`; reduced-motion obrigatório. Ainda não instalado.                            |
| D5  | Contraste do botão primário                                                                 | Escurecer o fundo para cerca de `#2563EB`, mantendo o texto branco (5,17:1)                                                                                  | **Decidido e implementado (Fase 1, 2026-12-15):** tokens `--color-cta` `#2563EB` (5,17:1), `--color-cta-hover` `#1D4ED8` (6,70:1) e `--color-cta-active` `#1E40AF` (8,72:1), texto branco; anel de foco 6,22–7,26:1. `--color-blue` inalterado. MASTER §1.5 e §5 atualizados.                                                                                                                                                                                                                                     |
| D6  | CTA visível e linha de proposta de valor na primeira tela do celular                        | Aceitar. É a maior alavanca de conversão vindo do Instagram.                                                                                                 | **Aprovado (2026-12-15).** CTA no header mobile e no Hero desde a primeira tela feitos na Fase 1; linha de proposta de valor também na Fase 1.                                                                                                                                                                                                                                                                                                                                                                    |
| D7  | Os vídeos das capas são gravações dos sites dos clientes                                    | Confirmar que os clientes autorizaram                                                                                                                        | **Confirmado (2026-12-15):** os dois clientes autorizaram o uso das gravações nas capas.                                                                                                                                                                                                                                                                                                                                                                                                                          |
| D8  | Promessas do FAQ (atendimento só remoto, correções pós-entrega, ajustes após uso real)      | Confirmar cada uma ou remover                                                                                                                                | **Respondido (2026-12-15):** (a) atendimento remoto confirmado, reuniões por Google Meet — pode ficar. (b) Não é promessa de correção: o projeto é construído conforme o que o cliente informa na reunião — reescrever `faq.ts` (manutenção) sem "tratado dentro do escopo original". (c) Não confirmado como está: depois da criação são feitos testes sobre o que foi pedido, e nova funcionalidade pode ou não ser cobrada — trocar "Ajustes após o período de uso real" em `services.ts`. Executar na Fase 4. |
| D9  | Atualizar o CLAUDE.md e os docs para refletir o estado real                                 | Autorizar. Hoje o CLAUDE.md descreve um projeto que não existe mais.                                                                                         | **Autorizado e feito (2026-12-15):** CLAUDE.md (§1, §3, §6, §7, §8, §11, §13), MASTER.md (§0, §1.2, §1.3, §1.5, §5, §9), `V2-MOTION-MAP.md` e `V2-ASSETS-PENDING.md`.                                                                                                                                                                                                                                                                                                                                             |
| D10 | Plugin ponytail                                                                             | Não instalar. Injeta hooks em toda sessão e se sobrepõe ao caveman.                                                                                          | **Decidido (2026-12-15):** não instalar. O ponytail reduz o volume de código gerado e o caveman reduz a prosa; não são substitutos. O caveman continua.                                                                                                                                                                                                                                                                                                                                                           |
| D11 | Atualizar humanizer (3.0→5.0), impeccable (4.1.2→4.13.16) e claude-seo (2.3.1→3.0.0, major) | Atualizar humanizer e impeccable. Revisar as mudanças do claude-seo antes de atualizar.                                                                      | **Autorizado (2026-12-15):** impeccable atualizado de 4.1.2 para 4.13.16 (vale após reiniciar o Claude Code). humanizer: a atualização via `npx skills` foi bloqueada pelo classificador de permissões; o dono roda no terminal. claude-seo fica para depois da revisão da 3.0.0.                                                                                                                                                                                                                                 |
| D12 | Remover os 39,6 MB de vídeos órfãos de `public/videos/`                                     | Remover. Os originais seguem em `/videos/` (fora do git).                                                                                                    | **Autorizado (2026-12-15).** Executar na Fase 2.                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| D13 | Imagem de Open Graph                                                                        | Gerar com `next/og` usando tipografia, cores e símbolo da marca. Não é imagem de IA nem banco de imagens.                                                    | **Aprovado (2026-12-15).** Executar na Fase 3, depois do domínio (`metadataBase`).                                                                                                                                                                                                                                                                                                                                                                                                                                |

---

## 7. Bibliotecas de componentes sugeridas pelo dono

Regra após a decisão D4: GSAP + ScrollTrigger continuam donos de todo motion ligado à rolagem. O pacote gratuito `motion` pode entrar em componentes específicos, dentro das salvaguardas da D4. A implementação autoral segue como padrão.

| Biblioteca                      | Encaixe                                                                                                                                                                                 |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 21st.dev (MCP conectado)        | Catálogo de componentes isolados e o `check` para revisar UI. Shortlist de até 5 candidatos e até 2 instalações por etapa. Sem geração por IA e sem templates.                          |
| React Bits                      | Bom encaixe quando a variante é CSS ou GSAP. A aurora atual veio de lá e usa `ogl` (WebGL), por isso conflita.                                                                          |
| Aceternity, Magic UI, Skiper UI | Dependem de Motion/Framer Motion. Com a D4, podem ser usados em componentes isolados, adaptados aos tokens da marca. Nada que dependa de Motion+ (pago) e nada que anime com a rolagem. |
| Anime.js                        | Seria uma segunda biblioteca de animação, o que é proibido.                                                                                                                             |
| Motion+ (motion.dev/plus)       | É pago e é Motion. Proibido duas vezes.                                                                                                                                                 |
| transitions.dev, getlayers.ai   | Ainda não avaliadas. Avaliar na fase de polimento: só como referência, sem templates completos.                                                                                         |

---

## 8. Skills disponíveis e onde usar

- **Do projeto:** `ui-ux-pro-max` (sistema visual) e `build-cinematic-motion` (comportamento temporal).
- **Design e motion (Emil Kowalski, 22 skills):** `emil-design-eng`, `review-animations`, `improve-animations`, `animation-performance`, `interrupt-ui`, `choreograph`, `fix-layout-shift`, `mobile-native`, `break-ui`, `find-animation-opportunities`, entre outras.
  - Elas recomendam Motion/Framer Motion. Com a D4, isso vale para interações de componente; motion ligado à rolagem continua em GSAP + ScrollTrigger.
  - `fix-layout-shift` manda instalar `playwright-core` no projeto, o que exige autorização.
  - `animate-expo` e `write-swift` não se aplicam a este projeto.
- **Polimento:** `impeccable` (plugin).
- **Texto:** `copywriting` 2.4.1, `copy-editing`, `cro` (ex-`page-cro`), `humanizer`.
- **SEO:** `claude-seo` (plugin) e os agentes `seo-*`.
- **Segurança:** `security-audit` (Cloudflare). A auditoria completa dispara de 50 a 150 subagentes, custa de US$ 17 a 51 e leva de 1 a 2,5 h. Para este site estático, use o modo de revisão focada (headers do Netlify, links externos, variáveis públicas).
- **Conhecimento:** `graphify`.
- **Não instalado:** ponytail (D10, decidido: não instalar).

---

## 9. Plano de fases

Cada fase abre uma **sessão nova**, com este documento como brief. O diretor coordena e os subagentes executam:

- frontend: Opus, esforço alto (sobe para extra-alto se a fase pedir);
- revisor: Opus, esforço extra-alto;
- demais: Opus, esforço escolhido pelo diretor.

Toda fase termina com `npm run format`, `lint`, `typecheck`, `build`, `audit:motion` e inspeção renderizada, conforme o CLAUDE.md §13.

| Fase | Escopo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Depende de        | Estado                                                                                                                                                              |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0    | Decisões D0–D13; atualizar CLAUDE.md e docs (§5)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Dono              | **Concluída (2026-12-15)**, exceto o que depende de terceiros: domínio e e-mail pendentes; humanizer a atualizar pelo dono; número a cadastrar no Netlify. Ver §10. |
| 1    | **Conversão mobile:** CTA no header e na primeira dobra; proposta de valor na primeira tela; retorno do formulário sem número; abertura do WhatsApp; contraste do CTA; trava de scroll; restauração de foco; `dvh` no modal                                                                                                                                                                                                                                                                                                                     | D0, D5, D6        | **Concluída no código (2026-12-15), não commitada.** Ver §10.                                                                                                       |
| 2    | **Performance e mídia:** carga das capas e do vídeo do Hero; poster do primeiro quadro; guarda de seek e fallback de erro; camadas sob o vídeo; salto na hidratação; aurora → CSS; headers de cache no `netlify.toml`; vídeos órfãos; build estável no Netlify; **CTA do Hero na primeira tela também no modo `flow`** (pré-hidratação e reduced-motion: hoje fica depois dos seis momentos, e a linha D6 o empurra mais 81–110px — achados 2 e F5 da revisão da Fase 1); conferir `public/brand/ramos-simbolo-128.png`, que não é referenciado | D3, D12           | Pendente                                                                                                                                                            |
| 3    | **SEO e compartilhamento:** `metadataBase`, imagem OG via `next/og`, Twitter card, `sitemap.ts`, `robots.ts`, `manifest`, JSON-LD, título e H1                                                                                                                                                                                                                                                                                                                                                                                                  | D0 (domínio), D13 | Pendente                                                                                                                                                            |
| 4    | **Conteúdo e copy:** correções factuais; textos humanizados; `src/content/ui.ts`; seções faltantes (faixa de posicionamento e suporte/hospedagem/domínio); 7º card de redes sociais com o escopo da D1; FAQ e serviços reescritos conforme a D8                                                                                                                                                                                                                                                                                                 | D1, D2, D8        | Pendente                                                                                                                                                            |
| 5    | **Polimento visual e motion:** pilha de serviços (card 06, foco, shift); vazio após o Hero; easing expo; orçamento de dourado; `width` → `scaleX`; header; alvos de toque; FAQ; itens P2                                                                                                                                                                                                                                                                                                                                                        | Fases 1, 2 e 4    | Pendente                                                                                                                                                            |
| 6    | **Revisão final:** revisor extra-alto; QA completo nos 5 viewports e em aparelho real (iOS e Android, dentro do Instagram); revisão de segurança focada; prontidão de deploy                                                                                                                                                                                                                                                                                                                                                                    | Tudo              | Pendente                                                                                                                                                            |

As fases 1 e 2 tocam os mesmos arquivos do Hero, então rodam em sequência. A fase 3 mexe sobretudo em `layout.tsx` e em arquivos novos de `src/app/`, e pode rodar em paralelo com a 2.

### Como retomar numa sessão nova

1. Ler `CLAUDE.md`, este documento e `design-system/ramos-tecnologia/MASTER.md`.
2. Usar `graphify query "<pergunta>" --budget 2000` antes de varrer arquivos.
3. Conferir o estado das decisões (§6) e da fase (§9).
4. Ao concluir a fase: atualizar §6 e §9, rodar `/graphify . --update` e registrar o que não pôde ser validado.

---

## 10. Registro das fases

### Fase 0 — decisões e documentação (2026-12-15)

- Decisões D0–D13 registradas na §6 com as respostas do dono.
- Atualizados: `CLAUDE.md` (§1, §3, §6, §7, §8, §11, §13), `design-system/ramos-tecnologia/MASTER.md` (§0, §1.2, §1.3, §1.5, §5, §9), `docs/V2-MOTION-MAP.md`, `docs/V2-ASSETS-PENDING.md` e `.env.example` (só comentário).
- `.env.local`: número de WhatsApp gravado. Domínio e e-mail seguem vazios.
- `.prettierignore`: `graphify-out/` e `.impeccable/` excluídos (eram saída gerada e quebravam o `format:check`).
- impeccable atualizado (4.1.2 → 4.13.16; vale após reiniciar o Claude Code). humanizer: o `npx skills` foi bloqueado pelo classificador de permissões; fica com o dono.
- **Pendências de terceiros:** domínio; e-mail; cadastrar `NEXT_PUBLIC_WHATSAPP_NUMBER` nas variáveis do Netlify antes do deploy.

### Fase 1 — conversão mobile (2026-12-15, não commitada)

Diretor + frontend (Opus, alto) + revisor (Opus, extra-alto), três rodadas de revisão. Relatório completo do revisor nas notas da sessão (`fase1-revisao.md`, fora do repositório).

**Entregue:**

- CTA compacto no header mobile ("Solicitar projeto", 44px); abaixo de 480px o nome da marca fica só para leitor de tela.
- CTA do Hero estático e visível desde a primeira tela no modo cinematic (fora do scrub).
- Linha de proposta de valor (D6) no topo do palco do Hero, nos modos cinematic, reduced-motion e sem JS (`heroValueLine` em `src/content/narrative.ts`).
- Formulário em duas etapas: campos → "Mensagem pronta" (título com foco, prévia somente leitura, estado verdadeiro).
  - Sem número: "Preparar mensagem" → "Copiar mensagem" e "Copiar e abrir o Direct" (`ig.me/m/ramostecnologia.ofc`), com fallback de cópia manual.
  - Com número: navegação de topo no celular, nova aba detectável no desktop, link real "Abrir o WhatsApp".
- Botão flutuante do WhatsApp com navegação de topo no celular.
- CTA primário `#2563EB` com texto branco (tokens `--color-cta*`); `--color-ink-subtle` para dicas sobre `navy-700`.
- Trava de scroll com contador (`src/lib/scroll-lock.ts`); Esc no `document`; gatilho explícito (`event.currentTarget`) em todas as entradas e alvo de retorno de foco; modal em `dvh`.
- Novos: `src/lib/clipboard.ts`, `src/lib/open-external.ts`, `src/lib/scroll-lock.ts`.

**Validado:** `format`, `lint`, `typecheck`, `build` e `audit:motion` (só achados antigos: `VIDEO_LOOP` em `project-cover.tsx:93` e ruído de `.claude/skills`). QA renderizado em 1440, 1280, 768, 390×664 e 360×640, com e sem número (número de teste só no processo, navegação externa interceptada), reduced-motion (Playwright) e sem JS. Console limpo.

**Não validado:** navegador interno do Instagram (iOS e Android); Safari/WebKit real (o caso "clique não foca o botão" e o `field-sizing` foram simulados); "Selecionar tudo" nativo do celular; VoiceOver e TalkBack; voltar depois de uma navegação real para `wa.me`/`ig.me`; CLS e contraste no build de produção. Os dois últimos ajustes (link do Direct junto da instrução de cópia e linhas da prévia estimadas por quebra) passaram no build, sem nova inspeção renderizada.

**Adiado:** CTA do Hero no modo `flow` → Fase 2. Composição da linha D6 em 1280/1440 (fica 336–403px acima do 1º momento e lê como faixa sob o menu) → Fase 5. Ramo `hasWhatsapp` sem uso em `copyFeedbackText` (`project-form-modal.tsx`) → Fase 5.
