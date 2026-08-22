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
