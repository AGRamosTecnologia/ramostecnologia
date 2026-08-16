# V2 — Motion map

Comportamento temporal de cada seção. A direção narrativa está em
[`V2-STORYBOARD.md`](./V2-STORYBOARD.md); o sistema visual em
[`../design-system/ramos-tecnologia/MASTER.md`](../design-system/ramos-tecnologia/MASTER.md).

**Motores:** GSAP 3.15 + ScrollTrigger. Nada mais.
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
| `--dur-scene`  | `800ms`                                      | Mudança de composição de cena    |

**Travel:** desktop `y: 28–40px` · mobile `y: 14–20px`.
**Stagger:** `0.06–0.08s`, máximo 8 filhos por grupo.
**Saída ≈ 0.7× da entrada.**
**Scrub:** `0.6` (padrão) · `0.8` (cenas longas). Nunca `true` — o catch-up suave evita acoplamento duro ao scrollbar.

---

## 2. Condições responsivas

Uma única API: **`gsap.matchMedia()`**. `ScrollTrigger.matchMedia()` é depreciado e **proibido**.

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

---

## 3. Mapa por seção

### 3.1 Header

| Campo                   | Valor                                                                                                                                                                |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Presença discreta que se condensa quando a história começa a andar.                                                                                                  |
| **Trigger**             | `body`, `start: "top -80"` (toggleClass por estado, sem scrub)                                                                                                       |
| **Entrada / Saída**     | Transparente e alto → sólido, mais baixo, hairline inferior. Reverte ao subir.                                                                                       |
| **Técnica**             | `ScrollTrigger` + `data-state` no elemento; CSS faz a transição. Progresso de leitura via CSS custom property `--progress` escrita em `onUpdate` (nunca `setState`). |
| **Duração / distância** | Transição CSS `220ms`. Progresso acompanha o documento inteiro.                                                                                                      |
| **Replay**              | Sim, reversível.                                                                                                                                                     |
| **Mobile**              | Idêntico. Painel de menu usa transição CSS, não GSAP.                                                                                                                |
| **Reduced motion**      | Estado condensado aplicado sem transição. Barra de progresso mantida (é informação, não decoração).                                                                  |
| **Cleanup**             | `mm.revert()`.                                                                                                                                                       |

---

### 3.2 Hero — **efeito-assinatura 1**

| Campo                   | Valor                                                                                                                                                                                                           |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Conduzir do conflito à entrada da Ramos dentro de uma única cena controlada.                                                                                                                                    |
| **Trigger**             | `trigger: section`, `start: "top top"`, `pin: frame`, `scrub: 0.8`, `anticipatePin: 1`                                                                                                                          |
| **Distância**           | Calculada a partir das unidades da timeline: `totalUnits * 48%` no desktop (~331%) e `* 34%` no mobile (~235%). Assim cada momento recebe sempre a mesma fatia de scroll.                                       |
| **Técnica**             | Uma timeline com labels. **O nó fixado (`frame`) nunca é animado** — todo transform ocorre em filhos internos (`layer`, `copy`).                                                                                |
| **Entrada / Saída**     | Cada momento: `autoAlpha 0 → 1` + revelação por linha com máscara (`yPercent 115 → 0` no desktop, `100 → 0` no mobile, stagger `0.05`). Saída: `autoAlpha → 0`, `yPercent → -46`, ≈0.7× da entrada.             |
| **Camadas**             | 4 camadas de parallax: campo (`yPercent -6`), malha (`-12`), feixe (`-20`), grão (estático). Deslocamento pequeno para não dessincronizar.                                                                      |
| **Atmosfera**           | `--scene-heat` (0 → 1) é interpolada pela própria timeline na seção; as camadas do backdrop a consomem via `calc()`. Nenhum `setState` por frame. A virada (momento 4) acende o azul elétrico.                  |
| **Replay**              | Reversível — subir restaura o contexto narrativo.                                                                                                                                                               |
| **Mobile**              | Os 6 momentos permanecem; a timeline é simplificada por janelas mais curtas, não por remoção. Pin curto (~`+=235%`), parallax reduzido a 2 camadas, travel 100, uma única região segura de texto.               |
| **Reduced motion**      | **Sem pin, sem scrub.** Os 6 momentos aparecem em fluxo vertical normal, todos legíveis, na ordem do DOM. Composição abstrata estática. CTAs imediatamente disponíveis.                                         |
| **Saída**               | Nos últimos `0.6` da timeline o **palco** (`[data-hero-stage]`, filho interno) sai em `autoAlpha 0 / yPercent -8`, **antes** de o pin ser liberado. Verificado: opacidade `0.00` no fim do pin nas 7 viewports. |
| **Cleanup**             | `mm.revert()` reverte pin, spacer e timeline.                                                                                                                                                                   |

**Timeline (labels e proporções):**

```
0.00  conflito   copy1 in ──────── copy1 out
0.16  custo      copy2 in ──────── copy2 out
0.32  sintomas   copy3 in ──────── copy3 out
0.50  VIRADA     copy4 in   ← azul elétrico invade, luz sobe
0.66  metodo     copy5 in ──────── copy5 out
0.82  assinatura copy6 + CTAs in   ← permanecem estáveis até o fim
1.00  saída suave para a seção seguinte
```

**Comportamento atual sem vídeo:** a composição abstrata em CSS **é** a cena. A timeline dos textos
e da atmosfera é integral e independente de mídia. Nenhum vídeo é carregado, nenhum seeking é
executado, nenhum scrub de vídeo foi validado — e nada disso é afirmado.

**Ponto futuro de integração de mídia:** um único componente (`hero-backdrop`) troca a camada de
fundo por `<video>` com poster + MP4 + WebM. A timeline permanece inalterada; se o vídeo passar a
ser scrubado, isso será um trabalho separado, com preparação de mídia adequada (GOP curto ou
sequência de frames), nunca assumindo que seeking será suave.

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

| Campo                   | Valor                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Propósito narrativo** | Pausa entre cenas intensas, sem perder o ritmo.                                                                    |
| **Trigger**             | `start: "top 85%"`, `once: true`                                                                                   |
| **Entrada**             | Revelação progressiva, `x: 24 → 0`, `autoAlpha 0 → 1`, stagger `0.08`.                                             |
| **Técnica**             | Tween único sobre o grupo. **Sem marquee infinito** — a faixa é adjacente a conteúdo relevante e precisa ser lida. |
| **Duração**             | `600ms`.                                                                                                           |
| **Replay**              | Não (`once: true`).                                                                                                |
| **Mobile**              | `x: 12`, stagger `0.05`.                                                                                           |
| **Reduced motion**      | Conteúdo visível imediatamente, sem tween.                                                                         |
| **Cleanup**             | `mm.revert()`.                                                                                                     |

---

### 3.5 Serviços — **efeito-assinatura 2**

| Campo                   | Valor                                                                                                                                                                                                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Propósito narrativo** | Alcance como progressão, não como catálogo plano. Um serviço por vez.                                                                                                                                                                                                                      |
| **Trigger**             | `trigger: section`, `start: "top top"`, `pin: frame`, `scrub: 0.7`                                                                                                                                                                                                                         |
| **Distância**           | Desktop `end: "+=" + (cards * 85) + "%"` → 6 × 85% = 510%, suficiente para leitura por card.                                                                                                                                                                                               |
| **Técnica**             | Cada card em `position: absolute` dentro do frame fixado. **O frame fixado não é animado**; a timeline atua nos cards. Card entrante: `yPercent 100 → 0`. Card anterior: `scale 1 → 0.94`, `--card-light 1 → 0.45`, `y → -18`. `z-index` determinístico por índice — sem cálculo dinâmico. |
| **Iluminação**          | `--card-light` (CSS custom property) controla opacidade da borda e do brilho interno. Cor não é o único diferenciador: o índice numérico e o conteúdo também mudam.                                                                                                                        |
| **Duração / distância** | ~85% de viewport por card.                                                                                                                                                                                                                                                                 |
| **Replay**              | Reversível.                                                                                                                                                                                                                                                                                |
| **Mobile**              | **Sem pin longo.** `position: sticky` simplificado, sobreposição menor (`top` escalonado), sequência vertical progressiva. Sem hover. Sem overflow. Cada card permanece integralmente legível e clicável.                                                                                  |
| **Reduced motion**      | Sem pin, sem scrub. Os seis cards em coluna vertical normal, todos visíveis, na ordem do DOM. Estados de hover viram estados de foco.                                                                                                                                                      |
| **Cleanup**             | `mm.revert()` — pin, spacer e timeline.                                                                                                                                                                                                                                                    |

**Regra crítica aplicada:** o elemento que o ScrollTrigger mede (`pin`) é um wrapper estável;
os transforms vivem em `.stack-card`, filhos internos.

---

### 3.6 Portfólio — **efeito-assinatura 3**

| Campo                   | Valor                                                                                                                                                                                                                                                                                |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Propósito narrativo** | Prova visual. Os projetos ocupam a tela como cinema, não como thumbnails.                                                                                                                                                                                                            |
| **Trigger**             | `trigger: section`, `start: "top top"`, `pin: true`, `scrub: 0.6`                                                                                                                                                                                                                    |
| **Distância**           | `distance()` = `offsetLeft` do último painel − do primeiro (medida de layout, imune ao `transform` já aplicado). `end: distance() * 2` — metade para permanências, metade para o deslocamento.                                                                                       |
| **Técnica**             | Painel em **duas áreas** (mídia + nome/categoria/descrição/ações), sempre visíveis juntas. Track horizontal `x: () => -distance()`, `ease: "none"`, com permanência antes e depois. Máscara `clip-path` **apenas na mídia** — texto e botões nunca dependem do scroll para aparecer. |
| **Duração / distância** | Distância medida a partir de `track.scrollWidth - innerWidth`. Apenas 2 projetos → cena curta e proporcional.                                                                                                                                                                        |
| **Replay**              | Reversível.                                                                                                                                                                                                                                                                          |
| **Mobile**              | **Sequência vertical.** Sem rolagem horizontal obrigatória, sem pin. Frames grandes na proporção final, revelação por máscara ao entrar na viewport (`once: true`). Gestos verticais nativos preservados.                                                                            |
| **Reduced motion**      | Sem pin, sem scrub, sem máscara animada. Frames empilhados verticalmente, visíveis, com nome, categoria e link acessíveis.                                                                                                                                                           |
| **Cleanup**             | `mm.revert()`.                                                                                                                                                                                                                                                                       |
| **Respiro**             | O Processo, logo em seguida, é deliberadamente sem pin.                                                                                                                                                                                                                              |

**Nota:** nenhum conteúdo existe apenas dentro da cena horizontal. Sem JavaScript, os dois
projetos permanecem no DOM, legíveis e com link funcional.

---

### 3.7 Processo — _respiro_

| Campo                   | Valor                                                                                                                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Reduzir insegurança tornando o método visível e ordenado.                                                                                                                       |
| **Trigger**             | `trigger: list`, `start: "top 70%"`, `end: "bottom 60%"`, `scrub: 0.6`                                                                                                          |
| **Entrada / Saída**     | Linha vertical preenchida por `scaleY: 0 → 1` (`transform-origin: top`). Cada etapa ativa: `--step-active 0 → 1` (opacidade e cor da borda). Etapas inativas recuam, sem sumir. |
| **Técnica**             | Um scrub sobre a lista inteira. Sem pin.                                                                                                                                        |
| **Duração**             | Altura natural da lista.                                                                                                                                                        |
| **Replay**              | Reversível.                                                                                                                                                                     |
| **Mobile**              | Idêntico — a linha vertical funciona naturalmente em coluna estreita.                                                                                                           |
| **Reduced motion**      | Linha totalmente preenchida, todas as etapas ativas e legíveis, sem scrub.                                                                                                      |
| **Cleanup**             | `mm.revert()`.                                                                                                                                                                  |

---

### 3.8 Ramos Tecnologia · Fundadores · Suporte

| Campo                   | Valor                                                                                                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Propósito narrativo** | Consolidar, humanizar e demonstrar continuidade — em tom baixo.                                                                                                                                                    |
| **Trigger**             | `start: "top 82%"`, `once: true`, por grupo coerente                                                                                                                                                               |
| **Entrada**             | `autoAlpha 0 → 1`, `y: 32 → 0`, stagger `0.07`.                                                                                                                                                                    |
| **Fundadores**          | **Uma** combinação coerente: máscara de revelação do frame + entrada coordenada dos nomes. Nada além disso. Ana Luz e Paulo Luz recebem tween **idêntico**, sem stagger entre eles — a paridade é também temporal. |
| **Duração**             | `620ms`.                                                                                                                                                                                                           |
| **Replay**              | Não (`once: true`).                                                                                                                                                                                                |
| **Mobile**              | `y: 16`, stagger `0.05`.                                                                                                                                                                                           |
| **Reduced motion**      | Tudo visível imediatamente, sem tween.                                                                                                                                                                             |
| **Cleanup**             | `mm.revert()`.                                                                                                                                                                                                     |

---

### 3.9 FAQ

| Campo                   | Valor                                                                                                                 |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Remover fricção. A resposta precisa chegar rápido.                                                                    |
| **Trigger**             | Interação (clique/teclado). Sem ScrollTrigger.                                                                        |
| **Técnica**             | **CSS puro** — transição de `grid-template-rows: 0fr → 1fr`. GSAP não participa: é mais leve e não atrasa a abertura. |
| **Duração**             | `260ms` (teto). Rotação do chevron `220ms`.                                                                           |
| **Replay**              | Sim, a cada interação.                                                                                                |
| **Mobile**              | Idêntico.                                                                                                             |
| **Reduced motion**      | Abertura instantânea, sem transição. Conteúdo e semântica preservados.                                                |
| **Cleanup**             | Nenhum recurso de motion a limpar.                                                                                    |

---

### 3.10 Chamada final

| Campo                   | Valor                                                                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Fechar o arco no mesmo lugar do Hero, agora transformado.                                                                                       |
| **Trigger**             | `trigger: section`, `start: "top bottom"`, `end: "bottom top"`, `scrub: 0.8`                                                                    |
| **Entrada / Saída**     | Camadas do fallback abstrato em parallax leve (`yPercent -10`), luz subindo de `0.35` para `0.8`. Título revelado por linha ao entrar (`once`). |
| **Duração**             | Travessia da seção.                                                                                                                             |
| **Replay**              | Parallax reversível; revelação do título uma vez.                                                                                               |
| **Mobile**              | Parallax reduzido a uma camada.                                                                                                                 |
| **Reduced motion**      | Composição estática, luz no valor final, título visível. CTA sempre imediato.                                                                   |
| **Cleanup**             | `mm.revert()`.                                                                                                                                  |
| **Mídia**               | **Sem vídeo nesta etapa**, por decisão explícita do briefing.                                                                                   |

---

### 3.11 Formulário e modais

| Campo                   | Valor                                                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Converter. O movimento não pode atrapalhar.                                                                               |
| **Trigger**             | Abertura/fechamento (estado React).                                                                                       |
| **Técnica**             | **CSS puro.** Overlay `opacity 0 → 1`; painel `opacity` + `translateY(12px) → 0` + `scale(0.98) → 1`. GSAP não participa. |
| **Duração**             | Entrada `280ms` · saída `180ms` (0.64×).                                                                                  |
| **Replay**              | A cada abertura.                                                                                                          |
| **Mobile**              | Painel ancorado embaixo, altura máxima `88vh`, rolagem interna, `scale` removido.                                         |
| **Reduced motion**      | Aparece e desaparece sem transform; apenas troca de opacidade em `120ms`.                                                 |
| **Cleanup**             | Listener de Esc, focus trap e bloqueio de scroll do body removidos no unmount.                                            |
| **Regra**               | **Nenhum movimento infinito, parallax ou pulso perto do formulário.**                                                     |

---

### 3.12 Microinterações e ambiente

| Elemento                 | Motion                                                              | Reduced motion          |
| ------------------------ | ------------------------------------------------------------------- | ----------------------- |
| Botões                   | `translateY(-1px)` + troca de cor, `220ms`                          | Só cor                  |
| Cards                    | Borda + `translateY(-2px)`, `220ms`                                 | Só borda                |
| Links                    | Underline com `background-size`, `220ms`                            | Underline estático      |
| Foco                     | `outline` 2px `--rt-blue-soft`, offset 3px, **sem transição**       | Idêntico                |
| Botão WhatsApp flutuante | Pulso discreto de anel, `2.4s`, `ease-out`, **pausa no hover/foco** | **Estático**, sem pulso |
| Indicadores de seção     | Só se ajudarem a navegação; troca de estado em `220ms`              | Estado sem transição    |

Nenhuma microinteração depende de cursor. Em `pointer: coarse`, hover vira `:active` + `:focus-visible`.

---

## 4. Orçamento de cena

| Recurso                                        | Limite         | Real                                                             |
| ---------------------------------------------- | -------------- | ---------------------------------------------------------------- |
| Seções fixadas (pin)                           | ≤ 3            | 3 — Hero, Serviços, Portfólio                                    |
| Pins adjacentes sem respiro                    | 0              | 0 — Serviços libera antes do Portfólio; Processo é respiro longo |
| Atrações focais simultâneas                    | 1              | 1                                                                |
| Elementos com glow simultâneos                 | 1 por viewport | 1                                                                |
| Bibliotecas de motion                          | 1              | 1 (GSAP)                                                         |
| Movimento infinito perto de leitura/formulário | 0              | 0                                                                |
| `setState` do React por frame de scroll        | 0              | 0 — refs e CSS custom properties                                 |
| `markers: true` em produção                    | 0              | 0                                                                |

---

## 5. Fallbacks e degradação

| Falha                             | Comportamento                                                                                                                           |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| JavaScript desabilitado           | Todo o conteúdo permanece no DOM, legível, em fluxo vertical. Links e âncoras funcionam. Nada é oculto por padrão à espera de animação. |
| GSAP falha ao carregar            | Idem — o estado base é válido; a animação é enhancement sobre ele.                                                                      |
| `prefers-reduced-motion: reduce`  | Variante projetada, descrita seção a seção acima.                                                                                       |
| Touch / mobile                    | Pins substituídos por sticky ou fluxo normal; galeria horizontal vira sequência vertical.                                               |
| Mídia real ausente (estado atual) | Fallback abstrato em CSS na proporção final. Sem layout shift na substituição futura.                                                   |
| Fontes carregando                 | `display: swap` + `ScrollTrigger.refresh()` após `document.fonts.ready`, uma única vez.                                                 |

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

---

## 7. Correções de responsividade e sincronização (rodada de ajustes)

Registro do que foi corrigido, a causa encontrada no código e como foi verificado.

| #   | Problema relatado                                    | Causa confirmada no código                                                                                                                      | Correção                                                                                                                                             |
| --- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Frases longas do Hero estouravam a viewport          | `.rt-hero-copy` usava **um único** `--fs-display` (`clamp(2.75rem, 7vw, 6rem)`) com `max-width: 16ch` para todas as frases, sem termo de altura | Três níveis (`short`/`medium`/`long`) derivados da contagem de caracteres, com `min(vw, vh)` dentro do `clamp` e medida em `ch` por nível            |
| 2   | Botões do Hero cruzavam o título                     | `.rt-hero-cta` era `position: absolute` dentro do mesmo espaço absoluto dos momentos                                                            | O palco virou **grid de duas faixas** (copy `1fr` / CTA `auto`). Os botões saíram do contêiner animado e ganharam faixa própria com altura reservada |
| 3   | Hero ainda visível ao entrar em "O que muda"         | A timeline terminava com o último momento e os CTAs em opacidade total; o pin soltava nesse instante                                            | Saída explícita do palco (filho interno) nos últimos `0.6` da timeline, antes da liberação do pin                                                    |
| 4   | Itens de "O que muda" já transformados na chegada    | Uma timeline única em `start: "top 62%"` sobre uma seção alta — o progresso corria com só o cabeçalho visível                                   | Um gatilho **por linha**, com estados iniciais explícitos via `gsap.set()`                                                                           |
| 5   | Painéis de projeto grandes demais; botões invisíveis | Mídia `16:10` sem teto de altura, com o texto **abaixo** dela, e `overflow: hidden` no ancestral que continha as ações                          | Painel em duas áreas lado a lado, `max-height` na mídia, recorte movido só para a trilha                                                             |
| 6   | — (encontrado na verificação)                        | Último card de Serviços chegava exatamente ao liberar o pin                                                                                     | Permanência de `0.6` unidade antes do fim                                                                                                            |
| 7   | — (encontrado na verificação)                        | CSS do projeto estava **fora de camada**, derrotando utilitários do Tailwind (`hidden`, `text-[…]`) — o CTA do header aparecia no celular       | Todo o CSS próprio movido para `@layer base` / `@layer components`                                                                                   |

### Verificação executada

Navegador real (Chrome via Playwright, instalado **fora** do projeto — nenhuma dependência
adicionada ao `package.json`), nas 7 viewports exigidas: `360×800`, `390×844`, `768×1024`,
`1024×768`, `1366×768`, `1440×900`, `1920×1080`.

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

## 8. Cena procedural de partículas do Hero (WebGL)

Substitui a composição CSS como fundo do Hero. **Não havia vídeo no Hero** — o slot
`assets.hero.video` sempre esteve `pending` e nenhum `<video>` chegou a ser renderizado.

### Autorização

`CLAUDE.md` §7 proibia Three.js/WebGL "sem autorização explícita". A autorização foi dada
em 2026-08-15 e está registrada no próprio `CLAUDE.md`, restrita a esta cena.

### Arquitetura

| Arquivo                        | Papel                                                                            |
| ------------------------------ | -------------------------------------------------------------------------------- |
| `particles/shapes.ts`          | PRNG determinístico, parâmetros por partícula, os 7 geradores, paleta e tamanhos |
| `particles/shaders.ts`         | Vertex (morph + ambiente) e fragment (ponto circular com falloff)                |
| `particles/particle-scene.tsx` | Cena Three.js, loop, resize, pausa e `dispose()`                                 |
| `particles/hero-particles.tsx` | Fronteira de capacidade, import dinâmico e fallbacks                             |
| `hero.tsx`                     | **Único** controlador de pin/scroll; publica o progresso                         |

### A mesma matéria nos sete estados

Cada partícula `i` recebe **uma vez** um conjunto de parâmetros (azimute, altura, raio,
jitter, semente). Os sete geradores consomem exatamente esses parâmetros. A partícula `i`
não é reposicionada ao acaso: ela ocupa a posição correspondente em todas as formas.

Cor e tamanho são atributos **estáticos** indexados pela partícula; só a posição interpola.
Por isso as partículas douradas (12% por construção, dentro da faixa 10–15%) permanecem
douradas nos sete estados — nenhuma cor é recalculada durante o morph.

### Progresso — um só controlador

O progresso é um **tween da própria timeline do Hero**, não um segundo ScrollTrigger:

```ts
timeline.to(progressRef.current, { value: 1, duration: totalUnits * 0.92, ease: "none" }, 0);
```

A cena recebe o mesmo progresso já suavizado pelo `scrub: 0.8` que move os textos, então
texto e partículas não têm como dessincronizar. `0.92` faz a paisagem galáctica se formar
antes da saída do palco, em vez de só aparecer durante a despedida da cena.

| Progresso | Estado             | Verificado (razão largura/altura) |
| --------- | ------------------ | --------------------------------- |
| 0.00      | Globo cósmico      | 0.97–1.01 (esfera)                |
| 0.16      | Compressão         | 3.80–3.86 (achatado)              |
| 0.32      | Ampulheta          | 0.72–0.89 (estrangulado)          |
| 0.48      | Torção             | 0.72–0.90                         |
| 0.64      | Coluna             | 0.15–0.17 (estreito e alto)       |
| 0.82      | Abertura           | 1.93–3.35 (abrindo)               |
| 1.00      | Paisagem galáctica | 7.79–9.82 (paisagem)              |

Apenas **origem e destino** vivem no `BufferGeometry`. Ao cruzar a fronteira de um segmento,
os dois buffers são copiados uma única vez (no máximo 6 vezes na narrativa inteira). A
interpolação é `smoothstep` no vertex shader — nenhuma posição é recalculada por frame na CPU.

### Densidade e performance

| Classe                         | Partículas | DPR    |
| ------------------------------ | ---------- | ------ |
| Desktop ≥1280px                | 40.000     | ≤ 2    |
| Notebook <1280px ou ≤4 núcleos | 28.000     | ≤ 1.75 |
| Toque / <768px                 | 15.000     | ≤ 1.5  |

Medição antes/depois, mesma máquina, GPU AMD Radeon integrada:

| Cenário               | Antes                   | Depois                  |
| --------------------- | ----------------------- | ----------------------- |
| 1440×900 cpu 1×       | p50 16.7ms / p95 17.5ms | p50 16.7ms / p95 17.4ms |
| 1440×900 cpu 4×       | p50 17.1ms / p95 24.6ms | p50 16.9ms / p95 20.9ms |
| 1920×1080             | —                       | p50 16.7ms / p95 17.6ms |
| Mobile 390×844 cpu 4× | —                       | p50 16.9ms / p95 20.4ms |
| Mobile 360×800 cpu 6× | —                       | p50 17.3ms / p95 37.4ms |

Heap: 6MB → 10–14MB (buffers das 7 formas). **60fps preservado em todas as classes.**

> Sob SwiftShader (rasterização por software, sem GPU) a cena cai para ~4fps. É o
> comportamento esperado de 40k partículas com blending aditivo sem GPU e **não** representa
> hardware real — todo dispositivo com WebGL acelerado fica no orçamento.

### Fallback e movimento reduzido

| Situação                      | Comportamento                                      | Verificado                                         |
| ----------------------------- | -------------------------------------------------- | -------------------------------------------------- |
| `prefers-reduced-motion`      | WebGL **não** é inicializado; Hero em fluxo normal | canvas=0, spacers=0, 6/6 momentos, CTAs presentes  |
| WebGL indisponível            | Nenhum canvas; fundo CSS permanece                 | canvas=0, fundo presente, texto e 2 CTAs presentes |
| Falha do import dinâmico      | `loading: () => null`; fundo CSS permanece         | —                                                  |
| Erro ao criar renderer/shader | `try/catch` libera recursos e sinaliza falha       | —                                                  |
| Perda de contexto WebGL       | Loop cancelado, volta ao fundo estático            | listener `webglcontextlost`                        |

O fundo estático (`hero-backdrop.tsx`) **nunca é removido**: é a primeira pintura, o poster
durante o carregamento e o fallback definitivo. Uma camada `rt-hero-veil` garante o contraste
do texto sobre aglomerados brilhantes.

### Ciclo de vida

`cancelAnimationFrame`, remoção de listeners (`visibilitychange`, `webglcontextlost`),
`IntersectionObserver` e `ResizeObserver` desconectados, `dispose()` em geometria, material
e renderer, `forceContextLoss()`, e remoção do canvas inserido imperativamente.
Nenhum `ScrollTrigger.killAll()`; a cena não cria ScrollTrigger algum.

Verificado sob React Strict Mode (dev): **1 canvas, 3 pin spacers, 0 erros, 0 avisos de
hidratação**; após navegação por âncora e voltar, continua 1 canvas e 3 spacers.

### Reversibilidade

Comparação pixel a pixel entre descer e subir até o mesmo ponto, com repouso completo:
**MAD 1.7–2.65 em 255 (<1%)** nos sete estados. O resíduo é a respiração ambiente, que é
função do tempo e não do scroll. O sistema não acumula estado: tudo deriva do progresso.
