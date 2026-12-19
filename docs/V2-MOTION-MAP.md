# V2 — Motion map

Comportamento temporal de cada seção. A direção narrativa está em
[`V2-STORYBOARD.md`](./V2-STORYBOARD.md); o sistema visual em
[`../design-system/ramos-tecnologia/MASTER.md`](../design-system/ramos-tecnologia/MASTER.md).

**Atualizado em 2026-12-15** para refletir o código e as decisões do dono (D3, D4).
Os valores abaixo foram lidos no código. Onde o código não confirma, está escrito "não verificado".

> **Fase 5 (2026-12-18):** o Hero e a pilha de serviços deixaram de usar pin (são `sticky` também
> no desktop), o easing foi centralizado em `EASE` e entrou o `ScrollKeeper`. Onde as tabelas da
> §3 citam `pin`, `anticipatePin`, `power*`, `--cta-light` ou `clip-path` no celular, vale a §9.

**Motores:**

- **GSAP 3.15 + ScrollTrigger** são os donos de todo motion ligado à rolagem: pin, scrub,
  parallax, revelações por scroll e timelines de cena.
- **Pacote `motion` (gratuito) — decisão D4, 2026-12-15.** Autorizado só para interações de
  componente (hover, press, entrada e saída de modal, layout, gestos). **Ainda não instalado.**
  Salvaguardas: nunca anima nada ligado à rolagem; nunca anima o mesmo nó que o GSAP; import
  por componente com `LazyMotion`; estado de reduced-motion projetado também nele.
- **Plugins do GSAP:** `SplitText` e `Flip` vêm grátis no `gsap` 3.15 instalado e podem ser
  usados sem nova dependência. Hoje nenhum dos dois é importado. `ScrollSmoother` continua
  proibido (é smooth-scroll).
- **Proibidos:** Lenis, `framer-motion`, Motion+ (pago), Anime.js, Three.js, WebGL, qualquer
  outra biblioteca de animação ou smooth-scroll.
- **Aurora removida (D3, Fase 2, 2026-12-15):** `soft-aurora.tsx` e a dependência `ogl` saíram.
  A chamada final usa só o fundo em CSS (`.rt-final-layer-a/b` + grão). Ver §3.10.

**Nível:** Cinematic. **Três efeitos-assinatura**, apoiados por movimento complementar discreto.

---

## 1. Tokens compartilhados

| Token          | Valor                                        | Aplicação                        |
| -------------- | -------------------------------------------- | -------------------------------- |
| `--ease`       | `cubic-bezier(0.16, 1, 0.3, 1)` — `expo.out` | Entradas, revelações, hover      |
| `--ease-inout` | `cubic-bezier(0.65, 0, 0.35, 1)`             | Trocas de estado bidirecionais   |
| `--dur-fast`   | `150ms`                                      | Press, toggle, feedback imediato |
| `--dur-base`   | `220ms`                                      | Hover, borda, cor                |
| `--dur-slow`   | `420ms`                                      | Reveal, entrada de modal         |
| `--dur-scene`  | `800ms` — **não definido em `globals.css`**  | Mudança de composição de cena    |

**Travel:** desktop `y: 28–40px` · mobile `y: 14–20px`.
**Stagger:** `0.06–0.08s`, máximo 8 filhos por grupo.
**Saída ≈ 0.7× da entrada.**
**Scrub no código (2026-12-15):** Hero `0.3` · Transformação `0.5` · Serviços `0.7` ·
Portfólio `0.6` · Processo `0.6` · Chamada final `0.8`. Nunca `true`.

**Easing no código (Fase 5):** `EASE` em `src/lib/gsap.ts`. Entradas e revelações em
`EASE.enter` (`expo.out`); trocas bidirecionais e saídas dentro de scrub em `EASE.swap`
(`power2.inOut`, a mesma cúbica do `--ease-inout` do MASTER §6). Exceção registrada: a saída do
palco do Hero usa `expo.in`. Nenhum `power*` solto em `src/`.

---

## 2. Condições responsivas

Uma única API: **`gsap.matchMedia()`**. `ScrollTrigger.matchMedia()` é depreciado e **proibido**.
As condições vivem em `src/lib/gsap.ts` (`MEDIA`):

```ts
const mm = gsap.matchMedia(root.current);

mm.add(
  {
    desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
    mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
    reduceMotion: "(prefers-reduced-motion: reduce)",
  },
  ({ conditions }) => {
    /* ... */
  },
);

return () => mm.revert(); // cleanup completo, sempre
```

- `mm.revert()` no unmount, **sempre**. Nunca `ScrollTrigger.killAll()`.
- Seletores escopados ao root do componente via `gsap.utils.toArray(sel, root)`.
- Correto sob React Strict Mode: cada efeito monta → limpa → monta sem duplicar timelines.
- `invalidateOnRefresh: true` em toda geometria baseada em função.
- `markers` **nunca** em produção — nenhum literal `markers: true` existe no código.
- `ScrollTrigger.config({ ignoreMobileResize: true })`: o refresh só acontece quando a largura
  muda, não quando a barra de endereço do celular aparece ou some.
- **Tablet em retrato (768px) cai no ramo `mobile`**, porque o corte é 1024px.

---

## 3. Mapa por seção

### 3.1 Header

| Campo                   | Valor                                                                                                                                                                                                                                                                                    |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Presença discreta que se condensa quando a história começa a andar.                                                                                                                                                                                                                      |
| **Trigger**             | `start: "top -80"`, `onToggle` troca `data-state` (`top` ↔ `condensed`), sem scrub. Segundo trigger `start: 0` → `end: "max"` escreve `--progress`.                                                                                                                                      |
| **Entrada / Saída**     | Transparente e alto (72px) → sólido, mais baixo (62px), hairline inferior. Reverte ao subir.                                                                                                                                                                                             |
| **Técnica**             | `ScrollTrigger` dentro de `gsap.context()` (não usa `matchMedia`). CSS faz a transição. `--progress` escrito em `onUpdate` (nunca `setState`).                                                                                                                                           |
| **Duração / distância** | Transição CSS `220ms` em fundo, borda, `backdrop-filter` e altura. Progresso acompanha o documento inteiro.                                                                                                                                                                              |
| **Replay**              | Sim, reversível.                                                                                                                                                                                                                                                                         |
| **Mobile**              | **2026-12-15:** CTA compacto visível em todos os tamanhos (`.rt-header-cta`, alvo de 44px). Rótulo "Solicitar projeto" abaixo de 768px e "Solicitar um projeto" a partir de 768px. Botão de menu abaixo de 1024px. Menu: Esc ouvido no `document` e trava de scroll contada (ver §3.11). |
| **Reduced motion**      | O estado condensado continua. A transição de 220ms do header **não** é desligada; só a barra de progresso perde a transição. Barra mantida (é informação).                                                                                                                               |
| **Cleanup**             | `context.revert()`.                                                                                                                                                                                                                                                                      |

---

### 3.2 Hero — **efeito-assinatura 1**

Código: `src/components/sections/hero/hero.tsx` e `hero-video-scene.ts`.

| Campo                   | Valor                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Conduzir do conflito à entrada da Ramos dentro de uma única cena controlada.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Trigger**             | **Um único** `ScrollTrigger`: `trigger: section`, `start: "top top"`, `scrub: 0.3`, `animation: timeline`, `invalidateOnRefresh: true`. Desktop: `pin: frame`, `pinSpacing: true`, `anticipatePin: 1`. Mobile: sem pin.                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **Distância**           | Desktop: `end: "+=300%"` (constante `DESKTOP_TRAVEL`). Mobile: `end: "bottom bottom"`; a seção mede `100svh + 210svh` (`--hero-travel`), então o percurso é ~210svh.                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **Técnica**             | **Uma** timeline normalizada de 0 a 1 conduz textos, atmosfera, parallax, vídeo, indicador e saída. **O nó fixado (`[data-hero-frame]`) nunca é animado** — os transforms ocorrem em filhos (`[data-hero-stage]`, linhas, camadas).                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Entrada / Saída**     | Cada momento (fatia `U = 0.144`): `opacity 0 → 1` em `0.22U` + linhas `yPercent 115 → 0` (desktop) ou `100 → 0` (mobile), `0.38U`, stagger `0.05U`, `power2.out`. Saída em `início + 0.72U`: `opacity → 0` em `0.18U`, linhas `yPercent → -46` em `0.26U`, stagger `0.03U`, `power2.in`. O primeiro momento já começa visível. **Só `opacity`, nunca `visibility`/`autoAlpha`** (correção I-3): os 6 momentos ficam na árvore de acessibilidade desde a carga, na ordem do DOM. O `h1` é a linha de valor, fora da timeline (Fase 3). `pointer-events` acompanha a opacidade (`set` na timeline): só o momento ativo recebe ponteiro e seleção. |
| **Fundo**               | **Um** vídeo por dispositivo, percorrido pela mesma timeline — ver §8. A composição CSS (`HeroBackdrop`) fica por baixo como primeira pintura e fallback.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Camadas**             | Parallax ao longo de toda a timeline. Desktop: campo `-6`, malha `-12`, feixe `-20` (`yPercent`). Mobile: campo `-4`, malha `-7`. **Enquanto o vídeo pinta quadros** (`data-hero-frames` na seção), o `HeroBackdrop` fica `display: none`: parallax, calor, desfoque e grão não pintam nem compõem. Sem vídeo, com falha ou antes do primeiro quadro, as camadas seguem vivas.                                                                                                                                                                                                                                                                  |
| **Atmosfera**           | **Fase 2:** sem variável herdada. Os nós marcados com `data-hero-heat="<opacidade quente>"` (sobreposição quente do campo, malha, feixe, fio dourado) recebem tweens diretas de `opacity` até o valor quente em `0.9U`, a partir de `(índice da virada − 0.25) × U` (virada = 4º momento, ~0.40). Só `opacity`; nenhum `setState` por frame.                                                                                                                                                                                                                                                                                                    |
| **CTA**                 | **2026-12-15:** "Solicitar um projeto" **saiu da timeline**. É estático e visível desde a primeira tela, sem entrada animada. Motivo: a entrada no carregamento ficava oculta por até ~2s em CPU lenta (`lagSmoothing` durante a hidratação).                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Indicador**           | "Conhecer nossos projetos" (`[data-hero-scrollhint]`, `aria-hidden`, não é link) entra em **0.75** da timeline: `autoAlpha 0 → 1` em `0.3U`. A faixa reserva altura. "Role para continuar" (`[data-hero-cue]`) some em `0.2U` → `0.6U`.                                                                                                                                                                                                                                                                                                                                                                                                         |
| **Replay**              | Reversível — subir restaura o contexto narrativo.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Mobile**              | `data-scene="cinematic-sticky"`: `position: sticky` no frame (`top: var(--header-h)`, altura `100svh − header`), sem pin; o trigger só calcula o progresso. Os 6 momentos permanecem. Vídeo retrato 720×1280.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Reduced motion**      | **Sem pin, sem sticky, sem scrub, sem vídeo.** `data-scene="flow"` desde o HTML, camadas quentes na opacidade final (`gsap.set`), `data-hero-media="static"`; o último quadro (`caos-ao-sistema-final.jpg`) é fundo CSS de `.rt-hero-media` só sob `prefers-reduced-motion: reduce`. Ordem do DOM: linha de valor → 1º momento → faixa da CTA → momentos 2 a 6. CTA na primeira tela.                                                                                                                                                                                                                                                           |
| **Saída**               | De **0.93 a 1.00** (7%): o palco sai em `opacity 0 / yPercent -8` (`power2.in`) e o véu `[data-hero-exit]` sobe para a cor de "O que muda", antes de o pin ou o sticky soltar. Só a faixa da CTA recebe `visibility: hidden` (em `0.93 + 0.07 × 0.97`, com o palco já em ~6% de opacidade; correção RR-1 — em `0.93 + 0.035` ela sumia de uma vez com o palco ainda visível), para o botão invisível sair da ordem de Tab; o `h1` (linha de valor) continua na árvore depois que a cena passa.                                                                                                                                                  |
| **Cleanup**             | `mm.revert()` + limpeza explícita: `disposeVideo()` (tira `src`, `preload="none"`, `load()`), `scrollTrigger.kill()`, `timeline.kill()`, `data-scene="flow"`, remoção de `data-hero-boot`. `refreshAfterFonts()` cancelado.                                                                                                                                                                                                                                                                                                                                                                                                                     |

**Timeline (progresso de 0 a 1):**

```
0.000  problema    momento 1 já visível ──── sai em 0.104
0.144  custo       entra ──── sai em 0.248
0.288  sintomas    entra ──── sai em 0.392
0.396  camadas quentes (data-hero-heat) sobem de opacidade (até ~0.526)
0.432  VIRADA      entra ──── sai em 0.536
0.576  metodo      entra ──── sai em 0.680
0.720  assinatura  entra e fica até a saída (o H1 é a linha de valor, fora da timeline)
0.750  indicador "Conhecer nossos projetos" entra
0.000 → 0.930  vídeo do primeiro ao último quadro
0.930 → 1.000  saída do palco + véu de saída
```

O CTA "Solicitar um projeto" não tem tween própria: fica visível de 0 até 0.93 e só sai junto
com o palco, que o contém.

**Primeira pintura (Fase 2, 2026-12-15).** Um script inline (`InlineScript`, primeiro filho da
seção) define `data-scene` com as mesmas media queries do `gsap.matchMedia()` e marca
`data-hero-boot` antes da primeira pintura. Com JS e sem reduced-motion, o HTML já pinta a cena
cinematográfica só com o 1º momento (o CSS oculta os demais e o indicador) e o poster do
**primeiro quadro** da variante certa. Sem JS ou com reduced-motion: `flow`. No desktop,
`data-hero-boot` também reserva no CSS a altura do percurso fixado
(`max(100svh, 30rem) + 300svh`, igual a `DESKTOP_TRAVEL`) e só sai no primeiro `onRefresh` do
trigger, já com o espaçador do pin. Se a hidratação não assumir a cena em 8s após `load`, o
script volta para `flow` e marca `data-hero-boot-expired`; uma hidratação que chegue depois
mantém o `flow` nesta visita (sem salto `flow → cinematic` sob quem já está lendo). A
hidratação marca `data-hero-owned` ao assumir, e o failsafe deixa de agir. Linha de valor, 1º momento e CTA ficam na mesma posição antes e
depois da hidratação nos 5 tamanhos medidos; CLS 0 com CPU 6x (build e `next dev`).

> **Fase 5:** sem pin no Hero, a reserva de boot é a própria altura da seção em CSS, vinda de
> `heroTravel()` em `hero.tsx` (fonte única; o `300svh` fixo saiu). O script de boot também manda
> o celular deitado (`SHORT_LANDSCAPE`) para o `flow`, com a mesma condição do `gsap.matchMedia()`.

---

### 3.3 Dores e Transformação

| Campo                   | Valor                                                                                                                                                |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Mostrar a conversão de cada dificuldade — a transformação é o produto.                                                                               |
| **Trigger**             | **Um gatilho POR LINHA**: `trigger: row`, `start: "top 68%"`, `end: "top 48%"`, `scrub: 0.5` (mobile `80%` → `56%`)                                  |
| **Estado inicial**      | Explícito via `gsap.set()`: `pain` `autoAlpha 1 / x 0`, `solution` `autoAlpha 0 / x +shift`, `--row-heat 0`. Nada depende de `from()` ambíguo.       |
| **Entrada / Saída**     | Passagem **sequencial**: "Hoje" sai em `0 → 0.45`; "Com a Ramos" entra em `0.55 → 1`. Sem sobreposição de texto no meio.                             |
| **Técnica**             | Uma timeline por linha; 7 linhas independentes. `x` curto (12px desktop / 6px mobile) + hairline que acende via `--row-heat`.                        |
| **Duração / distância** | Altura natural da seção (sem pin). Cada linha consome ~20vh de scroll.                                                                               |
| **Replay**              | Reversível.                                                                                                                                          |
| **Mobile**              | Mesma lógica, sem pin, janelas mais largas (`80%` → `56%`) e `x` reduzido — o toque não precisa de precisão.                                         |
| **Reduced motion**      | Sem scrub. "Antes" e "depois" aparecem lado a lado, estáticos, com rótulos textuais explícitos — a informação nunca depende do movimento nem da cor. |
| **Cleanup**             | `mm.revert()`.                                                                                                                                       |

> **Por que um gatilho por linha, e não uma cena fixada.** A versão anterior usava uma única
> timeline ancorada na seção (`start: "top 62%"`). Como a seção é alta, o progresso já corria
> enquanto apenas o cabeçalho estava visível e as linhas 01–03 apareciam transformadas.
> A alternativa fixada foi descartada porque as 7 linhas mais o cabeçalho não cabem em uma
> viewport de 768px — pinar cortaria conteúdo em notebook. Com um gatilho por linha é
> **estruturalmente impossível** consumir uma transformação antes de chegar nela.

---

### 3.4 Faixa de posicionamento — _respiro_

> **Fase 4 (2026-12-17): criada.** Código: `src/components/sections/positioning/positioning.tsx`
> (Server Component) e `positioning-list.tsx` (client, só a revelação). Um único `gsap.fromTo`
> sobre os 5 itens, dentro de `gsap.matchMedia()` escopado à lista, com `mm.revert()` no
> unmount. Sem JS, ou antes da hidratação, os itens já estão visíveis: o estado oculto só é
> aplicado pelo GSAP. Sem pin; a faixa não é coberta pela entrada do pin dos Serviços.
> **Fase 5:** a revelação vive em `positioning-reveal.tsx` (substituiu `positioning-list.tsx`),
> com `EASE.enter`. Se a hidratação chega com a faixa já passada do gatilho, nada é escondido (sem
> "pisca"). O estado oculto é um `gsap.set` seguido de `gsap.to` com o gatilho: um `fromTo` com
> `scrollTrigger` criado depois do `load` perdia o estado inicial no `refresh` do construtor.

| Campo                   | Valor                                                                                                                              |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Pausa entre cenas intensas, sem perder o ritmo.                                                                                    |
| **Trigger**             | `start: "top 85%"`, `once: true`                                                                                                   |
| **Entrada**             | Revelação progressiva, `x: 24 → 0`, `opacity 0 → 1` (não `autoAlpha`: os itens ficam na árvore de acessibilidade), stagger `0.08`. |
| **Técnica**             | Tween único sobre o grupo. **Sem marquee infinito** — a faixa é adjacente a conteúdo relevante e precisa ser lida.                 |
| **Duração**             | `600ms`.                                                                                                                           |
| **Replay**              | Não (`once: true`).                                                                                                                |
| **Mobile**              | `x: 12`, stagger `0.05`.                                                                                                           |
| **Reduced motion**      | Conteúdo visível imediatamente, sem tween.                                                                                         |
| **Cleanup**             | `mm.revert()`.                                                                                                                     |

---

### 3.5 Serviços — **efeito-assinatura 2**

Código: `src/components/sections/services/services.tsx`. **7 cards desde a Fase 4** (o 7º é
"Gerenciamento de redes sociais", decisão D1); a distância se recalcula sozinha pelo número de
cards (581%), e o "N / 7" vem de `services.length`. O botão "Ver detalhes de …" do 7º card
quebra em 3 linhas a 360px; o `line-height` e o `padding-block` do botão foram ajustados para
ele não encostar na borda (em uma linha continua com 48px).

| Campo                   | Valor                                                                                                                                                                                                                                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Alcance como progressão, não como catálogo plano. Um serviço por vez.                                                                                                                                                                                                                                                   |
| **Trigger**             | `trigger: section`, `start: "top top"`, `pin: frame`, `scrub: 0.7`, `anticipatePin: 1`, `invalidateOnRefresh: true`                                                                                                                                                                                                     |
| **Distância**           | `totalUnits = cards − 1 + 0.6` (permanência final). `end: "+=" + round(totalUnits × 88) + "%"`. Com 6 cards: 5.6 × 88 = **493%**. Com 7: 6.6 × 88 = 581%.                                                                                                                                                               |
| **Técnica**             | Cards em `position: absolute` dentro do frame fixado. **O frame não é animado.** Estado inicial: card 0 em `yPercent 0`, os demais em `yPercent 108`. Card entrante: `yPercent 108 → 0`, `duration 1`, `power2.out`. Card anterior: `scale 1 → 0.94`, `yPercent → -3`, `--card-light 1 → 0.45`. `z-index` = índice + 1. |
| **Iluminação**          | `--card-light` (CSS custom property) controla opacidade da borda e do brilho interno. Cor não é o único diferenciador: o índice numérico e o conteúdo também mudam.                                                                                                                                                     |
| **Duração / distância** | ~88% de viewport por card, mais 0.6 unidade de permanência do último card.                                                                                                                                                                                                                                              |
| **Replay**              | Reversível.                                                                                                                                                                                                                                                                                                             |
| **Mobile**              | **Sem GSAP.** `data-scene="sticky"`: cada card em `position: sticky`, `top: calc(var(--header-h) + 1rem)`, em grid vertical. Sem hover. Sem overflow. Cada card legível e clicável.                                                                                                                                     |
| **Reduced motion**      | `data-scene="flow"`. Sem pin, sem scrub. Cards em coluna vertical normal, na ordem do DOM.                                                                                                                                                                                                                              |
| **Cleanup**             | `mm.revert()` — pin, spacer e timeline — e `data-scene="flow"`.                                                                                                                                                                                                                                                         |

**Regra crítica aplicada:** o elemento que o ScrollTrigger mede (`pin`) é um wrapper estável;
os transforms vivem nos cards (`[data-stack-card]`), filhos internos.

**Resolvidas na Fase 5:** o card seguinte espiava sob o card ativo; botões de cards não revelados
recebiam foco por Tab sem a rolagem acompanhar; layout shift em `rt-stack-frame` ao fixar. O
frame agora é `sticky` (sem pin); ver §9.

---

### 3.6 Portfólio — **efeito-assinatura 3**

| Campo                   | Valor                                                                                                                                                                                                                                                                                                           |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Prova visual. Os projetos ocupam a tela como cinema, não como thumbnails.                                                                                                                                                                                                                                       |
| **Trigger**             | `trigger: section`, `start: "top top"`, `pin: true`, `scrub: 0.6`                                                                                                                                                                                                                                               |
| **Distância**           | `distance()` = `offsetLeft` do último painel − do primeiro (medida de layout, imune ao `transform` já aplicado). `end: max(distance() * 2, altura do viewport da trilha)` — metade para permanências, metade para o deslocamento.                                                                               |
| **Técnica**             | Timeline de 2 unidades: permanência → trilha `x: () => -distance()` (`ease: "none"`, de 0.5 a 1.5) → permanência. Máscara `clip-path: inset(0 100% 0 0) → inset(0 0% 0 0)` **apenas na mídia**, `0.3`, `power2.out`. Parallax interno `xPercent 4 → -4`. Texto e botões nunca dependem do scroll para aparecer. |
| **Mídia**               | Capas em vídeo (`project-cover.tsx`): `muted`, `loop`, `autoPlay`, `preload="metadata"`. Tocam só com o card em quadro (IntersectionObserver, `rootMargin: "120px 0px"`, `threshold: 0.15`) e com a aba visível. Ver `V2-ASSETS-PENDING.md` §2.5–2.6.                                                           |
| **Duração / distância** | Apenas 2 projetos → cena curta e proporcional.                                                                                                                                                                                                                                                                  |
| **Replay**              | Reversível.                                                                                                                                                                                                                                                                                                     |
| **Mobile**              | **Sequência vertical**, sem pin e sem rolagem horizontal. Revelação por máscara `inset(0 0 100% 0) → inset(0 0 0% 0)`, `0.8`, `power2.out`, `start: "top 85%"`, `once: true`.                                                                                                                                   |
| **Reduced motion**      | Sem pin, sem scrub, sem máscara animada. Frames empilhados e visíveis. As capas recebem só o `poster`; o vídeo não é baixado.                                                                                                                                                                                   |
| **Cleanup**             | `mm.revert()`; o observer e o listener de `visibilitychange` das capas são removidos no unmount.                                                                                                                                                                                                                |
| **Respiro**             | O Processo, logo em seguida, é deliberadamente sem pin.                                                                                                                                                                                                                                                         |

**Nota:** nenhum conteúdo existe apenas dentro da cena horizontal. Sem JavaScript, os dois
projetos permanecem no DOM, legíveis e com link funcional.

**Carga das capas (Fase 2, 2026-12-15):** sem `autoPlay`, `preload="none"`, sem `src` e sem
`poster` no HTML. Um IntersectionObserver com margem `100% 0px` (uma tela de antecedência)
observa a zona `[data-cover-zone]` (no desktop a galeria horizontal recorta o segundo card,
então observar o próprio vídeo atrasaria a carga) e atribui `poster` e `src`. Sob
reduced-motion, só o `poster`. Nada das capas é baixado na carga da página. A preferência é
acompanhada em tempo de execução (`change` do `MediaQueryList`): ligada, a capa para e perde a
`src`; desligada, a capa já próxima da tela recebe a `src` e toca se estiver em quadro.

**Pausa das capas (Fase 5):** botão de 44×44 no canto da moldura (WCAG 2.2.2), com rótulo que
muda ("Pausar o vídeo de …" / "Reproduzir o vídeo de …"). A pausa do visitante vence o
IntersectionObserver e a troca de aba; só o botão retoma. Some sob reduced, onde nada toca.

---

### 3.7 Processo — _respiro_

| Campo                   | Valor                                                                                                                                                                                                                |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Reduzir insegurança tornando o método visível e ordenado.                                                                                                                                                            |
| **Trigger**             | `trigger: list`, `start: "top 62%"`, `end: "bottom 65%"`, `scrub: 0.6`, `invalidateOnRefresh: true`                                                                                                                  |
| **Entrada / Saída**     | Linha vertical `scaleY: 0 → 1` (`transform-origin: top center`, `ease: "none"`, duração = nº de etapas). Cada etapa: `--step-active 0 → 1` em `0.5`, a partir de `índice × 0.92`. Etapas inativas recuam, sem sumir. |
| **Técnica**             | Um scrub sobre a lista inteira. Sem pin.                                                                                                                                                                             |
| **Duração**             | Altura natural da lista.                                                                                                                                                                                             |
| **Replay**              | Reversível.                                                                                                                                                                                                          |
| **Mobile**              | Idêntico ao desktop: o código não separa os dois ramos.                                                                                                                                                              |
| **Reduced motion**      | `scaleY: 1`, todas as etapas com `--step-active: 1`, sem scrub.                                                                                                                                                      |
| **Cleanup**             | `mm.revert()`.                                                                                                                                                                                                       |

---

### 3.8 Ramos Tecnologia · Fundadores · Suporte

> **2026-12-15:** estas seções **não usam GSAP**. Usam o componente `Reveal`
> (`src/components/ui/reveal.tsx`): IntersectionObserver + transição CSS.
> **Fase 4 (2026-12-17):** a seção "Manutenção, hospedagem, domínio e suporte"
> (`src/components/sections/support/`, entre Fundadores e FAQ) foi criada com o mesmo `Reveal`.
> O CTA de cada item (`support-cta.tsx`, o único trecho client) abre o formulário com o serviço
> já selecionado e devolve o foco ao botão.

| Campo                   | Valor                                                                                                                                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Consolidar, humanizar e demonstrar continuidade — em tom baixo.                                                                                                                                           |
| **Trigger**             | IntersectionObserver por bloco, `threshold: 0.18`, `rootMargin: "0px 0px -12% 0px"`. Dispara uma vez (`unobserve`).                                                                                       |
| **Entrada**             | `opacity 0 → 1`, `translateY(1.75rem) → 0` (28px), transição CSS `600ms var(--ease)`. Escalonamento por `--reveal-delay`: `índice × 60ms` nos itens de Ramos Tecnologia.                                  |
| **Fundadores**          | Um único `Reveal` sobre o bloco inteiro (frame e nomes juntos). Ana Luz e Paulo Luz entram no mesmo instante, com a mesma transição — a paridade é também temporal. Não há máscara de revelação do frame. |
| **Duração**             | `600ms`.                                                                                                                                                                                                  |
| **Replay**              | Não.                                                                                                                                                                                                      |
| **Mobile**              | Idêntico ao desktop (mesmo deslocamento de 1.75rem).                                                                                                                                                      |
| **Reduced motion**      | O observer não é criado. CSS força `opacity: 1`, `transform: none`, sem transição.                                                                                                                        |
| **Cleanup**             | `observer.disconnect()` no unmount.                                                                                                                                                                       |
| **Sem JS**              | Conteúdo visível: só fica oculto depois que `data-motion-ready` é aplicado na raiz.                                                                                                                       |

---

### 3.9 FAQ

| Campo                   | Valor                                                                                                                 |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Remover fricção. A resposta precisa chegar rápido.                                                                    |
| **Trigger**             | Interação (clique/teclado). Sem ScrollTrigger.                                                                        |
| **Técnica**             | **CSS puro** — transição de `grid-template-rows: 0fr → 1fr`. GSAP não participa: é mais leve e não atrasa a abertura. |
| **Duração**             | `260ms`. Rotação do chevron: não verificado.                                                                          |
| **Replay**              | Sim, a cada interação.                                                                                                |
| **Mobile**              | Idêntico.                                                                                                             |
| **Reduced motion**      | Abertura instantânea, sem transição. Conteúdo e semântica preservados.                                                |
| **Cleanup**             | Nenhum recurso de motion a limpar.                                                                                    |

**Fase 5:** o painel fechado recebe `hidden="until-found"` pelo DOM depois do `transitionend` (na
carga e sob reduced, na hora); um ouvinte `beforematch` abre o item que a busca da página
encontrou. O papel de região fica só no painel aberto. Sem JS, `@media (scripting: none)` abre
todas as respostas. O Safari não implementa `until-found`: lá o painel fechado fica `hidden` comum.

---

### 3.10 Chamada final

Código: `src/components/sections/final-cta/final-cta.tsx`.

| Campo                   | Valor                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Fechar o arco no mesmo lugar do Hero, agora transformado.                                                                                                                                                                                                                                                                                                               |
| **Trigger**             | Parallax e luz: `trigger: section`, `start: "top bottom"`, `end: "bottom top"`, `scrub: 0.8`. Título: `start: "top 78%"`, `once: true`.                                                                                                                                                                                                                                 |
| **Entrada / Saída**     | `--cta-light` sobe de `0.35` para `0.8`. Camadas CSS em parallax: desktop `.rt-final-layer-a` `yPercent -10` e `-b` `-16`. Título revelado por linha: `yPercent 108 → 0`, `0.72s`, stagger `0.07`, `power3.out`.                                                                                                                                                        |
| **Duração**             | Travessia da seção.                                                                                                                                                                                                                                                                                                                                                     |
| **Replay**              | Parallax reversível; revelação do título uma vez.                                                                                                                                                                                                                                                                                                                       |
| **Mobile**              | Parallax só na primeira camada, `yPercent -5`.                                                                                                                                                                                                                                                                                                                          |
| **Reduced motion**      | `--cta-light: 0.8`, sem parallax, título visível. CTA sempre imediato.                                                                                                                                                                                                                                                                                                  |
| **Cleanup**             | `mm.revert()`.                                                                                                                                                                                                                                                                                                                                                          |
| **Mídia**               | Sem vídeo, por decisão explícita do briefing.                                                                                                                                                                                                                                                                                                                           |
| **Fundo**               | **Só CSS (D3, Fase 2):** `.rt-final-layer-a/b` + grão. A aurora WebGL (`soft-aurora.tsx`, `ogl`), o `next/dynamic`, o estado de falha, as constantes `AURORA_*` e o véu `.rt-final-veil` foram removidos; `ogl` saiu do `package.json`. Pendência (Fase 5): `--cta-light` é uma variável herdada tweenada na `section` (custo de recálculo de estilo nos descendentes). |

---

### 3.11 Formulário e modais

Código: `src/components/ui/modal.tsx`, `src/lib/scroll-lock.ts`.

| Campo                   | Valor                                                                                                                                                                                                                                                            |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Converter. O movimento não pode atrapalhar.                                                                                                                                                                                                                      |
| **Trigger**             | Abertura/fechamento (estado React).                                                                                                                                                                                                                              |
| **Técnica**             | **CSS puro.** Overlay `opacity 0 → 1` em `200ms`. Painel `opacity` + `translateY(12px) → 0`; `scale(0.98) → 1` só a partir de 640px. GSAP não participa.                                                                                                         |
| **Duração**             | Entrada `280ms` · saída `180ms` (0.64×).                                                                                                                                                                                                                         |
| **Replay**              | A cada abertura.                                                                                                                                                                                                                                                 |
| **Mobile**              | Abaixo de 640px: painel ancorado embaixo, `max-height: 92dvh` (fallback `92vh`), rolagem interna, sem `scale`. A partir de 640px: centralizado, `88dvh`. Rodapé com `env(safe-area-inset-bottom)`.                                                               |
| **Reduced motion**      | Sem transform; só troca de opacidade em `120ms`. Overlay sem transição.                                                                                                                                                                                          |
| **Trava de scroll**     | **2026-12-15:** trava **contada** (`lockScroll()` em `src/lib/scroll-lock.ts`). Cada modal e o menu mobile recebem a própria liberação; `data-scroll-locked` só sai do `<body>` quando a última trava é liberada. Liberação idempotente (segura em Strict Mode). |
| **Teclado**             | **2026-12-15:** Esc e Tab ouvidos no `document` enquanto o modal está aberto (`open`); um modal em saída já removeu o listener. Se o foco estiver fora do painel, Tab o devolve para dentro. Ao fechar, o foco volta ao gatilho ou ao `returnFocus` informado.   |
| **Cleanup**             | Listener de teclado, focus trap e trava de scroll removidos no unmount.                                                                                                                                                                                          |
| **Regra**               | **Nenhum movimento infinito, parallax ou pulso perto do formulário.**                                                                                                                                                                                            |

---

### 3.12 Microinterações e ambiente

| Elemento                  | Motion                                                                                                       | Reduced motion                       |
| ------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------ |
| Botões                    | `translateY(-1px)` + troca de cor, `220ms`                                                                   | Só cor (transição de 1ms)            |
| Cards                     | Borda + `translateY(-2px)`, `220ms`                                                                          | Só borda                             |
| Links                     | Underline com `background-size`, `220ms`                                                                     | Underline estático                   |
| Foco                      | `outline` 2px `--rt-blue-soft`, offset 3px, **sem transição**                                                | Idêntico                             |
| Botão WhatsApp flutuante  | Pulso de anel, `2.4s`, `var(--ease)`, infinito, **pausa no hover/foco**. Só existe com o número configurado. | **Estático**, anel em opacidade 0.35 |
| Seta do indicador do Hero | Movimento ambiente (`data-ambient-motion`)                                                                   | Parada                               |
| Indicadores de seção      | Só se ajudarem a navegação; troca de estado em `220ms`                                                       | Estado sem transição                 |

Nenhuma microinteração depende de cursor. Em `pointer: coarse`, hover vira `:active` + `:focus-visible`.

Quando o pacote `motion` entrar (D4), ele assume interações desta tabela e dos modais, nunca o
mesmo nó animado pelo GSAP. Hoje tudo aqui é CSS.

---

## 4. Orçamento de cena

| Recurso                                        | Limite         | Real (2026-12-15)                                                                   |
| ---------------------------------------------- | -------------- | ----------------------------------------------------------------------------------- |
| Seções fixadas (pin)                           | ≤ 3            | Desktop: 1 — Portfólio; Hero e Serviços usam sticky desde a Fase 5. Mobile: 0 pins. |
| Pins adjacentes sem respiro                    | 0              | 0 — Serviços libera antes do Portfólio; Processo é respiro longo                    |
| Atrações focais simultâneas                    | 1              | 1                                                                                   |
| Elementos com glow simultâneos                 | 1 por viewport | 1                                                                                   |
| Bibliotecas de motion                          | 1              | 1 (GSAP). `motion` autorizado (D4), não instalado.                                  |
| Runtimes de render além do DOM                 | 0              | 0 — aurora WebGL removida na Fase 2 (D3).                                           |
| Movimento infinito perto de leitura/formulário | 0              | 0 — o RAF da aurora saiu com a D3.                                                  |
| `setState` do React por frame de scroll        | 0              | 0 — refs e CSS custom properties                                                    |
| `markers: true` em produção                    | 0              | 0                                                                                   |

---

## 5. Fallbacks e degradação

| Falha                             | Comportamento                                                                                                                                                                                                                        |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| JavaScript desabilitado           | Todo o conteúdo permanece no DOM, legível, em fluxo vertical. Links e âncoras funcionam. Nada é oculto por padrão à espera de animação.                                                                                              |
| GSAP falha ao carregar            | Idem — o estado base é válido; a animação é enhancement sobre ele.                                                                                                                                                                   |
| `prefers-reduced-motion: reduce`  | Variante projetada, descrita seção a seção acima. O vídeo do Hero não é baixado; as capas carregam só o poster, sem vídeo.                                                                                                           |
| Touch / mobile                    | Pins substituídos por sticky ou fluxo normal; galeria horizontal vira sequência vertical.                                                                                                                                            |
| Vídeo do Hero falha ou atrasa     | `error`, `stalled` sem progresso por 6s antes do primeiro quadro, metadados que não chegam em 10s ou primeiro quadro que não chega em 12s: `data-hero-media="failed"`, `src` removida, e a composição CSS volta. Sem nova tentativa. |
| Capa de projeto falha             | O `<video>` sai (`onError`) e o fundo do card permanece.                                                                                                                                                                             |
| Mídia real ausente (demais slots) | Fallback abstrato em CSS na proporção final. Sem layout shift na substituição futura.                                                                                                                                                |
| Fontes carregando                 | `display: swap` + `ScrollTrigger.refresh()` após `document.fonts.ready`, uma única vez (`refreshAfterFonts`).                                                                                                                        |

---

## 6. Verificação exigida

- [ ] Nenhuma timeline duplicada sob React Strict Mode (montar → limpar → montar).
- [ ] Nenhum pin spacer órfão após resize ou navegação back/forward.
- [ ] Nenhum `ScrollTrigger.killAll()` em cleanup de componente.
- [ ] Nenhum `ScrollTrigger.matchMedia()` (depreciado).
- [ ] Nenhum `markers: true`.
- [ ] Nenhum nó fixado sendo animado diretamente.
- [ ] Sem overflow horizontal em qualquer breakpoint.
- [ ] Reduced motion verificado no navegador, não apenas escrito.
- [ ] `npm run audit:motion` executado e cada apontamento analisado.
- [ ] Scrub do vídeo do Hero testado em aparelho real (iOS e Android, no navegador do Instagram).
- [ ] Se `motion` entrar: nenhum nó animado por `motion` e GSAP ao mesmo tempo.

---

## 7. Correções de responsividade e sincronização (rodada de ajustes)

Registro histórico do que foi corrigido, a causa encontrada no código e como foi verificado.
Os valores atuais estão nas seções 3 e 8; parte desta tabela descreve versões anteriores.

| #   | Problema relatado                                    | Causa confirmada no código                                                                                                                      | Correção                                                                                                                                             |
| --- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Frases longas do Hero estouravam a viewport          | `.rt-hero-copy` usava **um único** `--fs-display` (`clamp(2.75rem, 7vw, 6rem)`) com `max-width: 16ch` para todas as frases, sem termo de altura | Três níveis (`short`/`medium`/`long`) derivados da contagem de caracteres, com `min(vw, vh)` dentro do `clamp` e medida em `ch` por nível            |
| 2   | Botões do Hero cruzavam o título                     | `.rt-hero-cta` era `position: absolute` dentro do mesmo espaço absoluto dos momentos                                                            | O palco virou **grid de duas faixas** (copy `1fr` / CTA `auto`). Os botões saíram do contêiner animado e ganharam faixa própria com altura reservada |
| 3   | Hero ainda visível ao entrar em "O que muda"         | A timeline terminava com o último momento e os CTAs em opacidade total; o pin soltava nesse instante                                            | Saída explícita do palco (filho interno) antes da liberação do pin. Hoje: últimos 7% (0.93 → 1), com véu de saída                                    |
| 4   | Itens de "O que muda" já transformados na chegada    | Uma timeline única em `start: "top 62%"` sobre uma seção alta — o progresso corria com só o cabeçalho visível                                   | Um gatilho **por linha**, com estados iniciais explícitos via `gsap.set()`                                                                           |
| 5   | Painéis de projeto grandes demais; botões invisíveis | Mídia `16:10` sem teto de altura, com o texto **abaixo** dela, e `overflow: hidden` no ancestral que continha as ações                          | Painel em duas áreas lado a lado, `max-height` na mídia, recorte movido só para a trilha                                                             |
| 6   | — (encontrado na verificação)                        | Último card de Serviços chegava exatamente ao liberar o pin                                                                                     | Permanência de `0.6` unidade antes do fim                                                                                                            |
| 7   | — (encontrado na verificação)                        | CSS do projeto estava **fora de camada**, derrotando utilitários do Tailwind (`hidden`, `text-[…]`) — o CTA do header aparecia no celular       | Todo o CSS próprio movido para `@layer base` / `@layer components`. Em 2026-12-15 o CTA do header passou a aparecer no celular de propósito (§3.1)   |
| 8   | CTA do Hero invisível por segundos no carregamento   | Entrada do CTA via tween no carregamento, esticada pelo `lagSmoothing` durante a hidratação                                                     | **2026-12-15:** CTA estático, fora da timeline, visível desde a primeira tela                                                                        |
| 9   | Fechar um modal destravava o scroll de outro aberto  | Atributo `data-scroll-locked` liga/desliga compartilhado entre modais e menu                                                                    | **2026-12-15:** trava contada em `src/lib/scroll-lock.ts`                                                                                            |

### Verificação executada

Navegador real (Chrome via Playwright, instalado **fora** do projeto — nenhuma dependência
adicionada ao `package.json`), nas 7 viewports exigidas: `360×800`, `390×844`, `768×1024`,
`1024×768`, `1366×768`, `1440×900`, `1920×1080`. Esta rodada é anterior às mudanças de
2026-12-15 (CTA estático, trava contada); não foi repetida para elas neste documento.

Assertivas automatizadas, todas aprovadas:

- nenhum overflow horizontal em 8 alturas de scroll por viewport;
- nenhuma palavra cortada, nenhum momento do Hero invadindo o header ou saindo da viewport;
- nenhum cruzamento entre CTA e título em 14 amostras da cena fixada;
- palco do Hero em opacidade `0.00` no fim do pin;
- toda linha de "O que muda" entrando na viewport ainda em "Hoje" (14–19 amostras por viewport);
- mídia, nome e botão do painel de projeto ativo simultaneamente dentro da viewport;
- `prefers-reduced-motion`: 6/6 momentos e 7/7 linhas visíveis, 0 pin spacers, CTAs disponíveis;
- resize `1440 → 900 → 1600` com a página aberta: 0 overflow, 0 pin spacers órfãos;
- recarregamento no meio da página: 0 overflow;
- 12 paradas de teclado, todas com caixa visível; 0 erros de console;
- React Strict Mode (dev): 3 pin spacers (um por cena fixada), sem timelines duplicadas;
- âncora + voltar: 3 pin spacers, 0 overflow.

---

## 8. Narrativa em vídeo do Hero (percorrida pela rolagem)

**Atualizado em 2026-12-15.** Um único `<video>` atrás dos textos (`hero-video-backdrop.tsx`).
A lógica vive em `hero-video-scene.ts`, isolada da narrativa textual.

### Um vídeo por dispositivo

| Variante | Arquivo                                       | Medidas           | Quando                           |
| -------- | --------------------------------------------- | ----------------- | -------------------------------- |
| Desktop  | `/videos/caos-ao-sistema-scroll-desktop.mp4`  | 1280×720          | ≥ 1024px                         |
| Mobile   | `/videos/caos-ao-sistema-scroll-mobile.mp4`   | 720×1280, retrato | < 1024px                         |
| Poster   | `/videos/caos-ao-sistema-inicio-desktop.webp` | 1280×720, 51 KB   | Primeiro quadro, ≥ 1024px        |
| Poster   | `/videos/caos-ao-sistema-inicio-mobile.webp`  | 720×1280, 30 KB   | Primeiro quadro, < 1024px        |
| Still    | `/videos/caos-ao-sistema-final.jpg`           | 1280×720          | Último quadro, só reduced-motion |

Fragmentação e Sistema Organizado vêm **reunidos no mesmo arquivo**, com a transição já
incorporada. Não há mais dois vídeos nem dissolução em CSS. Tamanhos e codificação em
`docs/V2-ASSETS-PENDING.md` §2.11.

A `src` é atribuída em tempo de execução e o HTML não declara `<source>`, então só uma variante
é baixada. `width`/`height` da variante são definidos antes de qualquer byte chegar.

Os posters são fundo CSS de `.rt-hero-media`, por cena (`cinematic` → desktop,
`cinematic-sticky` → mobile): só o `url()` da cena ativa é baixado, antes da hidratação.
Também vão para o `<head>` como `<link rel="preload" as="image">` (via `ReactDOM.preload`) com
`media` igual a `MEDIA.desktop` / `MEDIA.mobile`, inclusive `prefers-reduced-motion:
no-preference`: o preload scanner os descobre no HTML e só a variante que casa é baixada
(nenhuma sob reduced-motion). Sem `fetchPriority: "high"`, que faria o React emitir também um
cabeçalho HTTP `Link`.

O estado "o vídeo já tem quadro" é `data-hero-frames` na `section` (o `<video>` mantém o
marcador `data-hero-video`).

### Carga (Fase 2)

- Na montagem: `src` com `preload="none"` — **0 bytes** de vídeo.
- Promoção para `preload="auto"` (+ `load()` só se o motor não começou) na primeira interação
  (`pointerdown`, `touchstart`, `wheel`, `keydown`, `scroll`) ou em ocioso: `requestIdleCallback`
  ~2,5s depois de `load` (timeout 3s). Com `saveData`, só na interação.
- Desvio da decisão "metadata": no Chrome, `preload="metadata"` bufferiza até `canplaythrough`
  (~956 KiB da variante mobile em Slow 4G antes de qualquer interação). `none` + promoção
  entrega o mesmo efeito sem esse custo.

### Uma timeline, um trigger

O vídeo **não tem ScrollTrigger próprio**. A versão anterior tinha dois triggers sobre o mesmo
intervalo (textos com `scrub: 0.5`, vídeo com `scrub: 0.22`); a diferença fazia os quadros
saltarem. Hoje a cena acrescenta uma tween à timeline do Hero:

- `currentTime: 0 → duração − 0.05s`, `ease: "none"`, de **0 a 0.93** do progresso;
- de 0.93 a 1.00 o vídeo segura o último quadro enquanto o palco sai;
- tudo sob o `scrub: 0.3` do trigger único (§3.2).

A tween só entra depois de `loadedmetadata` e se a duração for finita. É uma tween de proxy
(`progress 0 → 1`, `immediateRender: false`) inserida na posição 0; não há `refresh()` (a
tween não muda medidas). O `onUpdate` pede um tempo; se `video.seeking`, o alvo fica pendente e
o mais recente é aplicado em `seeked` (no máximo um seek em voo). O vídeo nunca toca sozinho:
sem `autoplay`, sem `loop`, sem controles, sem áudio, `pause()` explícito.

### Removido em relação à versão anterior

- segundo vídeo e dissolução por opacidade entre 45% e 55%;
- trigger próprio do vídeo (`scrub: 0.22`, `refreshPriority: -1`);
- movimento ambiente no topo (oscilação de `currentTime` entre 0 e 0,4s);
- variantes 1080/720 (`fragmentacao-*`, `sistema-organizado-*`), hoje órfãs em `public/videos/`.

### Movimento reduzido

Sem scrub e sem download: a cena de vídeo não é criada e o `<video>` fica sem `src`.
`data-hero-media="static"` esconde o `<video>`; o último quadro é fundo CSS de `.rt-hero-media`
só sob `prefers-reduced-motion: reduce` (a `<img>` `.rt-hero-still` saiu).
O diagnóstico de 2026-12-15 confirmou que nenhum vídeo é baixado sob reduced-motion.

### Verificação

- Codificação confirmada com `ffprobe` em 2026-12-15 (ver ASSETS §2.11).
- Continuidade, reversibilidade e navegadores: as medições anteriores (19 tempos distintos em
  19 amostras; desvio de 0,228s) eram da versão com dois vídeos. **Não verificado** na versão
  atual.
- Diagnóstico de 2026-12-15: com user agent do Instagram (iOS), o scrub avança em Chrome e
  WebKit no Windows. **Não testado em aparelho real.**

### Limitações e pendências

Resolvidas na Fase 2 (2026-12-15): carga adiada (`preload="none"` até interação ou ocioso),
poster do primeiro quadro por variante, guarda de `video.seeking`, fallback em `error`/`stalled`/
timeout. **Não testado em aparelho real** (iOS, Android, navegador interno do Instagram),
inclusive a reação do Safari à troca dinâmica de `preload`.

## 9. Fase 5 — polimento de motion (2026-12-17 a 2026-12-18)

Registro completo em [`V2-DIAGNOSTICO-FINAL.md`](./V2-DIAGNOSTICO-FINAL.md) §10, "Fase 5". Aqui
fica só o que muda o comportamento temporal descrito nas seções acima.

### Hero (§3.2)

- **Sem pin.** A moldura é `position: sticky` também no desktop (`data-scene="cinematic"`), como
  já era no celular (`cinematic-sticky`). O ScrollTrigger só calcula o progresso; a timeline
  continua única e conduz texto e vídeo.
- **Saída depois da soltura.** `heroTravel()` cobre só a narrativa. A saída (opacidade do palco
  e véu) ocupa `EXIT_TRAVEL` (65% da viewport) de rolagem **depois** da soltura do sticky: o
  trigger termina em `bottom+=EXIT_TRAVEL% bottom`. Na soltura, moldura e palco sobem com a
  rolagem nativa e "O que muda" vem logo abaixo, sem `margin-bottom` negativa e sem tween de `y`
  no palco; o atraso do scrub só afeta opacidade, então a CTA nunca fica coberta, nem em rolagem
  rápida. Maior faixa vazia na passagem: 29–36% da viewport (antes 90–94%).
- **Easing:** entradas das linhas em `EASE.enter`, saídas das linhas em `EASE.swap`, palco em
  `expo.in` só na segunda metade da saída.
- **Celular deitado** (`SHORT_LANDSCAPE`): `flow`, sem vídeo nem poster baixados.

### Serviços (§3.5)

- **Sem pin.** O frame é `sticky` (`top: 0`, `overflow: clip`) e a seção reserva
  `max(100svh, 32rem) + var(--stack-travel)`, com `STACK_TRAVEL` vindo de
  `round((cards − 1 + 0,6) × 88)` (581 com 7 cards), passado inline. Sem número duplicado no CSS.
- O card entrante faz `fromTo` de `y` a partir de uma distância medida
  (`frame.bottom − list.top + 24px`, reavaliada em cada `refresh`), em vez de `yPercent 108`.
- **Foco:** `focusin` com `:focus-visible` num card não assentado leva a rolagem ao ponto em que
  ele está assentado (`behavior: "instant"`, no próximo quadro, depois da rolagem nativa) e
  completa o tween do scrub. Vale no cinematic e no sticky.
- Ao voltar de um modo para outro, os cards perdem os `transform` inline do modo anterior.

### Portfólio (§3.6)

- O pin continua. **Foco no desktop:** `focusin` com `:focus-visible` zera o `scrollLeft` nativo
  da galeria e leva a rolagem da página à janela da timeline em que o painel focado está revelado.
  Um único `schedule()` serve à timeline e ao foco; nada por quadro.
- **Celular:** a revelação das capas é uma máscara por `transform` (`[data-project-mask]` sobe de
  `yPercent -100` a 0 enquanto `[data-project-inner]` desce de 100 a 0), não mais `clip-path`.
- **Pausa das capas:** ver §3.6, "Pausa das capas".

### Chamada final (§3.10)

O scrub não escreve mais `--cta-light` na seção. O gradiente é fixo e só a `opacity` das duas
`.rt-final-layer` anima (0,35 → 0,8; reduced fixo em 0,8). O véu `.rt-final-vignette` é estático
e fica entre a luz azul e a champanhe, na ordem de pintura de antes.

### Posição da rolagem — `ScrollKeeper`

`src/components/layout/scroll-keeper.tsx` (client, renderiza `null`, montado no `layout.tsx`).
Não anima nada e não ouve `scroll`.

- **Troca de modo** (largura cruzando 1024 px, ou o celular entrando e saindo de `SHORT_LANDSCAPE`,
  com ou sem reduced): guarda a seção sob a linha de leitura e a fração percorrida com a página
  parada (`scrollEnd` e fim de `refresh`); no `refresh` depois do resize, rola de forma
  instantânea para a mesma fração da mesma seção no modo novo. Resize só de altura é ignorado.
- **Carga com âncora:** reaplica o destino em cada `refresh` e uma vez depois de `load` +
  `document.fonts.ready`, até 1,5 s de calma.
- **Recarregar e voltar sem bfcache:** grava seção, fração e caminho no `sessionStorage` no
  `pagehide` e restaura pelo mesmo mecanismo. Em `reload` e `back_forward`, a posição salva vence
  o hash; o hash só decide em `navigate`.
- **Nunca briga com o visitante:** a reaplicação para no primeiro gesto (roda, toque, tecla,
  ponteiro, `click` em captura), em `hashchange` e `popstate`, quando o hash difere do hash da
  carga e quando a rolagem se afasta mais de 48 px do último valor que o próprio componente
  escreveu; teto de 12 s.

### Pendências de motion

- CLS ≈ 1 na carga direta com âncora no desktop (`/#projetos`): a pilha troca de modo e o
  portfólio ganha o espaçador do pin com a âncora na tela. Correção numa rodada própria: script de
  boot para pilha e portfólio, ou portfólio em sticky.
- TBT ~1 s com CPU 4x na hidratação: criar as timelines das cenas abaixo da dobra sob demanda.
- Outros `fromTo` com `scrollTrigger` criados na hidratação podem perder o estado inicial (ver a
  faixa de posicionamento, §3.4). Não medido.
- Nada de motion foi testado em aparelho real nesta fase.
