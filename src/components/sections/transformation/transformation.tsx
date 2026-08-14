"use client";

/**
 * Dores e transformacao — padrao *Before-After Transformation*
 * (retornado por `ui-ux-pro-max --domain landing`).
 *
 * Cada linha troca de estado durante a rolagem: a dificuldade da e lugar a
 * solucao da Ramos. Substituicao visual, nao seis cards genericos em grade.
 * Sem contador, sem metrica, sem percentual.
 *
 * A informacao NUNCA depende do movimento nem da cor: os rotulos "Hoje" e
 * "Com a Ramos" sao texto real, e no modo `flow` os dois estados aparecem
 * lado a lado.
 *
 * Mapa de motion em `docs/V2-MOTION-MAP.md` §3.3.
 */

import { useLayoutEffect, useRef } from "react";

import { transformations } from "@/content/narrative";
import { gsap, type MediaConditions, MEDIA } from "@/lib/gsap";

export function Transformation() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = root.current;
    if (!section) return;

    const mm = gsap.matchMedia(section);

    mm.add(MEDIA, (context) => {
      const { desktop, reduceMotion } = context.conditions as MediaConditions;

      // Reduced motion: os dois estados ficam visiveis lado a lado, rotulados.
      if (reduceMotion) {
        section.dataset.scene = "flow";
        return;
      }

      section.dataset.scene = "cinematic";

      const rows = gsap.utils.toArray<HTMLElement>("[data-transform-row]", section);
      if (rows.length === 0) return;

      const shift = desktop ? 12 : 6;

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 62%",
          end: "bottom 78%",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      rows.forEach((row, index) => {
        const pain = row.querySelector<HTMLElement>("[data-transform-pain]");
        const solution = row.querySelector<HTMLElement>("[data-transform-solution]");
        if (!pain || !solution) return;

        gsap.set(solution, { autoAlpha: 0, x: shift });

        // Janelas escalonadas: as linhas viram uma a uma, na ordem de leitura.
        const at = index * 0.6;

        timeline
          .to(pain, { autoAlpha: 0, x: -shift, duration: 0.5, ease: "power1.inOut" }, at)
          .to(solution, { autoAlpha: 1, x: 0, duration: 0.5, ease: "power1.inOut" }, at)
          .to(row, { "--row-heat": 1, duration: 0.5, ease: "none" }, at);
      });

      return () => {
        section.dataset.scene = "flow";
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      id="transformacao"
      data-scene="flow"
      className="rt-section rt-transform"
      aria-labelledby="transform-title"
    >
      <div className="rt-container">
        <header className="max-w-[46rem]">
          <p className="rt-eyebrow">O que muda</p>
          <div className="rt-rule-gold mt-4 mb-6" />
          <h2
            id="transform-title"
            className="text-[length:var(--fs-h2)] leading-[1.1] tracking-[-0.02em]"
          >
            Toda dificuldade digital tem uma solução do outro lado.
          </h2>
          <p className="rt-lead mt-5">
            Estas são as situações que mais aparecem quando uma empresa nos procura — e o que a
            Ramos Tecnologia coloca no lugar de cada uma.
          </p>
        </header>

        <ol className="rt-transform-list">
          {transformations.map((item, index) => (
            <li key={item.id} data-transform-row className="rt-transform-row">
              <span className="rt-transform-index" aria-hidden>
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="rt-transform-swap">
                <p data-transform-pain className="rt-transform-state rt-transform-pain">
                  <span className="rt-transform-label">Hoje</span>
                  {item.pain}
                </p>

                <p data-transform-solution className="rt-transform-state rt-transform-solution">
                  <span className="rt-transform-label">Com a Ramos</span>
                  {item.solution}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
