"use client";

/**
 * Lista da faixa de posicionamento — a unica parte client da secao.
 *
 * Revelacao progressiva, uma vez, ao entrar (MOTION-MAP §3.4): `x` curto e
 * opacidade, com stagger. UM tween sobre o grupo (o `fromTo` le e escreve
 * todos os itens de uma vez, sem intercalar leitura e escrita por item).
 *
 * Sem JavaScript, ou antes da hidratacao, os itens ja estao visiveis: o
 * estado inicial oculto so e aplicado pelo GSAP. A faixa fica varias telas
 * abaixo da primeira dobra, entao a troca nao e vista. So `transform` e
 * `opacity`: nenhum salto de layout.
 *
 * Movimento reduzido: nenhum tween — os itens ficam visiveis de imediato.
 * Sem pin, sem scrub, sem replay.
 */

import { useLayoutEffect, useRef, type ReactNode } from "react";

import { gsap, MEDIA, type MediaConditions } from "@/lib/gsap";

export function PositioningList({ children }: { children: ReactNode }) {
  const root = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    const list = root.current;
    if (!list) return;

    const mm = gsap.matchMedia(list);

    mm.add(MEDIA, (context) => {
      const { desktop, reduceMotion } = context.conditions as MediaConditions;
      if (reduceMotion) return;

      const items = gsap.utils.toArray<HTMLElement>("[data-positioning-item]", list);
      if (items.length === 0) return;

      gsap.fromTo(
        items,
        // `opacity`, nao `autoAlpha`: `visibility: hidden` tiraria os itens da
        // arvore de acessibilidade ate a rolagem chegar (achado I-3 da Fase 2).
        { x: desktop ? 24 : 12, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.6,
          stagger: desktop ? 0.08 : 0.05,
          ease: "power2.out",
          scrollTrigger: { trigger: list, start: "top 85%", once: true },
        },
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <ul ref={root} className="rt-positioning-list">
      {children}
    </ul>
  );
}
