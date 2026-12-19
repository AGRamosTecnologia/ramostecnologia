# Diagnóstico para os ajustes finais — Ramos Tecnologia V2

- **Data:** 2026-12-15 (fases 0, 1, 2 e a migração de hospedagem); Fase 3 em 2026-12-16; Fase 4 em 2026-12-17 — ver §10
- **Fase:** execução. Fases 0 e 1 commitadas em `ef66362`, Fase 2 em `cbf7209`, hospedagem em `5b2bad9`; Fase 3 em `f9e34b0`, publicada em 2026-12-17; Fase 4 em `4586ff6`, publicada em 2026-12-17. Este documento nasceu como estudo (§1–§5 descrevem o estado antes das fases; as marcas "Fase N" indicam o que já foi resolvido).
- **Objetivo dos ajustes finais:** colocar o site no link da bio do Instagram (`@ramostecnologia.ofc`) e entregá-lo a clientes para divulgação.
- **Consequência:** o tráfego principal será mobile, dentro do navegador interno do Instagram, e a prévia do link precisa aparecer bem quando ele for colado no WhatsApp.
- **Fontes:** quatro estudos feitos por subagentes (motion e arquitetura; conteúdo, SEO e acessibilidade; QA de build e renderização; instalação de skills) e o grafo do graphify. Os achados de severidade alta foram conferidos no código pelo diretor.

Este documento é o ponto de partida de toda sessão nova desta fase. Atualize as seções 6 e 9 conforme as decisões forem tomadas e as fases concluídas.

---

## 1. Estado atual

- **Stack confirmada:** Next 16.3.1 (App Router, Turbopack), React 19.2.8, Tailwind 4, GSAP 3.15 + ScrollTrigger. Havia também `ogl` (WebGL) na chamada final, o que o CLAUDE.md proíbe — **removido na Fase 2** (D3).
- **Seções em `src/app/page.tsx` (nesta ordem):** Hero, Transformation, Services, Portfolio, Process, Company, Founders, Faq, FinalCta.
- **Seções exigidas pelo CLAUDE.md §2 que não existem:** "Faixa de posicionamento" e "Manutenção/Hospedagem/Domínio/Suporte". Os serviços complementares aparecem só no rodapé e no select do formulário. **Fase 4:** as duas seções foram criadas; a ordem do §2 está completa.
- **Mídia real já em uso:**
  - vídeo do Hero, desktop 6,95 MB (≥ 1024px) e mobile 4,67 MB (< 1024px);
  - capas em vídeo dos dois projetos, 3,52 MB e 2,34 MB;
  - símbolo da marca.
- **Mídia sem uso:** cerca de 39,6 MB de vídeos em `public/videos/` não eram referenciados pelo código, mas eram publicados (`fragmentacao-*`, `sistema-organizado-*`, `poster-fragmentacao-*`, `poster-sistema-organizado-*`). **Removidos na Fase 2** (D12).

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
   - **Fase 1:** linha de valor (D6) na primeira tela. **Fase 3:** essa linha virou o H1.
4. **Peso no celular: 7,7 a 11 MB no carregamento** (Lighthouse mobile mediu 10.997 KiB).
   - As capas dos projetos têm `autoPlay`, o que anula o `preload="metadata"` (`src/components/sections/portfolio/project-cover.tsx:93-106`). Elas começam a baixar antes do vídeo do Hero, mesmo abaixo da dobra e mesmo com reduced-motion.
   - O vídeo do Hero usa `preload="auto"` com `load()` imediato (`hero-video-backdrop.tsx:29`, `hero-video-scene.ts:55-56`).
   - **Direção:** capas com `preload="none"` e `src` atribuída pelo IntersectionObserver que já existe; vídeo do Hero com `preload="metadata"` e carga completa após a primeira interação ou em idle.
   - **Fase 2 (resolvido no código):** Lighthouse mobile 10.536 → 482 KiB. O vídeo do Hero ficou com `preload="none"` (não `metadata`) — ver §10.
5. **Abertura do WhatsApp frágil.** `window.open(url, "_blank", "noopener,noreferrer")` (`project-form-modal.tsx:148`) sempre retorna `null`, então o código não sabe se foi bloqueado. Mesmo assim, a linha 149 marca envio feito e a 223 diz "aberta em outra aba". No navegador interno do Instagram a nova aba costuma falhar.
   - **Direção:** navegação de topo no celular ou um `<a href>` real depois da validação. Testar em iOS e Android reais.
6. **Prévia de link inexistente.** Em `src/app/layout.tsx:45-63` faltam `openGraph.images`, `twitter.card` e `metadataBase` (depende do domínio). Não existem `opengraph-image`, `sitemap.ts`, `robots.ts` nem `manifest`. O link colado no WhatsApp ou numa DM sai sem imagem.
   - **Fase 3 (resolvido no código):** imagem OG, cartão do X, sitemap, robots, manifesto e JSON-LD. Ver §10.
7. **Build frágil no Netlify.** O cache persistente do Turbopack corrompido quebra `next/font/google`, e o Netlify restaura `.next/cache` entre deploys.
   - **Direção:** validar o build no Netlify antes de divulgar. Plano B: `next build --webpack` ou limpar o cache no deploy.
   - **Fase 2:** plano B documentado em §10 ("Build no Netlify"); nada aplicado sem decisão do dono.
   - **Migração (2026-12-15):** deixou de valer. O site saiu do Netlify; o build roda limpo no GitHub Actions a cada deploy, sem `.next/cache` restaurado. Ver §10, "Hospedagem".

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
- **Fase 2 (resolvido no código):** aurora → CSS e `ogl` removido; guarda de `seeking` e fallback de `error`/`stalled`/timeout; poster do primeiro quadro por variante; camadas escondidas sob o vídeo desligadas e `--scene-heat` eliminada; pintura cinematográfica antes da hidratação; headers de cache no `netlify.toml`. Seguem para a Fase 5: `width` animado, `transition` sobre `--card-light`, altura do header, easing, orçamento de dourado.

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
- **Fase 4 (resolvido):** todos os itens desta lista. FAQ com "fundadores e desenvolvedores da Ramos Tecnologia"; promessas reescritas conforme a D8; marcas de IA, jargão e pares dor/solução corrigidos; CTA final "Descrever meu projeto"; acentos em `assets.ts`; `src/content/ui.ts`. A URL do Instagram do formulário já vinha de `site.ts` (o achado era anterior à Fase 1). Ver §10, "Fase 4".

### SEO

- Não há JSON-LD. **Direção:** `ProfessionalService`/`Organization`, com `sameAs` do Instagram, `areaServed` BR e `founder` Ana Luz e Paulo Luz, mais `WebSite`.
- O título e o H1 não têm termos de busca. Exemplo de direção: "Ramos Tecnologia | Sites, landing pages e sistemas sob medida".
- **Fase 3 (resolvido):** JSON-LD `Organization` + `WebSite` (não `ProfessionalService`, que pede endereço); título no formato da direção; H1 = linha de valor. Ver §10.

---

## 4. P2 (polimento)

- **FAQ:** respostas fechadas continuam no leitor de tela (11 `role=region`) e, sem JS, não abrem. Considerar `<details>` ou `hidden="until-found"`.
- **HTML inválido:** um `<span>` é filho direto de `<ol>` em `process.tsx:89`.
- **Títulos vazios:** os títulos dos modais ficam vazios durante a animação de saída (`service-modal.tsx:29`, `project-modal.tsx:32`).
- **Nomes acessíveis repetidos:** os dois projetos têm o mesmo nome acessível, "Ver detalhes".
- **Texto pequeno:** há texto abaixo de 16px, contra o MASTER §2.
- **Atrito no formulário:** "Melhor horário" é obrigatório e poderia ser opcional.
- **Origem do contato:** a mensagem do WhatsApp não diz de onde o visitante veio. Uma opção é ler o UTM da bio.
- **Campos sem uso:** `heroBeats[].mobile` e `assets.og` não são consumidos. **Fase 3:** `assets.og` removido (a imagem é gerada por `src/app/og.png/route.tsx`).
- **Categoria fixa:** `project-modal.tsx:49` chama `openForm("landing-pages")` fixo, em vez de derivar a categoria do projeto.
- **Vídeos órfãos:** os 39,6 MB de vídeos sem uso em `public/videos/` (ver §1). **Removidos na Fase 2.**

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

| #   | Decisão                                                                                     | Recomendação do diretor                                                                                                                                      | Estado                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D0  | Número de WhatsApp, domínio final e e-mail                                                  | Indispensáveis para o lançamento. Sem o número não há conversão; sem o domínio não há prévia de link.                                                        | **Decidido em parte (2026-12-15):** número de WhatsApp fornecido; vive só em `.env.local` (não versionado) e precisa ir também para as variáveis do Netlify. Domínio e e-mail continuam pendentes. **Atualização (2026-12-15, migração para a Hostinger):** domínio fornecido, `ramostecnologia.net`; o número vai no secret `NEXT_PUBLIC_WHATSAPP_NUMBER` do GitHub Actions, não mais no Netlify. E-mail segue pendente. Ver §10, "Hospedagem".                                                                                                                                                                                                             |
| D1  | "Gerenciamento de redes sociais" entra no site? Como principal (7º card) ou complementar?   | Confirmar o que inclui (criação de conteúdo? anúncios?). Não há projeto de portfólio que sirva de prova e é o nicho com mais tentação de métricas proibidas. | **Decidido (2026-12-15):** serviço principal, 7º card da pilha. Escopo informado pelo dono: criação de posts e artes, publicação, agendamento e gestão do perfil. Nada além disso: sem anúncios pagos, métricas, seguidores ou resultados prometidos. **Executado na Fase 4 (2026-12-17):** 7º card, FAQ "O que entra no gerenciamento de redes sociais?", meta description e `knowsAbout` do JSON-LD.                                                                                                                                                                                                                                                       |
| D2  | URL correta do Douglas Brito                                                                | Confirmar qual está no ar                                                                                                                                    | **Decidido (2026-12-15):** `https://dbfisioterapia.com.br/`. O código já usava esta URL; o CLAUDE.md foi corrigido.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| D3  | Aurora WebGL (`ogl`) na chamada final                                                       | Substituir por CSS, que já existe como fallback, e remover a dependência                                                                                     | **Decidido (2026-12-15):** trocar por CSS e remover `ogl` do `package.json`. **Executado na Fase 2:** `soft-aurora.tsx` apagado, fundo só `.rt-final-layer-a/b` + grão, `npm uninstall ogl`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| D4  | Libs que dependem de Motion/Framer Motion, Anime.js, Motion+ (pago)                         | Manter GSAP como único motor e usar essas libs só como referência portada para GSAP/CSS                                                                      | **Decidido (2026-12-15):** o dono autorizou o pacote gratuito `motion` para componentes específicos, convivendo com o GSAP. Continuam fora: Motion+ (pago), Anime.js, Lenis, Three.js/WebGL. Salvaguardas confirmadas com a D9 e registradas no CLAUDE.md §7: GSAP + ScrollTrigger donos de todo motion ligado à rolagem; `motion` só para interações de componente; nunca os dois no mesmo nó; import por componente e `LazyMotion`; reduced-motion obrigatório. Ainda não instalado.                                                                                                                                                                       |
| D5  | Contraste do botão primário                                                                 | Escurecer o fundo para cerca de `#2563EB`, mantendo o texto branco (5,17:1)                                                                                  | **Decidido e implementado (Fase 1, 2026-12-15):** tokens `--color-cta` `#2563EB` (5,17:1), `--color-cta-hover` `#1D4ED8` (6,70:1) e `--color-cta-active` `#1E40AF` (8,72:1), texto branco; anel de foco 6,22–7,26:1. `--color-blue` inalterado. MASTER §1.5 e §5 atualizados.                                                                                                                                                                                                                                                                                                                                                                                |
| D6  | CTA visível e linha de proposta de valor na primeira tela do celular                        | Aceitar. É a maior alavanca de conversão vindo do Instagram.                                                                                                 | **Aprovado (2026-12-15).** CTA no header mobile e no Hero desde a primeira tela feitos na Fase 1; linha de proposta de valor também na Fase 1.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| D7  | Os vídeos das capas são gravações dos sites dos clientes                                    | Confirmar que os clientes autorizaram                                                                                                                        | **Confirmado (2026-12-15):** os dois clientes autorizaram o uso das gravações nas capas.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| D8  | Promessas do FAQ (atendimento só remoto, correções pós-entrega, ajustes após uso real)      | Confirmar cada uma ou remover                                                                                                                                | **Respondido (2026-12-15):** (a) atendimento remoto confirmado, reuniões por Google Meet — pode ficar. (b) Não é promessa de correção: o projeto é construído conforme o que o cliente informa na reunião — reescrever `faq.ts` (manutenção) sem "tratado dentro do escopo original". (c) Não confirmado como está: depois da criação são feitos testes sobre o que foi pedido, e nova funcionalidade pode ou não ser cobrada — trocar "Ajustes após o período de uso real" em `services.ts`. **Executado na Fase 4 (2026-12-17):** FAQ, serviços, processo e pilares sem garantia, sem prazo e sem correção gratuita; "Revisão e validação" virou "Testes". |
| D9  | Atualizar o CLAUDE.md e os docs para refletir o estado real                                 | Autorizar. Hoje o CLAUDE.md descreve um projeto que não existe mais.                                                                                         | **Autorizado e feito (2026-12-15):** CLAUDE.md (§1, §3, §6, §7, §8, §11, §13), MASTER.md (§0, §1.2, §1.3, §1.5, §5, §9), `V2-MOTION-MAP.md` e `V2-ASSETS-PENDING.md`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| D10 | Plugin ponytail                                                                             | Não instalar. Injeta hooks em toda sessão e se sobrepõe ao caveman.                                                                                          | **Decidido (2026-12-15):** não instalar. O ponytail reduz o volume de código gerado e o caveman reduz a prosa; não são substitutos. O caveman continua.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| D11 | Atualizar humanizer (3.0→5.0), impeccable (4.1.2→4.13.16) e claude-seo (2.3.1→3.0.0, major) | Atualizar humanizer e impeccable. Revisar as mudanças do claude-seo antes de atualizar.                                                                      | **Autorizado (2026-12-15):** impeccable atualizado de 4.1.2 para 4.13.16 (vale após reiniciar o Claude Code). humanizer: a atualização via `npx skills` foi bloqueada pelo classificador de permissões; o dono roda no terminal. claude-seo fica para depois da revisão da 3.0.0.                                                                                                                                                                                                                                                                                                                                                                            |
| D12 | Remover os 39,6 MB de vídeos órfãos de `public/videos/`                                     | Remover. Os originais seguem em `/videos/` (fora do git).                                                                                                    | **Autorizado (2026-12-15). Executado na Fase 2:** os 8 arquivos saíram de `public/videos/` (os originais seguem em `videos/`, fora do git). `public/brand/ramos-simbolo-128.png` também não era referenciado; fora da D12, foi apagado com autorização do dono (2026-12-15).                                                                                                                                                                                                                                                                                                                                                                                 |
| D13 | Imagem de Open Graph                                                                        | Gerar com `next/og` usando tipografia, cores e símbolo da marca. Não é imagem de IA nem banco de imagens.                                                    | **Aprovado (2026-12-15). Executado na Fase 3 (2026-12-16):** `src/app/og.png/route.tsx` gera `out/og.png` no build, com o símbolo, as cores e o texto da marca. Ver §10, "Fase 3".                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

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
- **Segurança:** `security-audit` (Cloudflare). A auditoria completa dispara de 50 a 150 subagentes, custa de US$ 17 a 51 e leva de 1 a 2,5 h. Para este site estático, use o modo de revisão focada (headers do `public/.htaccess`, workflow de deploy, links externos, variáveis públicas).
- **Conhecimento:** `graphify`.
- **Não instalado:** ponytail (D10, decidido: não instalar).

---

## 9. Plano de fases

Cada fase abre uma **sessão nova**, com este documento como brief. O diretor coordena e os subagentes executam:

- frontend: Opus, esforço alto (sobe para extra-alto se a fase pedir);
- revisor: Opus, esforço extra-alto;
- demais: Opus, esforço escolhido pelo diretor.

Toda fase termina com `npm run format`, `lint`, `typecheck`, `build`, `audit:motion` e inspeção renderizada, conforme o CLAUDE.md §13.

| Fase | Escopo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Depende de                               | Estado                                                                                                                                                                         |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0    | Decisões D0–D13; atualizar CLAUDE.md e docs (§5)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Dono                                     | **Concluída (2026-12-15)**, exceto o que depende de terceiros: domínio e e-mail pendentes; humanizer a atualizar pelo dono; número a cadastrar como secret do GitHub. Ver §10. |
| 1    | **Conversão mobile:** CTA no header e na primeira dobra; proposta de valor na primeira tela; retorno do formulário sem número; abertura do WhatsApp; contraste do CTA; trava de scroll; restauração de foco; `dvh` no modal                                                                                                                                                                                                                                                                                                                     | D0, D5, D6                               | **Concluída e commitada (`ef66362`, 2026-12-15).** Ver §10.                                                                                                                    |
| 2    | **Performance e mídia:** carga das capas e do vídeo do Hero; poster do primeiro quadro; guarda de seek e fallback de erro; camadas sob o vídeo; salto na hidratação; aurora → CSS; headers de cache no `netlify.toml`; vídeos órfãos; build estável no Netlify; **CTA do Hero na primeira tela também no modo `flow`** (pré-hidratação e reduced-motion: hoje fica depois dos seis momentos, e a linha D6 o empurra mais 81–110px — achados 2 e F5 da revisão da Fase 1); conferir `public/brand/ramos-simbolo-128.png`, que não é referenciado | D3, D12                                  | **Concluída e commitada em `cbf7209` (2026-12-15).** Ver §10.                                                                                                                  |
| H    | **Hospedagem:** migração do Netlify para a Hostinger (site estático), DNS na Cloudflare, SSL, deploy automático pelo GitHub Actions                                                                                                                                                                                                                                                                                                                                                                                                             | Dono (domínio)                           | **Concluída (2026-12-15).** Ver §10, "Hospedagem".                                                                                                                             |
| 3    | **SEO e compartilhamento:** `metadataBase`, imagem OG via `next/og`, Twitter card, `sitemap.ts`, `robots.ts`, `manifest`, JSON-LD, título e H1                                                                                                                                                                                                                                                                                                                                                                                                  | D0 (domínio, resolvido na migração), D13 | **Concluída em `f9e34b0` e publicada (2026-12-17).** Ver §10, "Fase 3".                                                                                                        |
| 4    | **Conteúdo e copy:** correções factuais; textos humanizados; `src/content/ui.ts`; seções faltantes (faixa de posicionamento e suporte/hospedagem/domínio); 7º card de redes sociais com o escopo da D1; FAQ e serviços reescritos conforme a D8                                                                                                                                                                                                                                                                                                 | D1, D2, D8                               | **Concluída em `4586ff6` e publicada (2026-12-17).** Ver §10, "Fase 4".                                                                                                        |
| 5    | **Polimento visual e motion:** pilha de serviços (card 06, foco, shift); vazio após o Hero; easing expo; orçamento de dourado; `width` → `scaleX`; header; alvos de toque; FAQ; itens P2                                                                                                                                                                                                                                                                                                                                                        | Fases 1, 2 e 4                           | **Concluída em `746dab8` e publicada (2026-12-19).** Ver §10, "Fase 5".                                                                                                        |
| 6    | **Revisão final:** revisor extra-alto; QA completo nos 5 viewports e em aparelho real (iOS e Android, dentro do Instagram); revisão de segurança focada; prontidão de deploy                                                                                                                                                                                                                                                                                                                                                                    | Tudo                                     | Pendente                                                                                                                                                                       |

As fases 1 e 2 tocam os mesmos arquivos do Hero, então rodam em sequência. A fase 3 mexe sobretudo em `layout.tsx` e em arquivos novos de `src/app/`, e pode rodar em paralelo com a 2.

### Como retomar numa sessão nova

1. Ler `CLAUDE.md`, este documento e `design-system/ramos-tecnologia/MASTER.md`.
2. Usar `graphify query "<pergunta>" --budget 2000` antes de varrer arquivos.
3. Conferir o estado das decisões (§6) e da fase (§9).
4. Ao concluir a fase: atualizar §6 e §9, rodar `graphify update .` e registrar o que não pôde ser validado.

---

## 10. Registro das fases

### Fase 0 — decisões e documentação (2026-12-15)

- Decisões D0–D13 registradas na §6 com as respostas do dono.
- Atualizados: `CLAUDE.md` (§1, §3, §6, §7, §8, §11, §13), `design-system/ramos-tecnologia/MASTER.md` (§0, §1.2, §1.3, §1.5, §5, §9), `docs/V2-MOTION-MAP.md`, `docs/V2-ASSETS-PENDING.md` e `.env.example` (só comentário).
- `.env.local`: número de WhatsApp gravado. Domínio e e-mail seguem vazios.
- `.prettierignore`: `graphify-out/` e `.impeccable/` excluídos (eram saída gerada e quebravam o `format:check`).
- impeccable atualizado (4.1.2 → 4.13.16; vale após reiniciar o Claude Code). humanizer: o `npx skills` foi bloqueado pelo classificador de permissões; fica com o dono.
- **Pendências de terceiros:** domínio; e-mail; cadastrar `NEXT_PUBLIC_WHATSAPP_NUMBER` nas variáveis do Netlify antes do deploy.
- **Atualização (migração, 2026-12-15):** domínio resolvido (`ramostecnologia.net`). O número vai no secret do GitHub Actions. Ver "Hospedagem" nesta seção.

### Fase 1 — conversão mobile (2026-12-15, commitada em `ef66362`)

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

### Fase 2 — performance e mídia (2026-12-15, commitada em `cbf7209`)

Diretor + frontend (Opus, alto) + revisor (Opus, extra-alto). Relatórios completos nas notas da sessão, fora do repositório: `fase2-baseline.md`, `fase2-frontend.md` e `fase2-revisao.md`.

**Entregue:**

- **Capas do portfólio** (`project-cover.tsx`, `portfolio.tsx`): sem `autoPlay`, `preload="none"`. `poster` e `src` só são atribuídos quando a galeria (`[data-cover-zone]`) chega a uma tela de distância. Sob reduced-motion, só o poster; o vídeo nunca baixa.
- **Vídeo do Hero** (`hero-video-scene.ts`, `hero-video-backdrop.tsx`):
  - `src` com `preload="none"`. A carga completa (`preload="auto"`) começa na primeira interação (toque, ponteiro, roda, tecla, rolagem) ou em ocioso ~2,5 s depois do `load`. Com `saveData`, só na interação.
  - Poster do **primeiro** quadro por variante (`caos-ao-sistema-inicio-desktop.webp`, 52,6 KB; `...-mobile.webp`, 30,2 KB), extraído do próprio mp4 com `ffmpeg`. Entra como fundo CSS da camada de mídia: só o da cena ativa baixa, e ele pinta antes da hidratação.
  - O quadro final (`caos-ao-sistema-final.jpg`) baixa só sob reduced-motion.
  - Guarda de `video.seeking`: no máximo um seek em voo; o alvo mais recente é aplicado no `seeked`.
  - `error`, `stalled` antes do 1º quadro, metadados que não chegam em 10 s ou 1º quadro que não chega em 12 s → `data-hero-media="failed"`, a `src` sai e a composição CSS volta. Sem nova tentativa.
- **Camadas sob o vídeo** (`hero-backdrop.tsx`, `hero.tsx`): `--scene-heat` eliminada (era variável herdada tweenada na `section` inteira); cada camada quente recebe tween de `opacity`. Enquanto o vídeo pinta quadros, o backdrop CSS fica em `display: none`.
- **Salto na hidratação:** script inline síncrono (`src/components/ui/inline-script.tsx`) como primeiro filho do Hero. Ele define `data-scene` com as mesmas media queries do `gsap.matchMedia()` antes da primeira pintura. No desktop, o CSS reserva o percurso do pin (300svh) até o primeiro `onRefresh`. Se a hidratação não assumir em 8 s depois do `load`, volta para `flow`. Sem JS e com reduced-motion, `flow` desde o HTML.
- **CTA do Hero na primeira tela também no `flow`** (achados 2 e F5 da Fase 1): DOM em linha de valor → 1º momento → faixa de CTA → momentos 2 a 6, sem `order` de CSS. A cena cinematográfica mantém a grade `value / copy / cta`.
- **Aurora → CSS** (D3): `soft-aurora.tsx` apagado; `ogl` removido do `package.json` e do lock.
- **Cache** (`netlify.toml`; na migração passou para `public/videos/.htaccess` e `public/brand/.htaccess`): `/videos/*` e `/brand/*` com `public, max-age=2592000, stale-while-revalidate=86400`. Os arquivos não têm hash no nome; regra "trocar o conteúdo = nome novo" em `V2-ASSETS-PENDING.md` §1.
- **Vídeos órfãos** (D12): os 8 arquivos (~38 MB) saíram de `public/videos/`.
- Docs: `V2-MOTION-MAP.md` (Hero, portfólio, chamada final, fallbacks, vídeo) e `V2-ASSETS-PENDING.md`.

**Decisões do diretor nesta fase:**

- **`preload="none"` em vez de `metadata` no vídeo do Hero.** Medido no Chrome (Slow 4G, variante mobile): `metadata` bufferizou ~956 KiB antes de qualquer interação; `none` com `src` atribuída, 0 bytes. O iOS Safari ignora `preload` de qualquer forma.
- **CTA do Hero no `flow`:** opção (b) da revisão da Fase 1 (mudar o DOM), não aceitar só o CTA do header.
- **Cache de 30 dias, não `immutable`:** os nomes não têm hash, e o deploy não invalida o cache do navegador.

**Medições** (build de produção, número de teste só no processo):

| Lighthouse mobile         | Antes (2 execuções) | Depois (mediana de 5, build final) |
| ------------------------- | ------------------- | ---------------------------------- |
| Performance               | 52–53               | 75 (71–84)                         |
| FCP                       | 1,0–1,1 s           | 1,1 s                              |
| LCP                       | 4,7–4,8 s           | 2,4 s (2,0–2,9)                    |
| TBT                       | 1.970 ms            | 935 ms (528–1.517)                 |
| Speed Index               | 4,4–4,6 s           | 3,0 s                              |
| Peso                      | 10.536 KiB          | 482 KiB                            |
| CLS                       | 0                   | 0                                  |
| Acessibilidade / BP / SEO | 100 / 100 / 100     | 100 / 100 / 100                    |

O build final foi medido sem outro processo pesado na máquina. Uma rodada anterior, feita com o revisor rodando navegadores em paralelo, deu TBT de 983–3.828 ms e não vale como referência.

- **Rede sem rolar (390×664 e 1440×900):** antes, as duas capas (5,7 MB) começavam a baixar antes do vídeo do Hero, inclusive com reduced-motion. Depois, até a interação ou o ocioso, só o poster da variante (30 ou 52 KB); nenhuma capa e nenhum poster de capa. Com reduced-motion, só o quadro final (115 KB) e nenhum vídeo. Rolando até o portfólio, as capas carregam e tocam.
- **Salto na hidratação:** antes, com CPU 6x, a composição `flow` ficava pintada ~4,5 s e então saltava (a API `layout-shift` registrava 0 no build; a revisão da Fase 1 mediu 0,706–0,752 em `next dev`). Depois: CLS 0 no build e no dev nos 5 viewports, e posição/visibilidade da linha de valor, do 1º momento e do CTA iguais antes e depois da hidratação.
- **TBT restante:** a maior parte é hidratação do React/Next (~900 ms em CPU 4x) e a criação dos triggers das outras seções. Fica para a Fase 5.

**Build no Netlify (plano B, documentado; nada aplicado):**

> Obsoleto desde a migração para a Hostinger (2026-12-15). Mantido como registro. Ver "Hospedagem" nesta seção.

O Next 16.3 liga por padrão o cache em disco do Turbopack também no build (`experimental.turbopackFileSystemCacheForBuild`, em `.next/cache/turbopack`; ver `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopackFileSystemCache.md`). O runtime do Next no Netlify restaura `.next/cache` entre deploys, então um cache corrompido pode quebrar o próximo build (foi o que quebrou `next/font/google` no estudo). Opções, da mais simples para a mais drástica:

1. **Na hora:** se o build do Netlify falhar com erro de `next/font/google`, usar "Clear cache and deploy site" no painel.
2. **Preventivo recomendado:** `experimental: { turbopackFileSystemCacheForBuild: false }` em `next.config.ts`. Cada build começa limpo; o build local deste site leva ~3 s de compilação, então o custo é desprezível. Exige decisão do dono.
3. **Alternativa sem mexer no Next:** `command = "rm -rf .next/cache/turbopack && npm run build"` no `netlify.toml`.
4. **Último recurso:** `next build --webpack` (passou no estudo), mas troca o bundler de produção e exige QA completo de novo.

Em qualquer caso, conferir no primeiro deploy (`curl -I` num deploy preview) que os headers de cache do `netlify.toml` saem nos arquivos de `public/`, e cadastrar `NEXT_PUBLIC_WHATSAPP_NUMBER` nas variáveis do Netlify antes.

**Validado:** `format`, `lint`, `typecheck`, `build` e `audit:motion` (sem achado novo além do ruído de `.claude/skills` e de escolhas justificadas: `VIDEO_LOOP` das capas, `INFINITE_MOTION` da seta do Hero, `VIDEO_POSTER` em poster atribuído por CSS/IO). Rede, CLS e comparação pré/pós-hidratação nos 5 viewports. Fallbacks com mp4 404, mp4 que nunca responde e todo o JS abortado. Formulário com e sem número. Contraste sobre o poster novo (p95: linha de valor 12,2:1; kicker do 1º momento 4,84:1).

**Revisão** (Opus, extra-alto; relatório em `fase2-revisao.md`): 0 bloqueantes, 4 importantes, 7 menores. Nenhum importante foi confirmado como regressão da Fase 2.

- Corrigidos numa rodada do frontend:
  - **I-1/I-2:** contraste dos kickers do Hero. Era p95 3,62:1 no `flow` reduced a 1440 e 1,80:1 em "A virada" sobre o vídeo no desktop. Agora `--color-ink` com contorno escuro, só em `.rt-hero-beat .rt-eyebrow`: pior caso p95 10,57:1.
  - **I-3:** o único `h1` e os momentos 2 a 6 só entravam na árvore de acessibilidade depois da rolagem (`autoAlpha` → `visibility: hidden`), contra o CLAUDE.md §10. Agora os momentos se ocultam só por `opacity`, e a narrativa inteira é lida na ordem do DOM em qualquer modo.
  - **M-1:** uma hidratação depois do failsafe de 8 s mantém `flow`, sem salto.
  - **M-3:** o poster do LCP é pré-carregado por variante (`ReactDOM.preload` com `media`). Pedido em ~245 ms em vez de ~1,2 s.
  - **M-4:** as capas reagem a mudança de reduced-motion em tempo de execução.
  - **M-5:** `data-hero-frames`.
  - **M-6:** JSDoc duplicado.
- Registrados para a Fase 5/6:
  - **I-4:** recarregar ou voltar sem bfcache perde a posição de rolagem de forma intermitente (desktop 11000 → 28, mobile 9000 → 10). Com bfcache a volta é perfeita. Verificar no aparelho, na volta do `wa.me`; direção: `history.scrollRestoration = "manual"` e restaurar após o primeiro refresh.
  - **M-2:** resize ou rotação que cruza 1024px leva a página ao topo.
  - **M-7:** botão flutuante do WhatsApp sobre o CTA da chamada final no celular.
  - No `flow` reduced a 1440, o título do momento 5 (texto grande) mede p95 4,69:1, com ~2% dos pixels abaixo de 3:1 por um reflexo do quadro final.
- **Re-revisão** (mesmo revisor): as oito correções se confirmam; 0 bloqueantes, 0 importantes, 4 menores.
  - **RR-1** (introduzido na rodada): a faixa da CTA ficava `visibility: hidden` com o palco ainda a ~86% de opacidade. O diretor moveu o corte para 97% da saída (`hero.tsx`). Conferido no navegador: em 390×664 e 1440×900 a CTA segue visível até o palco chegar perto de 0.
  - **RR-2** (aceito): sem JS, o preload ainda baixa o poster da variante (30 ou 52 KiB) sem usá-lo, e o console avisa de preload não usado. Custo pequeno num caso raro.
  - **RR-3:** dois comentários desatualizados, em `hero-backdrop.tsx` e `globals.css`. Corrigidos pelo diretor; a regra dos kickers saiu do meio do comentário da D6.
  - **RR-4** (anterior à Fase 2): no `flow` reduced, a 1ª linha do momento 5 fica no limite de 3:1 a 1280–1440 (p95 3,05–3,26, 4–5% dos pixels abaixo). Direção: reposicionar o quadro final ou um scrim lateral só no `flow` reduced. Fase 5.
- O revisor também corrigiu o próprio método do I-1: media a caixa do elemento, não a do texto. Com o estilo antigo, o kicker do `flow` já passava (p95 5,04). A mudança de cor dos kickers se justifica pelo I-2.

**Não validado:** aparelhos reais (iOS Safari, Android Chrome) e o navegador interno do Instagram — inclusive seeking/scrub, a reação do Safari à troca de `preload` e o autoplay das capas sob a política do iOS; Safari e Firefox desktop; `saveData` real; headers de cache no Netlify (só valem no deploy). Os headers foram validados depois na Hostinger (ver "Hospedagem").

**Para a Fase 5:** TBT de hidratação e dos triggers das outras seções (avaliar adiar a montagem abaixo da dobra); `fromTo` de `clipPath` do portfólio no mobile; `--cta-light` herdada na chamada final; controle de pausa das capas (WCAG 2.2.2); RR-4 (1ª linha do momento 5 sobre o quadro final no `flow` reduced a 1280–1440); I-4 (restauração de rolagem sem bfcache); M-2 (resize cruzando 1024px volta ao topo); botão flutuante do WhatsApp cobrindo a ponta do CTA da chamada final em 390×664 (anterior à Fase 2); manter os `300svh` da reserva de boot em sincronia com `DESKTOP_TRAVEL`.

**Decisão do dono (2026-12-15):** `public/brand/ramos-simbolo-128.png`, que não era referenciado (a D12 não o cobria), foi apagado. A Fase 2 foi commitada em `cbf7209`.

### Hospedagem — migração do Netlify para a Hostinger (2026-12-15)

A conta do Netlify do dono foi removida pela plataforma, e o domínio passou a responder `404` do Netlify. Brief em `docs/V2-HANDOFF-HOSPEDAGEM.md`. O dono aprovou o caminho, cada mudança de DNS, a reinstalação do SSL e o commit com push.

**Caminho escolhido:** site estático (`output: "export"`) em `public_html`, no plano Hostinger que já hospeda os sites dos clientes. O Web App Node.js da Hostinger foi descartado: ele força o modo servidor do Next e para o processo quando ocioso, com partida a frio na primeira visita. Para um link de bio do Instagram, isso pesa mais que tudo.

**No repositório:**

- `next.config.ts`: `output: "export"` e `images: { unoptimized: true }`. O build gera `out/` (ignorado pelo Git).
- `public/.htaccess`: `www` → raiz e HTTP → HTTPS (301), `/.well-known/` fora dos redirecionamentos, `404.html` próprio, sem listagem de pastas. Cache: HTML revalida sempre; JS, CSS e fontes de `/_next/static/` por um ano, `immutable`.
- `public/videos/.htaccess` e `public/brand/.htaccess`: 30 dias (`public, max-age=2592000, stale-while-revalidate=86400`), os mesmos valores que o `netlify.toml` tinha.
- `public/.ramos-site`: marcador da pasta certa. O deploy só envia para uma pasta remota que já tenha esse arquivo, porque usa `mirror --delete`.
- `.github/workflows/deploy-hostinger.yml`: a cada push no `main` (ou à mão, em Actions → "Deploy na Hostinger" → "Run workflow"), faz `npm ci`, `npm run build` com `NEXT_PUBLIC_SITE_URL=https://ramostecnologia.net` e envia `out/` por FTP com TLS (`lftp mirror --reverse --delete`).
- `netlify.toml` removido (decisão do dono; o conteúdo fica no histórico do Git).

**Secrets do GitHub** (Settings → Secrets and variables → Actions; o dono cadastra, ninguém mais digita):

| Secret                        | Valor                                                                    |
| ----------------------------- | ------------------------------------------------------------------------ |
| `FTP_SERVER`                  | IP do FTP em hPanel → Arquivos → Contas FTP, sem `ftp://`                |
| `FTP_USERNAME`                | usuário FTP do site `ramostecnologia.net`, na mesma tela                 |
| `FTP_PASSWORD`                | senha dessa conta (hPanel → "Alterar senha FTP", se não souber)          |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | número comercial, só dígitos. Sem ele o workflow para e nada é publicado |

**Hostinger:** site `ramostecnologia.net` no plano "Unlimited Web Hosting", com SSL vitalício (Let's Encrypt, renovação automática) para a raiz e o `www`, e "Forçar HTTPS" ligado. A primeira emissão saiu só com a raiz, porque o `www` ainda não apontava para o servidor; o SSL foi desinstalado e instalado de novo. O CDN da Hostinger não está na frente do domínio (as respostas saem com `Server: LiteSpeed`). Se for ligado, limpar o cache dele depois de cada deploy. Os sites dos clientes no mesmo plano não foram tocados.

**Cloudflare** (zona `ramostecnologia.net`; decisão do dono: "Somente DNS", sem proxy):

| Registro                  | Antes                                | Depois                       |
| ------------------------- | ------------------------------------ | ---------------------------- |
| `A ramostecnologia.net`   | `75.2.60.5` (Netlify)                | `149.62.37.151`              |
| `CNAME www`               | `ramostecnologia.netlify.app`        | `ramostecnologia.net`        |
| `CNAME centraldeconteudo` | `ramos-central-conteudo.netlify.app` | sem mudança (fora do escopo) |

A zona não tinha MX nem TXT, então nenhum registro de e-mail ou verificação foi afetado. O `centraldeconteudo` ainda aponta para o Netlify e responde com erro de certificado; o destino dele é decisão do dono.

**Deploy manual** (se o GitHub Actions não estiver disponível):

1. `NEXT_PUBLIC_SITE_URL=https://ramostecnologia.net npm run build`, com o número no `.env.local`.
2. Conferir que `out/` tem `index.html`, `404.html`, `.htaccess` e `.ramos-site`.
3. Enviar o conteúdo de `out/` para `public_html` de `ramostecnologia.net` (Gerenciador de arquivos do hPanel ou cliente FTP). Apagar da pasta o que não existir mais em `out/`, sem tocar em `.well-known/`.

**Validado no domínio:** HTTPS na raiz e no `www`, com certificado válido para os dois; `http://` e `www` terminam em `https://ramostecnologia.net/` por 301; canonical e `og:url` com o domínio; vídeos com 30 dias de cache, `video/mp4` e requisição parcial (206); `/brand/` com 30 dias; JS com um ano, `immutable`; HTML revalida; caminho inexistente → `404.html` com status 404; Hero com vídeo e scrub, capa do portfólio, formulário em modo WhatsApp com `wa.me` válido; console limpo (Chrome desktop).

**Deploy automático validado (2026-12-16):** com os 4 secrets cadastrados, o run do commit `5b2bad9` passou em todos os passos. A conta FTP abre direto em `public_html` (o log mostra "Enviando para ./"); foram enviados 62 arquivos e removidos só os JS e CSS do build anterior. O site no ar passou a ser o build do GitHub Actions, com HTTPS, redirecionamento do `www`, canonical, `wa.me` válido, vídeo do Hero e capa do portfólio, e console limpo.

**Não validado:** aparelhos reais e o navegador interno do Instagram.

**Risco aceito no deploy:** o FTP da Hostinger mostra um certificado `*.hstgr.io` e é acessado pelo IP, sem nome DNS que bata com o certificado. O workflow verifica a cadeia, mas não o nome. Isso barra certificado autoassinado, mas não quem esteja no caminho de rede com um certificado válido de outro nome. A alternativa mais forte é SFTP com chave de host fixada, que exige ligar o SSH no plano inteiro (decisão do dono, ainda não tomada).

### Fase 3 — SEO e compartilhamento (2026-12-16, commitada em `f9e34b0`, publicada em 2026-12-17)

Sessão lateral, sem subagentes. Escopo da §9: `metadataBase` e canonical, imagem OG (D13), cartão do X, sitemap, robots, manifesto, JSON-LD, título e H1. Tudo sai como arquivo estático em `out/`.

**Entregue:**

- **Conteúdo centralizado:** `src/content/seo.ts` (título, descrição, textos e medidas da imagem OG) e `src/config/brand.ts` (símbolo da marca e o espelho dos tokens de cor usados fora do CSS: imagem OG, manifesto e `themeColor`). Header e rodapé passaram a ler o símbolo de `brand.ts`; `layout.tsx` lê os fundadores de `site.ts` (era um fato duplicado, §3).
- **Título:** "Ramos Tecnologia | Sites, landing pages e sistemas sob medida" (61 caracteres). Descrição sem mudança (154 caracteres).
- **H1:** a linha de valor (D6) — "Sites, sistemas, aplicativos e automações sob medida para negócios de todo o Brasil." — virou o `h1`. Está na primeira tela em todos os modos (cinematic, reduced-motion, sem JS) e tem os termos de busca. O momento de assinatura ("Transformamos desafios…") virou parágrafo, como os outros momentos. Visual idêntico: `.rt-hero-value` repõe peso 400 e `text-wrap: pretty`, que a base de `h1` mudaria. Outline: um H1, depois H2/H3 das seções.
- **Imagem OG** (`src/app/og.png/route.tsx` → `out/og.png`, 1200×630, ~173 KB): texto à esquerda (rótulo "Estúdio digital" em champanhe, nome em dois andares, linha de valor, domínio), símbolo à direita sob uma luz azul ambiente. O dourado fica só no símbolo. Contraste sobre `navy-900`: 17,9:1 (nome), 9,67:1 (linha e domínio), 14,07:1 (rótulo).
  - **Por que não `opengraph-image.tsx`:** no export estático, a convenção gera `out/opengraph-image`, sem extensão. O LiteSpeed da Hostinger serve extensão desconhecida como `text/plain` (conferido com `curl -I` no site no ar), e WhatsApp e Facebook podem recusar a imagem. O route handler na pasta `og.png/` gera um `.png` de verdade. As tags `og:image*` são declaradas em `layout.tsx`.
  - **Tipografia:** o tri-stack da marca (MASTER §2): Space Grotesk 700 no nome, Inter 500 na linha, JetBrains Mono 500 no rótulo e no domínio. O `next/og` (Satori) só lê TTF, OTF e WOFF, e o `next/font` só guarda woff2. Por isso, com o sim do dono (2026-12-16), os três TTF foram baixados do Google Fonts (subconjunto Latin-1 + pontuação, ~148 KB) para `src/app/_og/fonts/`, com as três licenças OFL e um `README.md` de origem. A pasta `_og` é privada no App Router e não vai para `out/`. Arquivo faltando quebra o build de propósito: a imagem nunca sai com a fonte errada sem aviso.
- **Cartão do X:** `twitter:card` `summary_large_image`. Título, descrição e imagem são herdados do Open Graph pelo próprio Next.
- **`sitemap.xml`:** uma URL (`https://ramostecnologia.net/`), sem `lastmod` (o build roda a cada push, até sem mudança de conteúdo).
- **`robots.txt`:** tudo liberado, com a linha `Sitemap`.
- **`manifest.webmanifest`:** nome, descrição, `pt-BR`, `display: browser` (site institucional, não aplicativo), cores `navy-900`, ícones `icon.png` (256) e `apple-icon.png` (180). `public/.htaccess` ganhou `AddType application/manifest+json .webmanifest`.
- **JSON-LD** (fim do `<body>`): `Organization` (nome, URL, logo, descrição, slogan, fundadores Ana Luz e Paulo Luz com a função, `areaServed` Brasil, `knowsAbout` com os serviços principais de `services.ts`, `sameAs` Instagram; e-mail só quando existir) e `WebSite`. `Organization`, não `ProfessionalService`: este é subtipo de `LocalBusiness`, que pede endereço físico, e a Ramos é remota. Sem telefone, endereço, preço, avaliação ou data de fundação.
- **Sem domínio** (`NEXT_PUBLIC_SITE_URL` vazio): não saem canonical, `og:url`, `og:image` nem JSON-LD; o sitemap fica vazio e o robots sem a linha `Sitemap`; nenhum `localhost` vaza para o HTML.
- **Canonical:** `https://ramostecnologia.net` (o Next tira a barra final da raiz; equivale a `https://ramostecnologia.net/` do sitemap e do JSON-LD).
- `assets.og` saiu de `src/config/assets.ts`. Docs: `V2-ASSETS-PENDING.md` §2.8 e `V2-MOTION-MAP.md` (menções ao H1).

**Validado:** `format`, `lint`, `typecheck`, `build` e `audit:motion` (só os achados já conhecidos: ruído de `.claude/skills`, `VIDEO_LOOP` das capas, `INFINITE_MOTION` da seta do Hero, `VIDEO_POSTER` por CSS). `out/` tem `og.png`, `sitemap.xml`, `robots.txt` e `manifest.webmanifest`. Meta tags conferidas no `out/index.html` (URLs absolutas, medidas da imagem iguais às do PNG). Página servida a partir de `out/`, a 1024 e a 375: um único H1 com o mesmo estilo de antes, sem overflow horizontal, console limpo. Build sem domínio conferido.

**Validado no ar (2026-12-17, deploy `50062839029` do GitHub Actions):** `og.png` responde 200 com `image/png` (176.830 bytes; `Cache-Control` de 7 dias, herdado do `.htaccess`); `sitemap.xml` com `application/xml`; `robots.txt` com a linha `Sitemap`; `manifest.webmanifest` com `application/manifest+json` (o `AddType` funciona no LiteSpeed). O HTML publicado tem canonical, `og:*` e `twitter:*` com a imagem absoluta, um único `h1` e um bloco JSON-LD (`Organization` + `WebSite`) que faz parse.

**Não validado:** a prévia real no WhatsApp, no Instagram e no X, que só aparece ao compartilhar o link num aparelho (pedir nova leitura no [depurador do Facebook](https://developers.facebook.com/tools/debug/) se o link já tiver sido compartilhado antes do deploy); o JSON-LD no [Teste de pesquisa aprimorada](https://search.google.com/test/rich-results) e no [validador do Schema.org](https://validator.schema.org/) (exigem a URL publicada ou colar o código).

**Para a Fase 4:** o 7º serviço (redes sociais, D1) entra sozinho no `knowsAbout` do JSON-LD, porque ele lê `services.ts`. A descrição (`company.shortDescription`, também usada no rodapé) e a linha da imagem OG (`heroValueLine`) não citam redes sociais; se a copy mudar, as duas acompanham sem mexer em código. Manter a descrição em até ~155 caracteres.

### Fase 4 — conteúdo e copy (2026-12-17, commitada em `4586ff6`, publicada em 2026-12-17)

**No ar (deploy `50141020321` do GitHub Actions):** seções na ordem do `CLAUDE.md` §2, com `posicionamento` e `suporte` entre as demais; um único `h1`; meta description de 150 caracteres citando redes sociais; `knowsAbout` com os 7 serviços; nenhuma menção a anúncios; `og.png` responde 200.

Diretor (Opus, extra-alto) + frontend (Opus, alto) + revisor (Opus, extra-alto). O diretor escreveu a copy dos módulos de `src/content/`; o frontend fez o `ui.ts`, as duas seções e a pilha com 7 cards; o revisor revisou código, copy e QA. Relatórios completos nas notas da sessão, fora do repositório: `fase4-frontend.md` e `fase4-revisao.md`.

**Entregue:**

- **7º serviço principal** (D1): "Gerenciamento de redes sociais" em `services.ts`, com o escopo fechado e hoje só no Instagram (imagens e artes dos posts, edição de vídeo quando o post pede, publicação, agendamento, gestão do perfil com edição da biografia, pacote de postagens contratável sem quantidade, valor ou plano). A pilha se ajustou sozinha: 7 cards, "N / 7", percurso de 581%. O botão do card mostra "Ver detalhes" e leva o nome do serviço só para leitor de tela (a 360px, "Ver detalhes de Gerenciamento de redes sociais" ocupava 3–4 linhas e 78px). O 7º serviço entrou sozinho no `knowsAbout` do JSON-LD.
- **Meta description** (`company.shortDescription` + `coverage`, também no rodapé e na seção "A empresa"): agora cita redes sociais, com 150 caracteres. Título, H1 (`heroValueLine`) e a imagem OG não mudaram.
- **Faixa de posicionamento** (`src/components/sections/positioning/`, entre Transformação e Serviços): os cinco pontos do Storyboard (`positioningPoints` em `site.ts`), banda `navy-800`, `h2` discreto "Como a Ramos Tecnologia trabalha". Motion conforme o MOTION-MAP §3.4: um `gsap.fromTo` de `x` e `opacity` sobre o grupo, `once`, em `gsap.matchMedia()`; sem JS e com reduced-motion, visível de imediato.
- **"Manutenção, hospedagem, domínio e suporte"** (`src/components/sections/support/`, entre Fundadores e FAQ): composição editorial em duas colunas, condições comerciais reais (Pix, cartão, prazo variável, hospedagem gratuita por 12 meses, suporte por assinatura), um CTA por serviço que abre o formulário com ele já selecionado. Sem valores, planos ou pacotes.
- **D8:** FAQ, serviços, processo e pilares fiéis ao "Como o projeto é feito" do CLAUDE.md §3. Saíram: correção "dentro do escopo original", "ajustes após o período de uso real", "orçada separadamente", "sem assinatura, demanda avulsa", "trabalhamos com o seu domínio", "conteúdo provisório", "informamos o prazo com a proposta". A etapa "Revisão e validação" virou "Testes". Com a resposta do dono (item 7 abaixo), os testes passaram a acontecer "antes de publicar" no processo, na FAQ, no pilar "Entrega" e nos itens de "Bots e automações". FAQ novas: "Vocês testam o projeto?" e "O que entra no gerenciamento de redes sociais?".
- **Copy:** "transformar" só no slogan ("Transformamos desafios em experiências digitais.", que é a assinatura da marca e o `slogan` do JSON-LD); momentos 2, 3 e 5 do Hero reescritos sem tríade e sem jargão; os 7 pares dor → solução se respondem; título e lead da Transformação e do Processo sem frase de efeito; CTA final "Conte o que o seu negócio precisa resolver." com o botão "Descrever meu projeto"; repetições cortadas ("assinatura mensal", "contato direto", "caso a caso" passaram a ter uma seção dona cada).
- **`src/content/ui.ts`:** todos os textos fixos dos componentes (cabeçalho, Hero, seções, modais, formulário, rodapé, botão do WhatsApp, rótulos da mensagem do WhatsApp, link de pular conteúdo). Dicionário `ptBR` tipado e `ui = dictionaries[locale]`, sem seletor de idioma. Textos com variável são funções. Fatos (empresa, fundadores, Instagram) são derivados de `site.ts` (`founderNames` novo).
- **Acentos** nos textos de `assets.ts` que viram `alt`/`aria-label` ("Elisângela", "Composição atmosférica"...). Rodapé com `founderNames`.
- **Nome acessível das linhas divididas:** os spans em bloco do Hero e da chamada final não tinham espaço entre si, e o `textContent` colava a última palavra de uma linha na primeira da seguinte ("negócioprecisa"). Cada linha termina com espaço agora.
- **Foco por teclado em `Reveal`:** um controle focado dentro de um bloco ainda não revelado ficava invisível por 0,6–0,8 s. `[data-reveal]:focus-within` mostra o bloco na hora (`globals.css`).
- **Docs:** `V2-STORYBOARD.md` (cenas 02, 03, 04, 05, 06 — link do Douglas da D2 —, 07, 10, 11 e 12), `V2-MOTION-MAP.md` (§3.4, §3.5, §3.8) e `V2-ASSETS-PENDING.md` §2.10 (o manifesto existe desde a Fase 3).

**Validado:** `format`, `lint`, `typecheck`, `build` e `audit:motion` (só os achados conhecidos: `VIDEO_LOOP` das capas, `INFINITE_MOTION` da seta do Hero, `VIDEO_POSTER` por CSS/IO, ruído de `.claude/skills`). QA renderizado pelo frontend e pelo revisor em 1440, 1280, 1024, 768, 390 e 360, e reduced-motion em 1440 e 390: sem overflow horizontal, um único `h1`, outline H2/H3 coerente, pilha correta nos modos cinematic, sticky e flow, seções novas com dourado no máximo uma vez e alvos de 48px, console limpo. Os momentos do Hero cabem nas regiões; contraste mediano ~18,9:1 (o "custo" melhorou em relação à Fase 3). Formulário com o número (envio para `wa.me`, número nunca impresso) e sem o número (só no processo; indisponibilidade + Direct em `ig.me`). Os 4 CTAs de suporte pré-selecionam o serviço certo e Esc devolve o foco. O diretor conferiu as correções pós-revisão no navegador (360 e 1440).

**CLS da pilha (comparação do revisor, 1440×900, 5 execuções):** site no ar com 6 cards, mediana 1,876; HEAD local com 6 cards, 1,876; build com 7 cards, 1,558 (máximo 3,31; valores atípicos aparecem nas duas versões). O engate do pin dá o mesmo shift de 1,0 nas duas. **O 7º card não piorou o CLS**; o defeito do engate do `rt-stack-frame` continua para a Fase 5.

**Revisão** (Opus, extra-alto): 0 bloqueantes, 5 importantes, 22 menores. Os 5 importantes foram corrigidos pelo diretor (repetição de "assinatura mensal", testes com um "quando" que o fato não tem, fatos repetidos pela página, FAQ de conteúdo que não respondia, foco invisível em `Reveal`), além dos menores de copy, do botão do 7º card, do espaço não separável em "Paulo Luz" na chamada final e do tipo `ExternalOpenMode` reaproveitado. A faixa trocou `autoAlpha` por `opacity`, para os itens não saírem da árvore de acessibilidade antes da rolagem (mesmo motivo do I-3 da Fase 2).

**Perguntas para o dono** (fatos retirados por não estarem confirmados). Todas respondidas pelo dono em 2026-12-17 e aplicadas em `services.ts`, `faq.ts`, `narrative.ts` e `site.ts`:

1. Domínio que o cliente já tem: **sim**, a Ramos usa esse domínio no projeto.
2. Textos e imagens: **a Ramos prepara**. Não faz sessão de fotos nem vai ao local.
3. Prazo: **estimado depois da conversa com o cliente**, quando o tipo de projeto já foi entendido, e então definido e informado. O site não diz "junto com a proposta" (FAQ "prazo" e etapa "Planejamento").
4. Hospedagem: **gratuita por 12 meses**, sem condição, para todo cliente que fecha projeto. O site não diz nada sobre o que acontece depois dos 12 meses. Entrou nas condições (`commercialTerms`, seção de suporte e rodapé), no item "Hospedagem" e na FAQ.
5. Entrega e suporte: **sem a assinatura mensal**, o cliente recebe o serviço contratado funcionando, mas sem suporte; **com ela**, tem suporte sempre que precisar (FAQ, item "Suporte continuado" e etapa 07 do processo).
6. Redes sociais: **hoje só Instagram**. Criação de imagens, edição de vídeo quando o post pede, gestão do perfil com edição da biografia para deixá-lo mais profissional, e o cliente pode contratar um pacote de postagens (sem quantidade, valor ou plano). **A Ramos não trabalha com anúncios pagos**, e o site não menciona anúncios em lugar nenhum.
7. Testes: **acontecem antes da publicação**. O projeto só é finalizado e entregue depois de todos os testes necessários, funcionando como deve.

Os fatos foram conferidos no navegador em 390 e 1440 (seção de suporte, condições, processo, FAQ, card e modal de redes sociais, pilar "Entrega"): sem overflow horizontal, cards da pilha sem texto cortado, console limpo. O registro no `CLAUDE.md` §3 ("informado pelo dono (2026-12-17)") foi autorizado pelo dono; o texto está pronto nas notas da sessão (`fase4-claude-md-rascunho.md`) e é aplicado pela sessão em que o dono deu a autorização.

**Não validado:** aparelhos reais (iOS, Android, navegador interno do Instagram), Safari e leitor de tela real; CLS com rede lenta; resize ao vivo, voltar/avançar e recarregar no meio da página; contraste do Hero medido em só 3 quadros por momento; o build sem número foi feito com webpack, não Turbopack.

**Para a Fase 5:** CLS do engate do `rt-stack-frame`; card 07 espiando no rodapé no modo cinematic; índice dourado nos 7 cards; contraste da "virada" sobre o brilho do vídeo no desktop (até 3,2% dos pixels abaixo de 4,5:1, texto igual ao da Fase 3); easing `power2.out` da faixa → família expo; o rótulo da faixa aparece antes dos itens (`start` 85%); `toLowerCase()` no CTA de suporte (vale para pt-BR, não para a futura versão `en`); "Com a Ramos" escrito à mão no `ui.ts`; os `alt` dos projetos em `assets.ts` repetem à mão os nomes de `projects.ts`; `heroScrollNarrative.label` sem uso. Fora do escopo do código: o CLAUDE.md §2 poderia citar `src/content/ui.ts` como dono dos textos fixos (exige autorização do dono, D9).

### Fase 5 — polimento visual e motion (2026-12-17 a 2026-12-18, commitada em `746dab8`, publicada em 2026-12-19)

**No ar (deploy `50441133905` do GitHub Actions):** conferido no HTML servido por `ramostecnologia.net`: home 200 com um único `h1`; botões de pausa das duas capas ("Pausar o vídeo de Elisângela Neri", "… de Douglas Brito"); nomes acessíveis únicos no portfólio ("Ver detalhes de …", "Acessar projeto de …"); marcação nova da chamada final, do processo e do botão do WhatsApp; link "Conhecer nossos projetos"; `og.png`, `robots.txt` e `sitemap.xml` respondem 200. Não conferido no navegador nem em aparelho real.

Diretor (Opus, extra-alto) + frontend (Opus, alto) + revisor (Opus, extra-alto), em quatro rodadas de implementação e três revisões. O revisor da rodada 2 caiu no limite de uso sem gravar o relatório; o diretor da sessão seguinte reconstruiu a revisão pelo histórico e mediu o que faltava. Desde então, todo subagente grava o relatório item a item. Relatórios completos nas notas da sessão, fora do repositório: `fase5-baseline.md`, `fase5-r1-*.md`, `fase5-r2-*.md`, `fase5-r3-*.md` e `fase5-r4-frontend.md`.

**Entregue:**

- **Pilha de serviços sem CLS.** Na linha de base, rolar a 1440×900 dava CLS 1,523 (engate 1,0 + soltura). O pin do frame virou `position: sticky` também no desktop: a seção reserva `max(100svh, 32rem) + var(--stack-travel)` (`STACK_TRAVEL`, 581, em `services.tsx`) e o ScrollTrigger só calcula o progresso. CLS ao rolar: 0 em 1440, 1280, 1024 e 390. O card seguinte entra de uma distância medida (`fromTo` de `y`) e não espia mais sob o card ativo. Foco por teclado num card ainda não revelado leva a rolagem até ele, no desktop e no sticky (testado com Tab a cada 100 ms e 300 ms). No celular deitado, se o maior card não cabe, a pilha usa o `flow`.
- **Vazio depois do Hero.** A moldura do Hero também é `sticky` no desktop, sem pin. A saída (opacidade do palco e véu) ocupa `EXIT_TRAVEL` de rolagem depois da soltura: moldura e palco sobem com a rolagem nativa e "O que muda" vem logo abaixo, sem margem negativa e sem tween de `y`, então a CTA nunca fica coberta, nem a 3600 px/s. Maior faixa vazia: de 90–94% da viewport para 29–36% em todos os tamanhos. A reserva de boot vem de `heroTravel()`, uma fonte só; o `300svh` fixo saiu.
- **Easing.** `EASE` em `src/lib/gsap.ts`: entradas em `expo.out`; trocas bidirecionais em `power2.inOut`, que é o `--ease-inout` do MASTER §6. A saída do palco do Hero usa `expo.in`, exceção registrada. Nenhum `power*` solto em `src/`.
- **Regras técnicas.** `width` → `scaleX` nas linhas da Transformação; o header condensa só por fundo, borda e blur, com altura fixa; saiu a transição de opacidade solta dos cards.
- **Dourado ≤ 1 por viewport.** Índices da pilha, cantos do portfólio e a hairline de Fundadores ficaram neutros.
- **Alvos de toque ≥ 44 px** (CLAUDE.md §10) no header, na navegação, no rodapé, no formulário e no link do Direct. O MASTER recomenda 48 px; o diretor manteve 44 px como piso do projeto.
- **Contraste.** Véu local atrás da "virada" do Hero no desktop: antes até 2,9% dos pixels abaixo de 4,5:1, depois 0% em 1440, 1280 e 1024. Scrim lateral no `flow` reduzido do desktop. "Conhecer nossos projetos" virou link real (`#projetos`), com 12 px, cor `ink` e contorno escuro: ≥ 4,5:1 renderizado nos 6 tamanhos medidos.
- **Hero.** No desktop, linha de valor (o `h1`), momento e CTA formam um bloco. A linha de valor tem 16 px no celular, e 14 px em telas com menos de 600 px de altura. No celular deitado (`SHORT_LANDSCAPE`: largura < 1024 px, altura < 600 px, paisagem) o Hero usa o `flow`; a condição vale no script de boot, no `gsap.matchMedia()` e no `media` do preload do poster.
- **Botão do WhatsApp.** Sai da frente da CTA final (`data-float-avoid`), mas não some nem fica `inert` enquanto tem foco.
- **Posição da rolagem** (`src/components/layout/scroll-keeper.tsx`, novo, montado no `layout.tsx`):
  - guarda seção e fração ao cruzar 1024 px, por resize ou giro, também sob reduced (antes voltava ao topo);
  - leva a carga com âncora à seção certa (antes `/#projetos` a 1024 parava fora do alvo);
  - restaura a posição ao recarregar ou voltar sem bfcache (o ScrollTrigger liga `history.scrollRestoration = "manual"`; antes a página voltava ao topo depois do pin do portfólio); em recarga e voltar, a posição salva vence o hash;
  - a reaplicação para no primeiro gesto do visitante (roda, toque, tecla, ponteiro, `click`), em `hashchange` e `popstate`, quando o hash muda ou quando a rolagem se afasta mais de 48 px do que o próprio componente escreveu; teto de 12 s;
  - sem ouvinte de `scroll`; resize só de altura é ignorado; no `sessionStorage` vão só a seção, a fração e o caminho.
- **FAQ.** O painel fechado recebe `hidden="until-found"`: a busca da página encontra a resposta e o `beforematch` abre o item. O papel de região fica só no painel aberto (antes, 14 regiões vazias para o leitor de tela). Sem JS, todas as respostas ficam abertas.
- **Modais.** Título e corpo continuam preenchidos durante a animação de saída (`src/lib/use-last-present.ts`).
- **Portfólio.**
  - Nomes acessíveis únicos ("Ver detalhes de …", "Acessar projeto de …").
  - Botão de pausa de 44×44 nas capas em vídeo (WCAG 2.2.2): rótulo que muda, não volta a tocar sozinho, some sob reduced.
  - No desktop, foco por teclado dentro do portfólio leva a timeline até o painel focado; nenhum controle fica recortado pelo `clip-path`.
  - No celular, a revelação das capas usa máscara por `transform` em vez de `clip-path`: tempo de pintura de 59–65 ms para 12–17 ms (CPU 4x).
  - O formulário aberto por "Quero um projeto semelhante" vem com o serviço do projeto (`service` em `projects.ts`).
- **Processo.** A linha decorativa saiu de dentro do `<ol>`.
- **Texto.** Corpo de leitura com 16 px ou mais (`--fs-body` parte de 1rem); dicas e erros do formulário com 15 px; rótulos mono de 11 para 12 px. Botões, links de navegação, rótulos de campo e itens curtos de lista ficam com 15 px: são controles e metadados, não corpo (decisão do diretor).
- **Chamada final.** O scrub anima só a `opacity` das duas camadas de luz; antes reescrevia `--cta-light` na seção a cada quadro. O véu escuro fica entre a luz azul e a champanhe, como antes.
- **Faixa de posicionamento** (`positioning-list.tsx` virou `positioning-reveal.tsx`). Não "pisca" quando a hidratação chega com a faixa já na tela. A entrada animada voltou no desktop alto: um `fromTo` com `scrollTrigger` criado depois do `load` perdia o estado inicial no `refresh` do próprio construtor; virou `gsap.set` + `gsap.to`.
- **Conteúdo.** Nenhum texto visível novo. Strings novas só para leitor de tela: `portfolio.actionTarget`, `portfolio.pauseCover` e `portfolio.playCover`. Textos fixos que estavam em componentes passaram para `ui.ts` e `site.ts` (CTAs do suporte, `alt` dos projetos derivado do nome); `heroScrollNarrative.label` e o caminho morto `hasWhatsapp` saíram.

**Validado:** `format:check`, `lint`, `typecheck`, `build` com e sem número e `audit:motion` sem achado novo (o `GSAP_CLEANUP` no `scroll-keeper` é falso positivo: os ouvintes saem no cleanup, conferido em Strict Mode). CLS 0 na carga em `/` e ao rolar em 1440, 1280, 1024 e 390, também com CPU 6x. Overflow horizontal 0 e console limpo em 8 tamanhos, com e sem reduced. Teclado na pilha (7/7 e 6/6), no portfólio (0 focos invisíveis em 48), nos modais, no FAQ e no formulário. Sem JS; formulário com e sem número; dourado ≤ 1 por viewport; Strict Mode (`next dev`). O diretor repetiu no build final os testes do revisor: recarregar e voltar com hash (6/6), resize de tablet, `location.hash` por script, clique no menu com CPU 4x e 6x, foco no portfólio, troca de modo sob reduced (12/12) e a chamada final contra a rodada 2.

**Revisões:** r1 com 3 importantes (foco na pilha, cortina cobrindo a CTA em rolagem rápida, estalo na troca da Transformação); r2 com 2 (foco do botão do WhatsApp caindo no `body`, contraste do link do Hero); r3 com 3 (posição ao recarregar com hash, reaplicação desfazendo a navegação do visitante, foco invisível no botão de pausa). Todos corrigidos e conferidos.

**Não validado:** aparelho real (iOS, Android, navegador interno do Instagram), inclusive giro, celular deitado, pausa das capas, revelação por `transform` e restauração da rolagem; Firefox e Safari (o Safari não implementa `until-found`: lá o FAQ fechado fica `hidden` comum, sem busca); Ctrl+F real abrindo o FAQ (o Chromium headless não executa a busca); leitor de tela real; custo por quadro da chamada final.

**Pendências (rodada própria ou Fase 6):**

- CLS ≈ 1 na carga direta com âncora no desktop (`/#projetos`): a hidratação troca o modo da pilha e o espaçador do pin do portfólio com a âncora na tela. A carga em `/` (bio do Instagram) tem CLS 0. Correção: decidir a cena da pilha e do portfólio num script de boot e reservar o percurso em CSS, ou trocar o pin do portfólio por sticky.
- TBT ~1 s com CPU 4x, dominado pela hidratação (init dos tweens). O ganho exige criar as timelines das cenas abaixo da dobra sob demanda.
- Recarregar e clicar no menu nos primeiros 200 ms em aparelho lento: a página chega 48–772 px além do destino, porque o layout ainda muda depois da âncora (mesma causa do CLS acima). Ninguém é puxado de volta.
- Um `location.hash` trocado antes da hidratação é revertido pelo roteador do Next, como antes da fase.
- Celular deitado: o CTA do Hero fica 19–45 px abaixo da primeira tela (antes ficava fora durante toda a narrativa). Levá-lo para dentro exige mexer na composição do Hero.
- Outros `fromTo` com `scrollTrigger` criados na hidratação (capas no celular, chamada final, Transformação) podem perder o estado inicial pela mesma causa da faixa de posicionamento. Não medido.
- 320×568, fora dos tamanhos do projeto: 12 conflitos de cabimento no Hero, iguais antes e depois.
- Decisões do dono ainda abertas: "Melhor horário" opcional no formulário e origem do contato (UTM).
