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
 * Mapa de motion em `docs/V2-MOTION-MAP.md` §3.10.
 */

import dynamic from "next/dynamic";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

import { useContact } from "@/components/providers/contact-provider";
import { ArrowRight } from "@/components/ui/icons";
import { finalCta } from "@/content/narrative";
import { gsap, MEDIA, type MediaConditions } from "@/lib/gsap";

/**
 * SoftAurora carrega sob demanda e apenas no cliente: o `ogl` fica fora do
 * bundle inicial, e esta secao vive bem abaixo da dobra.
 */
const SoftAurora = dynamic(() => import("./soft-aurora"), {
  ssr: false,
  loading: () => null,
});

/**
 * Hexadecimal literal, sempre. `hexToVec3()` faz `parseInt` de fatias da
 * string: passar `var(--color-blue)`, `hsl(...)` ou `oklch(...)` produziria
 * `NaN` nos uniforms e um shader preto. Estes dois valores sao os definidos
 * para a aurora — azul predominante, dourado secundario.
 */
const AURORA_BLUE = "#2563EB";
const AURORA_GOLD = "#D6A84B";

export function FinalCta() {
  const root = useRef<HTMLElement>(null);
  const { openForm } = useContact();

  /* Se o WebGL nao inicializar, a aurora sai de cena e o fundo em CSS ja
     existente permanece — sem tela preta e sem mensagem de erro. */
  const [auroraFailed, setAuroraFailed] = useState(false);
  const handleAuroraFailure = useCallback(() => setAuroraFailed(true), []);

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
        gsap.set(section, { "--cta-light": 0.8 });
        return;
      }

      gsap.set(section, { "--cta-light": 0.35 });

      gsap.fromTo(
        lines,
        { yPercent: 108 },
        {
          yPercent: 0,
          duration: 0.72,
          stagger: 0.07,
          ease: "power3.out",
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

      timeline.to(section, { "--cta-light": 0.8, ease: "none", duration: 1 }, 0);

      // Desktop usa as duas camadas; mobile so a primeira.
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
    <section
      ref={root}
      id="contato"
      className="rt-final"
      aria-labelledby="final-cta-title"
      style={{ "--cta-light": 0.35 } as React.CSSProperties}
    >
      <div className="absolute inset-0 overflow-hidden" aria-hidden>
        <div data-cta-layer data-parallax="" className="rt-final-layer rt-final-layer-a" />
        <div data-cta-layer data-parallax="" className="rt-final-layer rt-final-layer-b" />
        <span className="rt-grain" />
      </div>

      {/* Aurora decorativa. Nao toca conteudo, texto, CTA nem as animacoes
          existentes — e uma camada de fundo a mais. */}
      {auroraFailed ? null : (
        <div className="rt-final-aurora" aria-hidden>
          <SoftAurora
            speed={0.28}
            scale={1.55}
            brightness={0.82}
            color1={AURORA_BLUE}
            color2={AURORA_GOLD}
            noiseFrequency={1.8}
            noiseAmplitude={0.75}
            bandHeight={0.42}
            bandSpread={0.88}
            octaveDecay={0.22}
            layerOffset={0.35}
            colorSpeed={0.22}
            enableMouseInteraction={false}
            mouseInfluence={0.06}
            onFailure={handleAuroraFailure}
          />
        </div>
      )}

      {/* Veu de contraste entre a aurora e o texto. */}
      {auroraFailed ? null : <span className="rt-final-veil" aria-hidden />}

      <div className="rt-container relative z-2 flex flex-col items-center text-center">
        <h2
          id="final-cta-title"
          className="max-w-[24ch] font-[family-name:var(--font-display)] text-[length:var(--fs-h1)] leading-[1.06] tracking-[-0.025em]"
        >
          {finalCta.lines.map((line) => (
            <span key={line} className="block overflow-hidden">
              <span data-cta-line className="block">
                {line}
              </span>
            </span>
          ))}
        </h2>

        <p className="rt-lead mt-7 text-center">{finalCta.support}</p>

        <button
          type="button"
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
