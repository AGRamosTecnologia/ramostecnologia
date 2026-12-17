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
import { assets, projectCovers } from "@/config/assets";
import { projects } from "@/content/projects";
import { ui } from "@/content/ui";
import { gsap, MEDIA, type MediaConditions } from "@/lib/gsap";

import { ProjectCover } from "./project-cover";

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
      const viewport = section.querySelector<HTMLElement>("[data-project-viewport]");
      if (!track || !viewport) return;

      // DISTANCIA = do inicio do primeiro painel ao inicio do ultimo.
      //
      // `offsetLeft` e medida de layout e nao sofre influencia do `transform`
      // ja aplicado a trilha, entao o valor continua correto em cada
      // `invalidateOnRefresh`. Como o CSS ja centraliza o primeiro painel,
      // percorrer exatamente esta distancia deixa o ultimo painel centralizado
      // no fim — sem sobra vazia antes do primeiro nem depois do ultimo.
      const distance = () => {
        const items = track.querySelectorAll<HTMLElement>(".rt-portfolio-item");
        if (items.length < 2) return 0;
        return Math.max(0, items[items.length - 1].offsetLeft - items[0].offsetLeft);
      };

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          // O dobro da distancia: metade e consumida pelas permanencias
          // (inicio e fim), metade pelo deslocamento em si.
          end: () => `+=${Math.max(distance() * 2, viewport.clientHeight)}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      // Permanencia — deslocamento — permanencia.
      // Cada projeto fica parado e centralizado tempo suficiente para ser
      // lido antes de a trilha avancar.
      timeline
        .to({}, { duration: 2 }, 0)
        .to(track, { x: () => -distance(), ease: "none", duration: 1 }, 0.5);

      // Mascara de revelacao + parallax interno, por frame.
      //
      // A mascara e aplicada apenas a AREA DE MIDIA. O texto e os botoes
      // ficam fora dela e por isso nunca dependem do avanco do scroll para
      // aparecer — estao legiveis desde que o painel entra em quadro.
      frames.forEach((frame, index) => {
        const inner = frame.querySelector<HTMLElement>("[data-project-inner]");

        // Posicoes na timeline de 2 unidades: o painel 0 ja chega revelado;
        // os seguintes revelam pouco antes de assumirem o centro.
        const centeredAt = frames.length > 1 ? 0.5 + (index / (frames.length - 1)) * 1 : 0.5;
        const revealAt = index === 0 ? 0 : Math.max(0, centeredAt - 0.35);

        timeline.fromTo(
          frame,
          { clipPath: "inset(0 100% 0 0 round 20px)" },
          { clipPath: "inset(0 0% 0 0 round 20px)", duration: 0.3, ease: "power2.out" },
          revealAt,
        );

        if (inner) {
          // Parallax discreto dentro da moldura, sem alterar a geometria.
          timeline.fromTo(
            inner,
            { xPercent: 4 },
            { xPercent: -4, ease: "none", duration: 2 },
            0,
          );
        }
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
            <p className="rt-eyebrow">{ui.portfolio.eyebrow}</p>
            <h2 id="portfolio-title" className="rt-section-title mt-4">
              {ui.portfolio.title}
            </h2>
          </div>
        </div>

        {/* `data-cover-zone`: as capas atribuem poster e fonte quando ESTA
            area se aproxima da tela — inclusive o card que, no desktop,
            ainda esta recortado a direita da galeria horizontal. */}
        <div data-project-viewport data-cover-zone className="rt-portfolio-viewport">
          <ul data-project-track className="rt-portfolio-track">
            {projects.map((project) => (
              <li key={project.id} className="rt-portfolio-item">
                {/* Area A — midia. Proporcao 16:10 preservada para a captura
                    real futura, com teto de altura para nao empurrar a
                    coluna de texto para fora da viewport. */}
                <div data-project-frame className="rt-portfolio-media">
                  <div data-project-inner className="absolute inset-0">
                    <ProjectCover
                      cover={projectCovers[project.id]}
                      label={assets.projects[project.id].alt}
                    />
                  </div>

                  {/* Moldura de marca sobre o frame. Deliberadamente NAO imita
                      a interface do projeto do cliente. */}
                  <div className="rt-portfolio-brandframe" aria-hidden />
                </div>

                {/* Area B — nome, categoria, descricao e acoes. Sempre
                    visivel ao mesmo tempo que a midia. */}
                <div className="rt-portfolio-info">
                  <div className="min-w-0">
                    <p className="rt-eyebrow">
                      {ui.portfolio.meta(project.kind, project.category)}
                    </p>
                    <h3 className="rt-portfolio-name">{project.name}</h3>
                    <p className="mt-1 text-[length:var(--fs-sm)] text-[var(--color-ink-dim)]">
                      {project.field}
                    </p>
                    <p className="rt-prose mt-4 text-[length:var(--fs-sm)] leading-[1.6]">
                      {project.description}
                    </p>
                  </div>

                  <div className="rt-portfolio-actions">
                    <button
                      type="button"
                      onClick={(event) => openProject(project.id, event.currentTarget)}
                      className="rt-btn rt-btn-secondary"
                    >
                      {ui.portfolio.details}
                    </button>
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rt-btn rt-btn-ghost"
                    >
                      {ui.portfolio.visit}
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
