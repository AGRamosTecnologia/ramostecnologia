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

| Campo                   | Valor                                                                                                                                                                                               |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Conduzir do conflito à entrada da Ramos dentro de uma única cena controlada.                                                                                                                        |
| **Trigger**             | `trigger: section`, `start: "top top"`, `pin: frame`, `scrub: 0.8`, `anticipatePin: 1`                                                                                                              |
| **Distância**           | Desktop `end: "+=300%"` (dentro da faixa alvo 250–350vh). Mobile `end: "+=190%"`.                                                                                                                   |
| **Técnica**             | Uma timeline com labels. **O nó fixado (`frame`) nunca é animado** — todo transform ocorre em filhos internos (`layer`, `copy`).                                                                    |
| **Entrada / Saída**     | Cada momento: `autoAlpha 0 → 1` + revelação por linha com máscara (`yPercent 115 → 0` no desktop, `100 → 0` no mobile, stagger `0.05`). Saída: `autoAlpha → 0`, `yPercent → -46`, ≈0.7× da entrada. |
| **Camadas**             | 4 camadas de parallax: campo (`yPercent -6`), malha (`-12`), feixe (`-20`), grão (estático). Deslocamento pequeno para não dessincronizar.                                                          |
| **Atmosfera**           | `--scene-heat` (0 → 1) é interpolada pela própria timeline na seção; as camadas do backdrop a consomem via `calc()`. Nenhum `setState` por frame. A virada (momento 4) acende o azul elétrico.      |
| **Replay**              | Reversível — subir restaura o contexto narrativo.                                                                                                                                                   |
| **Mobile**              | Os 6 momentos permanecem; a timeline é simplificada por janelas mais curtas, não por remoção. Pin curto `+=190%`, parallax reduzido a 2 camadas, travel 100, uma única região segura de texto.      |
| **Reduced motion**      | **Sem pin, sem scrub.** Os 6 momentos aparecem em fluxo vertical normal, todos legíveis, na ordem do DOM. Composição abstrata estática. CTAs imediatamente disponíveis.                             |
| **Cleanup**             | `mm.revert()` reverte pin, spacer e timeline.                                                                                                                                                       |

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

| Campo                   | Valor                                                                                                                                                             |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Mostrar a conversão de cada dificuldade — a transformação é o produto.                                                                                            |
| **Trigger**             | `trigger: section`, `start: "top 65%"`, `end: "bottom 75%"`, `scrub: 0.6`                                                                                         |
| **Entrada / Saída**     | Cada linha troca "antes" → "depois" em janelas escalonadas do progresso. Dessaturado/frio → azul elétrico/luz.                                                    |
| **Técnica**             | Uma timeline com scrub; 7 pares de estados. Crossfade + `x` curto (12px) + troca de cor de hairline. Contraste do texto se mantém ≥4.5:1 **durante** o crossfade. |
| **Duração / distância** | Altura natural da seção (sem pin).                                                                                                                                |
| **Replay**              | Reversível.                                                                                                                                                       |
| **Mobile**              | Mesma lógica, `x` reduzido a 6px, janelas ligeiramente mais largas para dar tempo de leitura.                                                                     |
| **Reduced motion**      | Sem scrub. "Antes" e "depois" aparecem lado a lado, estáticos, com rótulos textuais explícitos — a informação nunca depende do movimento nem da cor.              |
| **Cleanup**             | `mm.revert()`.                                                                                                                                                    |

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

| Campo                   | Valor                                                                                                                                                                                                                                                                        |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Propósito narrativo** | Prova visual. Os projetos ocupam a tela como cinema, não como thumbnails.                                                                                                                                                                                                    |
| **Trigger**             | `trigger: section`, `start: "top top"`, `pin: true`, `scrub: 0.6`                                                                                                                                                                                                            |
| **Distância**           | `end: () => "+=" + trackDistance()`, com `invalidateOnRefresh: true`.                                                                                                                                                                                                        |
| **Técnica**             | Track horizontal: `x: () => -distance()`, `ease: "none"`. O painel de texto troca sincronizado por labels. Máscara de revelação por frame: `clip-path: inset(0 100% 0 0 round 20px)` → `inset(0 0% 0 0 round 20px)`. Parallax interno de 2 camadas por frame (`-8` / `-14`). |
| **Duração / distância** | Distância medida a partir de `track.scrollWidth - innerWidth`. Apenas 2 projetos → cena curta e proporcional.                                                                                                                                                                |
| **Replay**              | Reversível.                                                                                                                                                                                                                                                                  |
| **Mobile**              | **Sequência vertical.** Sem rolagem horizontal obrigatória, sem pin. Frames grandes na proporção final, revelação por máscara ao entrar na viewport (`once: true`). Gestos verticais nativos preservados.                                                                    |
| **Reduced motion**      | Sem pin, sem scrub, sem máscara animada. Frames empilhados verticalmente, visíveis, com nome, categoria e link acessíveis.                                                                                                                                                   |
| **Cleanup**             | `mm.revert()`.                                                                                                                                                                                                                                                               |
| **Respiro**             | O Processo, logo em seguida, é deliberadamente sem pin.                                                                                                                                                                                                                      |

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
