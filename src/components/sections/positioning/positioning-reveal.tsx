"use client";

/**
 * Revelacao da faixa de posicionamento — a unica parte client da secao.
 *
 * Rotulo e itens chegam JUNTOS, na mesma coreografia (MOTION-MAP §3.4): um
 * unico tween sobre `[data-positioning-reveal]` (o rotulo primeiro, depois os
 * cinco pontos), com o gatilho no bloco inteiro. Antes so a lista animava, a
 * partir de `top 85%` dela: o rotulo ja estava parado na tela quando os itens
 * comecavam a entrar. O `set` e o `to` leem e escrevem todos os alvos de uma
 * vez, sem intercalar leitura e escrita por alvo.
 *
 * Sem JavaScript, ou antes da hidratacao, tudo ja esta visivel: o estado
 * inicial oculto so e aplicado pelo GSAP. Se a hidratacao chega com a faixa
 * ja na tela ou acima dela (celular lento com o visitante ja rolando, carga
 * com ancora ou posicao restaurada), nada e escondido: esconder o que o
 * visitante ja esta lendo para revela-lo de novo seria um "pisca". A
 * revelacao so vale para a faixa que ainda esta abaixo do ponto de gatilho.
 *
 * So `transform` e `opacity` — nunca `autoAlpha`: `visibility: hidden` tiraria o titulo e os itens da
 * arvore de acessibilidade ate a rolagem chegar (achado I-3 da Fase 2).
 *
 * Movimento reduzido: nenhum tween — tudo visivel de imediato.
 * Sem pin, sem scrub, sem replay.
 */

import { useLayoutEffect, useRef, type ReactNode } from "react";

import { EASE, gsap, MEDIA, type MediaConditions } from "@/lib/gsap";

export function PositioningReveal({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const block = root.current;
    if (!block) return;

    const mm = gsap.matchMedia(block);

    mm.add(MEDIA, (context) => {
      const { desktop, reduceMotion } = context.conditions as MediaConditions;
      if (reduceMotion) return;

      const targets = gsap.utils.toArray<HTMLElement>("[data-positioning-reveal]", block);
      if (targets.length === 0) return;

      // Mesmo ponto do `start` abaixo ("top 85%"): ja alcancado = ja visivel.
      if (block.getBoundingClientRect().top < window.innerHeight * 0.85) return;

      // Estado oculto num `set` proprio, e nao no `from` de um `fromTo`. O
      // ScrollTrigger criado depois do `load` faz um `refresh` dentro do
      // proprio construtor do tween e, nele, reverte a animacao para medir: o
      // estado inicial do `fromTo` (ja pintado pelo render imediato) era
      // apagado e nunca voltava, e a faixa chegava visivel, sem revelacao
      // (achado R3-M6). O `set` e do contexto do `matchMedia` (sai no
      // `revert` dele), nao da animacao do gatilho; o `to` nao renderiza nada
      // ate o gatilho disparar, e entao parte do estado oculto.
      gsap.set(targets, { x: desktop ? 24 : 12, opacity: 0 });
      gsap.to(targets, {
        x: 0,
        opacity: 1,
        duration: 0.6,
        stagger: desktop ? 0.08 : 0.05,
        ease: EASE.enter,
        scrollTrigger: { trigger: block, start: "top 85%", once: true },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="rt-container rt-positioning-inner">
      {children}
    </div>
  );
}
