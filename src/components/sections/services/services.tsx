"use client";

/**
 * EFEITO-ASSINATURA 2 — Serviços em cards empilhados.
 *
 * Cada card entra e se posiciona parcialmente sobre o anterior; o anterior
 * reduz escala e luz. Um card ativo por vez.
 *
 * Regra critica: o no fixado (`[data-stack-frame]`) NUNCA e animado — todos os
 * transforms acontecem nos cards, que sao filhos internos. `z-index` e
 * deterministico por indice, sem calculo dinamico.
 *
 * Mobile: sem pin longo. Sequencia sticky simplificada, sem hover, sem overflow.
 *
 * Mapa de motion em `docs/V2-MOTION-MAP.md` §3.5.
 */

import { useLayoutEffect, useRef } from "react";

import { useContact } from "@/components/providers/contact-provider";
import { ArrowRight } from "@/components/ui/icons";
import { services } from "@/content/services";
import { ui } from "@/content/ui";
import { gsap, MEDIA, type MediaConditions } from "@/lib/gsap";

export function Services() {
  const root = useRef<HTMLElement>(null);
  const { openService } = useContact();

  useLayoutEffect(() => {
    const section = root.current;
    if (!section) return;

    const mm = gsap.matchMedia(section);

    mm.add(MEDIA, (context) => {
      const { desktop, reduceMotion } = context.conditions as MediaConditions;

      // Reduced motion e mobile compartilham o fluxo vertical; o mobile apenas
      // recebe o comportamento sticky simplificado, definido em CSS.
      if (reduceMotion) {
        section.dataset.scene = "flow";
        return;
      }

      if (!desktop) {
        section.dataset.scene = "sticky";
        return;
      }

      section.dataset.scene = "cinematic";

      const frame = section.querySelector<HTMLElement>("[data-stack-frame]");
      const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]", section);
      if (!frame || cards.length === 0) return;

      // Permanencia do ultimo card antes de o pin ser liberado.
      //
      // Verificacao preventiva: sem esta folga, a timeline terminava em
      // `cards.length - 1` e o sexto card chegava exatamente no instante em
      // que o pin soltava — ele nunca era lido parado. O conceito visual da
      // pilha nao muda; apenas a cena passa a respirar antes de encerrar.
      const LAST_CARD_HOLD = 0.6;
      const totalUnits = cards.length - 1 + LAST_CARD_HOLD;

      cards.forEach((card, index) => {
        gsap.set(card, {
          yPercent: index === 0 ? 0 : 108,
          scale: 1,
          "--card-light": 1,
        });
      });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          // ~88% de viewport por card: distancia suficiente para leitura.
          end: () => `+=${Math.round(totalUnits * 88)}%`,
          pin: frame,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Mantem a timeline com a duracao total, incluindo a permanencia final.
      timeline.to({}, { duration: totalUnits }, 0);

      cards.forEach((card, index) => {
        if (index === 0) return;
        const at = index - 1;

        timeline
          .to(card, { yPercent: 0, duration: 1, ease: "power2.out" }, at)
          // O anterior recua: escala menor e luz reduzida. O conteudo continua
          // presente — apenas deixa de ser o foco.
          .to(
            cards[index - 1],
            {
              scale: 0.94,
              yPercent: -3,
              "--card-light": 0.45,
              duration: 1,
              ease: "power2.out",
            },
            at,
          );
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
      id="servicos"
      data-scene="flow"
      className="rt-stack-section"
      aria-labelledby="services-title"
    >
      <div data-stack-frame className="rt-stack-frame">
        <div className="rt-container rt-stack-inner">
          <header className="rt-stack-header">
            <p className="rt-eyebrow">{ui.services.eyebrow}</p>
            <h2 id="services-title" className="rt-section-title mt-4">
              {ui.services.title}
            </h2>
          </header>

          <ul className="rt-stack-list">
            {services.map((service, index) => (
              <li
                key={service.id}
                data-stack-card
                className="rt-stack-card"
                /* z-index deterministico: o card mais recente fica por cima. */
                style={{ zIndex: index + 1 }}
              >
                <div className="rt-stack-card-inner">
                  <div className="flex items-start justify-between gap-6">
                    <span className="rt-stack-index" aria-hidden>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="rt-eyebrow shrink-0">
                      {ui.services.counter(index + 1, services.length)}
                    </span>
                  </div>

                  <h3 className="rt-stack-title">{service.name}</h3>

                  <p className="rt-prose mt-4 max-w-[46ch] text-[length:var(--fs-lead)] leading-[1.5]">
                    {service.summary}
                  </p>

                  <ul className="rt-stack-includes">
                    {service.includes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={(event) => openService(service.id, event.currentTarget)}
                    className="rt-btn rt-btn-secondary mt-8 self-start"
                  >
                    {ui.services.details}
                    <span className="sr-only"> {ui.services.detailsTarget(service.name)}</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
