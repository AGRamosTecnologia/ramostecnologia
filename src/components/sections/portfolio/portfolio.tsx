"use client";

/**
 * EFEITO-ASSINATURA 3 — Portfolio imersivo.
 *
 * Desktop: galeria horizontal conduzida pela rolagem vertical, com frames
 * grandes, mascara de revelacao e parallax interno.
 * Mobile: sequencia vertical. Sem rolagem horizontal obrigatoria — os gestos
 * verticais nativos permanecem intactos.
 *
 * Placeholder: frame visual de marca. NAO finge ser a interface do projeto,
 * nao ha captura automatica e nao ha tela ficticia recriada.
 *
 * Nenhum conteudo existe apenas dentro da cena horizontal: sem JavaScript, os
 * dois projetos permanecem no DOM, legiveis e com link funcional.
 *
 * Mapa de motion em `docs/V2-MOTION-MAP.md` §3.6.
 */

import { useLayoutEffect, useRef } from "react";

import { useContact } from "@/components/providers/contact-provider";
import { ArrowUpRight } from "@/components/ui/icons";
import { MediaFrame } from "@/components/ui/media-frame";
import { assets } from "@/config/assets";
import { projects } from "@/content/projects";
import { gsap, MEDIA, type MediaConditions } from "@/lib/gsap";

export function Portfolio() {
  const root = useRef<HTMLElement>(null);
  const { openProject } = useContact();

  useLayoutEffect(() => {
    const section = root.current;
    if (!section) return;

    const mm = gsap.matchMedia(section);

    mm.add(MEDIA, (context) => {
      const { desktop, reduceMotion } = context.conditions as MediaConditions;

      const frames = gsap.utils.toArray<HTMLElement>("[data-project-frame]", section);

      // Reduced motion: frames empilhados, visiveis, sem mascara animada.
      if (reduceMotion) {
        section.dataset.scene = "flow";
        return;
      }

      // Mobile: sequencia vertical com revelacao por mascara ao entrar.
      if (!desktop) {
        section.dataset.scene = "flow";

        frames.forEach((frame) => {
          gsap.fromTo(
            frame,
            { clipPath: "inset(0 0 100% 0 round 24px)" },
            {
              clipPath: "inset(0 0 0% 0 round 24px)",
              duration: 0.8,
              ease: "power2.out",
              scrollTrigger: { trigger: frame, start: "top 85%", once: true },
            },
          );
        });

        return () => {
          section.dataset.scene = "flow";
        };
      }

      section.dataset.scene = "cinematic";

      const track = section.querySelector<HTMLElement>("[data-project-track]");
      const panels = gsap.utils.toArray<HTMLElement>("[data-project-panel]", section);
      if (!track) return;

      const distance = () => Math.max(0, track.scrollWidth - section.clientWidth);

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${distance() + section.clientHeight * 0.4}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      timeline.to(track, { x: () => -distance(), ease: "none", duration: 1 }, 0);

      // Mascara de revelacao + parallax interno, por frame.
      frames.forEach((frame, index) => {
        const inner = frame.querySelector<HTMLElement>("[data-project-inner]");

        timeline.fromTo(
          frame,
          { clipPath: "inset(0 100% 0 0 round 24px)" },
          { clipPath: "inset(0 0% 0 0 round 24px)", duration: 0.22, ease: "power2.out" },
          index === 0 ? 0 : index * (1 / frames.length) - 0.08,
        );

        if (inner) {
          timeline.fromTo(
            inner,
            { xPercent: 6 },
            { xPercent: -6, ease: "none", duration: 1 },
            0,
          );
        }
      });

      // O painel de texto troca sincronizado com o frame ativo.
      panels.forEach((panel, index) => {
        if (index === 0) {
          gsap.set(panel, { autoAlpha: 1 });
          return;
        }

        const at = index * (1 / panels.length);
        gsap.set(panel, { autoAlpha: 0 });

        timeline
          .to(panels[index - 1], { autoAlpha: 0, duration: 0.12, ease: "none" }, at - 0.06)
          .to(panel, { autoAlpha: 1, duration: 0.12, ease: "none" }, at);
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
      id="projetos"
      data-scene="flow"
      className="rt-portfolio"
      aria-labelledby="portfolio-title"
    >
      <div className="rt-portfolio-frame">
        <div className="rt-container rt-portfolio-head">
          <div>
            <p className="rt-eyebrow">Projetos</p>
            <h2
              id="portfolio-title"
              className="mt-4 text-[length:var(--fs-h2)] leading-[1.1] tracking-[-0.02em]"
            >
              Trabalhos já publicados
            </h2>
          </div>

          {/* Painel de texto do desktop: troca sincronizado com o frame ativo. */}
          <div className="rt-portfolio-panels" aria-hidden>
            {projects.map((project) => (
              <div key={project.id} data-project-panel className="rt-portfolio-panel">
                <p className="rt-eyebrow">
                  {project.kind} · {project.category}
                </p>
                <p className="mt-3 font-[family-name:var(--font-display)] text-[length:var(--fs-h3)] leading-tight">
                  {project.name}
                </p>
                <p className="mt-1 text-[0.9375rem] text-[var(--color-ink-dim)]">
                  {project.field}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rt-portfolio-viewport">
          <ul data-project-track className="rt-portfolio-track">
            {projects.map((project) => (
              <li key={project.id} className="rt-portfolio-item">
                <div data-project-frame className="rt-portfolio-media">
                  <div data-project-inner className="absolute inset-0">
                    <MediaFrame
                      asset={assets.projects[project.id]}
                      className="!absolute !inset-0 !rounded-none !border-0 !pb-0"
                    />
                  </div>

                  {/* Moldura de marca sobre o frame. Deliberadamente NAO imita
                      a interface do projeto do cliente. */}
                  <div className="rt-portfolio-brandframe" aria-hidden />
                </div>

                <div className="rt-portfolio-meta">
                  <div className="min-w-0">
                    <p className="rt-eyebrow">
                      {project.kind} · {project.category}
                    </p>
                    <h3 className="mt-2 font-[family-name:var(--font-display)] text-[length:var(--fs-h3)] leading-tight">
                      {project.name}
                    </h3>
                    <p className="mt-1 text-[0.9375rem] text-[var(--color-ink-dim)]">
                      {project.field}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => openProject(project.id)}
                      className="rt-btn rt-btn-secondary"
                    >
                      Ver detalhes
                    </button>
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rt-btn rt-btn-ghost"
                    >
                      Acessar projeto
                      <ArrowUpRight size={16} />
                    </a>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
