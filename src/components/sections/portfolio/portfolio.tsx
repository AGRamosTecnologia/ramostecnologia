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
import { projectCovers } from "@/config/assets";
import { projects } from "@/content/projects";
import { ui } from "@/content/ui";
import { EASE, gsap, MEDIA, type MediaConditions, ScrollTrigger } from "@/lib/gsap";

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
      //
      // Mascara por TRANSFORM, nao por `clip-path`: a camada da capa
      // (`[data-project-mask]`, com `overflow: hidden`) desce de -100% a 0
      // enquanto o conteudo dela sobe de +100% a 0. O conteudo fica parado na
      // tela e a borda de cima para baixo revela a capa, como o `inset()`
      // anterior, mas so com `transform` no compositor: o `clip-path`
      // animado repintava a area inteira da capa a cada quadro. A moldura
      // (borda e fundo) e o botao de pausa ficam fora da mascara: o botao
      // nunca fica focavel e invisivel.
      if (!desktop) {
        section.dataset.scene = "flow";

        frames.forEach((frame) => {
          const mask = frame.querySelector<HTMLElement>("[data-project-mask]");
          const inner = frame.querySelector<HTMLElement>("[data-project-inner]");
          if (!mask || !inner) return;

          gsap
            .timeline({
              defaults: { duration: 0.8, ease: EASE.enter },
              scrollTrigger: { trigger: frame, start: "top 85%", once: true },
            })
            .fromTo(mask, { yPercent: -100 }, { yPercent: 0 }, 0)
            .fromTo(inner, { yPercent: 100 }, { yPercent: 0 }, 0);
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
      // Posicoes na timeline de 2 unidades: o painel 0 revela no inicio da
      // cena; os seguintes revelam pouco antes de assumirem o centro. O mesmo
      // calendario serve ao foco por teclado (abaixo).
      const REVEAL_SPAN = 0.3;
      const schedule = (index: number) => {
        const centeredAt = frames.length > 1 ? 0.5 + index / (frames.length - 1) : 0.5;
        const revealAt = index === 0 ? 0 : Math.max(0, centeredAt - 0.35);
        return { centeredAt, revealAt, revealedAt: revealAt + REVEAL_SPAN };
      };

      frames.forEach((frame, index) => {
        const inner = frame.querySelector<HTMLElement>("[data-project-inner]");
        const { revealAt } = schedule(index);

        timeline.fromTo(
          frame,
          { clipPath: "inset(0 100% 0 0 round 20px)" },
          { clipPath: "inset(0 0% 0 0 round 20px)", duration: REVEAL_SPAN, ease: EASE.enter },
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

      /**
       * TECLADO NO DESKTOP. O painel seguinte fica recortado pelo
       * `clip-path` ate se aproximar do centro, mas o navegador o considera
       * "na tela" e nao rola: o foco caia no botao de pausa invisivel da
       * capa. E os botoes de texto do painel, fora da janela da galeria,
       * eram mostrados pela rolagem nativa do `scrollLeft` da galeria, que
       * a timeline nao conhece.
       *
       * Quando o foco por teclado entra num painel fora da janela em que ele
       * esta revelado e centralizado, a rolagem da janela vai ao ponto mais
       * proximo dessa janela (como a pilha de servicos faz), no quadro
       * seguinte ao `focusin` (depois da rolagem nativa), e a galeria volta a
       * `scrollLeft` 0. Clique e toque nunca movem a rolagem.
       */
      const items = gsap.utils.toArray<HTMLElement>(".rt-portfolio-item", section);
      const last = items.length - 1;
      const restingTop = (index: number) => {
        const trigger = timeline.scrollTrigger;
        if (!trigger || last < 0) return null;
        const total = timeline.duration();
        const span = trigger.end - trigger.start;
        if (total <= 0 || span <= 0) return null;
        // Janela em que o painel esta revelado (fim da mascara) e centrado: o
        // primeiro desde o fim da revelacao ate a trilha andar, o ultimo do
        // centro ate o fim da cena.
        const { centeredAt, revealedAt } = schedule(index);
        const from = Math.max(index === 0 ? 0 : centeredAt, revealedAt);
        const to = index === last ? total : centeredAt;
        const y = window.scrollY;
        const now = ((y - trigger.start) / span) * total;
        const inside = y >= trigger.start && y <= trigger.end;
        if (inside && now >= from && now <= to) return null;
        const time = Math.min(Math.max(now, from), to);
        return Math.round(trigger.start + span * (time / total));
      };

      let frame = 0;
      const onFocusIn = (event: FocusEvent) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;
        const item = target.closest<HTMLElement>(".rt-portfolio-item");
        const index = item ? items.indexOf(item) : -1;
        if (index < 0) return;
        const top = target.matches(":focus-visible") ? restingTop(index) : null;

        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          frame = 0;
          // A timeline e a dona do deslocamento horizontal da galeria.
          if (viewport.scrollLeft !== 0) viewport.scrollLeft = 0;
          if (top === null) return;
          window.scrollTo({ top, behavior: "instant" });
          // A timeline chega ao ponto no mesmo quadro, sem esperar o scrub.
          ScrollTrigger.update();
          timeline.scrollTrigger?.getTween()?.progress(1);
        });
      };
      section.addEventListener("focusin", onFocusIn);

      return () => {
        cancelAnimationFrame(frame);
        section.removeEventListener("focusin", onFocusIn);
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
                  {/* Mascara, parallax e o botao de pausa da capa. */}
                  <ProjectCover
                    cover={projectCovers[project.id]}
                    label={ui.portfolio.mediaAlt(project)}
                    name={project.name}
                  />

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
                    <p className="rt-prose mt-4 leading-[1.6]">{project.description}</p>
                  </div>

                  <div className="rt-portfolio-actions">
                    <button
                      type="button"
                      onClick={(event) => openProject(project.id, event.currentTarget)}
                      className="rt-btn rt-btn-secondary"
                    >
                      {ui.portfolio.details}
                      <span className="sr-only">
                        {" "}
                        {ui.portfolio.actionTarget(project.name)}
                      </span>
                    </button>
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rt-btn rt-btn-ghost"
                    >
                      {ui.portfolio.visit}
                      <span className="sr-only">
                        {" "}
                        {ui.portfolio.actionTarget(project.name)}
                      </span>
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
