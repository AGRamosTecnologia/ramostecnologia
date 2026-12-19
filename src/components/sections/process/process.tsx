"use client";

/**
 * Processo de desenvolvimento — secao de RESPIRO logo apos dois pins.
 *
 * Uma linha vertical percorrida pela rolagem ativa cada etapa. Sem pin,
 * deliberadamente: o Portfolio acabou de liberar uma cena fixada.
 *
 * Nenhuma etapa promete prazo fixo — o prazo e variavel conforme o projeto.
 *
 * Mapa de motion em `docs/V2-MOTION-MAP.md` §3.7.
 */

import { useLayoutEffect, useRef } from "react";

import { processSteps } from "@/content/narrative";
import { ui } from "@/content/ui";
import { gsap, MEDIA, type MediaConditions } from "@/lib/gsap";

export function Process() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = root.current;
    if (!section) return;

    const mm = gsap.matchMedia(section);

    mm.add(MEDIA, (context) => {
      const { reduceMotion } = context.conditions as MediaConditions;

      const list = section.querySelector<HTMLElement>("[data-process-list]");
      const line = section.querySelector<HTMLElement>("[data-process-line]");
      const steps = gsap.utils.toArray<HTMLElement>("[data-process-step]", section);
      if (!list || !line || steps.length === 0) return;

      // Reduced motion: linha cheia, todas as etapas ativas e legiveis.
      if (reduceMotion) {
        gsap.set(line, { scaleY: 1 });
        gsap.set(steps, { "--step-active": 1 });
        return;
      }

      // Um `set` para todas as etapas: o GSAP le todas e so depois escreve
      // (um `set` por etapa forcava um recalculo de estilo por etapa).
      gsap.set(line, { scaleY: 0, transformOrigin: "top center" });
      gsap.set(steps, { "--step-active": 0 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: list,
          // Comeca mais tarde: o titulo e o texto de apoio se estabelecem
          // antes de a linha comecar a se preencher.
          start: "top 62%",
          end: "bottom 65%",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      timeline.to(line, { scaleY: 1, ease: "none", duration: steps.length }, 0);

      steps.forEach((step, index) => {
        timeline.to(step, { "--step-active": 1, duration: 0.5, ease: "none" }, index * 0.92);
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      id="processo"
      className="rt-section bg-[var(--color-navy-800)]"
      aria-labelledby="process-title"
    >
      <div className="rt-container">
        <header className="max-w-[44rem]">
          <p className="rt-eyebrow">{ui.process.eyebrow}</p>
          <div className="rt-rule-gold mt-4 mb-6" />
          <h2 id="process-title" className="rt-section-title">
            {ui.process.title}
          </h2>
          <p className="rt-lead mt-5">{ui.process.lead}</p>
        </header>

        {/* A linha fica num involucro, irma da lista: um `<span>` filho
            direto de `<ol>` e HTML invalido. Mesma caixa, mesmo desenho. */}
        <div data-process-list className="rt-process-list">
          <span data-process-line className="rt-process-line" aria-hidden />

          <ol className="rt-process-steps">
            {processSteps.map((step, index) => (
              <li key={step.id} data-process-step className="rt-process-step">
                <span className="rt-process-marker" aria-hidden>
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div>
                  <h3 className="rt-process-name">{step.name}</h3>
                  <p className="rt-prose mt-2">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
