"use client";

/**
 * Chamada final.
 *
 * Retoma a atmosfera do Hero pelo fallback abstrato — mais quieta e mais
 * clara: o mesmo lugar, depois da transformacao. SEM video nesta etapa,
 * por decisao explicita do briefing.
 *
 * E o UNICO momento deliberadamente centralizado da pagina, para que a
 * simetria signifique alguma coisa quando finalmente aparece.
 *
 * Fundo SO em CSS: as duas camadas `.rt-final-layer-a/b` (luz azul e
 * champanhe, cuja intensidade e a opacidade de cada camada), o escurecimento
 * da base e o grao. A luz e escrita so nas camadas, nunca numa propriedade
 * herdada da `section` (recalcularia o estilo de todos os descendentes). Sem WebGL, sem canvas e
 * sem RAF infinito ao lado do CTA (CLAUDE.md §7 e §11, decisao D3).
 *
 * Mapa de motion em `docs/V2-MOTION-MAP.md` §3.10.
 */

import { useLayoutEffect, useRef } from "react";

import { useContact } from "@/components/providers/contact-provider";
import { ArrowRight } from "@/components/ui/icons";
import { finalCta } from "@/content/narrative";
import { EASE, gsap, MEDIA, type MediaConditions } from "@/lib/gsap";

export function FinalCta() {
  const root = useRef<HTMLElement>(null);
  const { openForm } = useContact();

  useLayoutEffect(() => {
    const section = root.current;
    if (!section) return;

    const mm = gsap.matchMedia(section);

    mm.add(MEDIA, (context) => {
      const { desktop, reduceMotion } = context.conditions as MediaConditions;

      const lines = gsap.utils.toArray<HTMLElement>("[data-cta-line]", section);
      const layers = gsap.utils.toArray<HTMLElement>("[data-cta-layer]", section);

      // Reduced motion: composicao estatica, luz no valor final, titulo visivel.
      if (reduceMotion) {
        gsap.set(layers, { opacity: 0.8 });
        return;
      }

      gsap.set(layers, { opacity: 0.35 });

      gsap.fromTo(
        lines,
        { yPercent: 108 },
        {
          yPercent: 0,
          duration: 0.72,
          stagger: 0.07,
          ease: EASE.enter,
          scrollTrigger: { trigger: section, start: "top 78%", once: true },
        },
      );

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      timeline.to(layers, { opacity: 0.8, ease: "none", duration: 1 }, 0);

      // Parallax: desktop usa as duas camadas; mobile so a primeira.
      (desktop ? layers : layers.slice(0, 1)).forEach((layer, index) => {
        timeline.to(
          layer,
          { yPercent: desktop ? -10 - index * 6 : -5, ease: "none", duration: 1 },
          0,
        );
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="contato" className="rt-final" aria-labelledby="final-cta-title">
      <div className="absolute inset-0 overflow-hidden" aria-hidden>
        {/* Ordem de pintura do desenho original: luz azul, escurecimento da
            base, luz champanhe por cima dele. */}
        <div data-cta-layer data-parallax="" className="rt-final-layer rt-final-layer-a" />
        <div className="rt-final-vignette" />
        <div data-cta-layer data-parallax="" className="rt-final-layer rt-final-layer-b" />
        <span className="rt-grain" />
      </div>

      <div className="rt-container relative z-2 flex flex-col items-center text-center">
        <h2
          id="final-cta-title"
          className="max-w-[24ch] font-[family-name:var(--font-display)] text-[length:var(--fs-h1)] leading-[1.06] tracking-[-0.025em]"
        >
          {finalCta.lines.map((line) => (
            <span key={line} className="block overflow-hidden">
              <span data-cta-line className="block">
                {/* O espaco final evita que leitores de tela e o textContent
                    colem a ultima palavra de uma linha na primeira da outra. */}
                {line}{" "}
              </span>
            </span>
          ))}
        </h2>

        <p className="rt-lead mt-7 text-center">{finalCta.support}</p>

        {/* `data-float-avoid`: enquanto este CTA estiver na tela, o botao
            flutuante do WhatsApp sai de cena (ele cobria a ponta do CTA no
            celular). Ver `whatsapp-float.tsx`. */}
        <button
          type="button"
          data-float-avoid=""
          onClick={(event) => openForm(undefined, { returnFocus: event.currentTarget })}
          className="rt-btn rt-btn-primary mt-10"
        >
          {finalCta.action}
          <ArrowRight size={18} />
        </button>
      </div>
    </section>
  );
}
