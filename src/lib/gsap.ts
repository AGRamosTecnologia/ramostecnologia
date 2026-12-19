/**
 * Registro unico do GSAP e das media queries compartilhadas.
 *
 * GSAP + ScrollTrigger sao os UNICOS motores de motion do projeto.
 * Nao adicione Lenis, Framer Motion, Motion, Three.js ou qualquer segunda
 * biblioteca de animacao / smooth-scroll.
 */

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * No celular, mostrar e esconder a barra de endereco muda a altura da viewport
 * e disparava um refresh completo do ScrollTrigger no meio da rolagem — era
 * uma das causas dos saltos de quadro durante gestos rapidos. Com isto, o
 * refresh so acontece quando a LARGURA muda de verdade (giro de tela ou
 * redimensionamento real), nao a cada oscilacao de altura.
 */
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * Condicoes para `gsap.matchMedia()`.
 *
 * A API depreciada equivalente do ScrollTrigger e proibida no projeto — use
 * sempre `gsap.matchMedia()`, nunca o metodo homonimo do plugin.
 * Toda cena declara explicitamente os tres ramos: desktop, mobile e
 * movimento reduzido — reduced motion e um estado projetado, nunca um
 * "desligar animacao".
 */
export const MEDIA = {
  desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
  reduceMotion: "(prefers-reduced-motion: reduce)",
} as const;

/**
 * Curvas do projeto (MASTER §6). Use sempre estas chaves, nunca a string solta.
 *
 * - `enter`: ENTRADAS (algo chega e assenta). Equivale a `--ease`,
 *   `cubic-bezier(0.16, 1, 0.3, 1)`.
 * - `swap`: TROCAS BIDIRECIONAIS e SAIDAS dentro de scrub (o mesmo trecho de
 *   rolagem e percorrido nos dois sentidos). Equivalente exato de
 *   `--ease-inout`, `cubic-bezier(0.65, 0, 0.35, 1)`. Nao use a familia expo
 *   aqui: numa janela curta de scrub o nucleo ingreme do expo comprime a
 *   troca em poucos pixels e a opacidade "estala" (revisao da Fase 5, I-3).
 * - `sceneExit`: EXCECAO registrada a `swap`, so para a saida de uma CENA
 *   inteira que sai pela rolagem nativa numa janela longa (>= ~0,5 viewport):
 *   hoje, apenas a opacidade do palco do Hero. O conteudo segue legivel
 *   enquanto sobe e apaga no fim; com `swap` o palco sumiria com a moldura
 *   ainda no meio da tela e abriria uma faixa vazia (~42% da viewport) acima
 *   de "O que muda". Medido na re-revisao da Fase 5: 0,9 -> 0,1 em 68-132 px,
 *   sem estalo. Nao use em trocas nem em janelas curtas.
 *
 * A regra "power* -> expo" da Fase 5 vale so para entradas (e para a
 * excecao `sceneExit` acima).
 */
/**
 * Celular deitado (844x390, 740x360): fora do desktop, em paisagem e com
 * menos de 600 px de altura. Ali o palco fixo do Hero nao cabe (a faixa de
 * CTA ficava abaixo da dobra durante toda a narrativa) e o Hero usa o `flow`,
 * como a pilha de servicos ja faz nessa altura. Lido pelo script de boot do
 * Hero, pelo `gsap.matchMedia()` dele e pelo ScrollKeeper (troca de modo no
 * giro). So `max-width`, `max-height` e `orientation`: casa igual em todo
 * navegador, sem a sintaxe nova de `not (...)`.
 */
export const SHORT_LANDSCAPE =
  "(max-width: 1023px) and (max-height: 599px) and (orientation: landscape)";

/**
 * A mesma condicao da cena `cinematic-sticky` do Hero (`MEDIA.mobile` fora do
 * celular deitado), em lista de media queries, para o `media` do preload do
 * poster: celular em retrato OU com altura >= 600 px.
 */
export const HERO_STICKY_MEDIA =
  "(max-width: 1023px) and (orientation: portrait) and (prefers-reduced-motion: no-preference), " +
  "(max-width: 1023px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)";

export const EASE = {
  enter: "expo.out",
  swap: "power2.inOut",
  sceneExit: "expo.in",
} as const;

export type MediaConditions = {
  desktop: boolean;
  mobile: boolean;
  reduceMotion: boolean;
};

/**
 * Recalcula as medidas do ScrollTrigger uma unica vez, apos as fontes
 * assentarem. Sem isso, cenas fixadas medem alturas de texto que ainda vao
 * mudar. Nao chame em loop nem a cada render.
 */
export function refreshAfterFonts(): () => void {
  let cancelled = false;

  if (typeof document !== "undefined" && "fonts" in document) {
    void document.fonts.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });
  }

  return () => {
    cancelled = true;
  };
}

export { gsap, ScrollTrigger };
