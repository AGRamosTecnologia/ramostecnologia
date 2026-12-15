"use client";

/**
 * EFEITO-ASSINATURA 1 — Hero cinematografico.
 *
 * UMA unica fonte de progresso, normalizada de 0 a 1, conduz TODA a narrativa:
 * o `currentTime` do video, a troca dos momentos textuais, a entrada do
 * indicador de projetos, a saida da cena e a entrega para a secao seguinte.
 *
 * A CTA "Solicitar um projeto" NAO depende da rolagem: fica visivel e
 * clicavel desde a primeira tela da cena (conversao no celular, trafego do
 * link da bio). E estatica: sem entrada animada (CLAUDE.md §7, "CTAs
 * estaveis") — uma entrada no carregamento a deixava oculta por ate ~2 s em
 * CPU lenta, porque o `lagSmoothing` esticava a tween durante a hidratacao.
 *
 * Antes existiam DOIS ScrollTrigger sobre o mesmo intervalo — o dos textos com
 * `scrub: 0.5` e o do video com `scrub: 0.22`. A diferenca entre eles era o
 * que fazia os quadros saltarem e as transicoes de texto parecerem quebradas.
 *
 * Estrutura por dispositivo:
 *   - desktop/tablet paisagem: `pin` no wrapper estavel (`[data-hero-frame]`);
 *   - celular retrato: `position: sticky` no mesmo wrapper, SEM pin, com um
 *     ScrollTrigger usado apenas para calcular o progresso;
 *   - movimento reduzido: composicao estatica em fluxo, sem scrub e sem video.
 *
 * Regra critica: o no fixado NUNCA e animado. Todos os transforms acontecem em
 * filhos internos.
 *
 * Mapa completo em `docs/V2-MOTION-MAP.md` §3.2.
 */

import { useLayoutEffect, useRef } from "react";

import { useContact } from "@/components/providers/contact-provider";
import { ArrowDown, ArrowRight } from "@/components/ui/icons";
import { company } from "@/content/site";
import { heroBeats, heroValueLine } from "@/content/narrative";
import {
  gsap,
  MEDIA,
  ScrollTrigger,
  refreshAfterFonts,
  type MediaConditions,
} from "@/lib/gsap";

import { HeroBackdrop } from "./hero-backdrop";
import { HeroVideoBackdrop } from "./hero-video-backdrop";
import { createHeroVideoScene } from "./hero-video-scene";

/**
 * Classifica a frase pelo numero de caracteres para escolher o nivel
 * tipografico. Derivado do proprio texto — nenhum valor e escrito a mao no
 * conteudo, entao editar uma frase reajusta o corpo automaticamente.
 */
function beatLength(lines: readonly string[]): "short" | "medium" | "long" {
  const chars = lines.join(" ").length;
  if (chars <= 36) return "short";
  if (chars <= 58) return "medium";
  return "long";
}

/* --------------------------------------------------------------------------
   DISTRIBUICAO DO PROGRESSO (0 a 1)

   0.000 .. 0.720   seis momentos textuais, um a cada 0.144
   0.720 .. 0.930   momento de assinatura, composicao estavel
   0.750            indicador "Conhecer nossos projetos" entra
                    (a CTA e estatica e ja esta visivel)
   0.000 .. 0.930   video percorre do primeiro ao ultimo quadro
   0.930 .. 1.000   saida curta (7%): o conteudo sai e o fundo converge para a
                    cor da secao seguinte

   O antigo mapa gastava 25% do percurso com o palco ja em opacidade 0 e o
   video congelado no ultimo quadro — era o intervalo vazio antes de
   "O que muda".
   -------------------------------------------------------------------------- */

/** Fatia de progresso de cada momento textual. */
const BEAT_STEP = 0.144;
/** Progresso em que o indicador de projetos entra. */
const HINT_AT = 0.75;
/** Fracao em que o video alcanca o ultimo quadro e passa a segurar. */
const VIDEO_SPAN = 0.93;
/** Inicio da saida da cena. */
const EXIT_START = 0.93;
/** Duracao da saida — dentro da faixa de 5% a 8%. */
const EXIT_SPAN = 1 - EXIT_START;

/** Distancia de rolagem da narrativa no desktop, em % da viewport. */
const DESKTOP_TRAVEL = 300;

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const { openForm } = useContact();

  useLayoutEffect(() => {
    const section = root.current;
    if (!section) return;

    const cancelRefresh = refreshAfterFonts();
    const mm = gsap.matchMedia(section);

    mm.add(MEDIA, (context) => {
      const { desktop, reduceMotion } = context.conditions as MediaConditions;

      // ---------------------------------------------------------------
      // Movimento reduzido: variante projetada. Sem pin, sem sticky, sem
      // scrub e sem video — os seis momentos permanecem em fluxo vertical,
      // na ordem do DOM, com a atmosfera ja no estado final.
      // ---------------------------------------------------------------
      if (reduceMotion) {
        section.dataset.scene = "flow";
        gsap.set(section, { "--scene-heat": 1 });

        const media = section.querySelector<HTMLElement>("[data-hero-media]");
        if (media) media.dataset.heroMedia = "static";
        return;
      }

      section.dataset.scene = desktop ? "cinematic" : "cinematic-sticky";

      const frame = section.querySelector<HTMLElement>("[data-hero-frame]");
      const stage = section.querySelector<HTMLElement>("[data-hero-stage]");
      const beats = gsap.utils.toArray<HTMLElement>("[data-hero-beat]", section);
      const scrollHint = section.querySelector<HTMLElement>("[data-hero-scrollhint]");
      const cue = section.querySelector<HTMLElement>("[data-hero-cue]");
      const exitVeil = section.querySelector<HTMLElement>("[data-hero-exit]");
      if (!frame || !stage || beats.length === 0) return;

      const travel = desktop ? 115 : 100;
      /** Unidade de tempo de um momento, para reaproveitar o ritmo aprovado. */
      const U = BEAT_STEP;

      // Estado inicial: apenas o primeiro momento visivel.
      beats.forEach((beat, index) => {
        gsap.set(beat, { autoAlpha: index === 0 ? 1 : 0 });
      });
      if (exitVeil) gsap.set(exitVeil, { opacity: 0 });

      // ---------------------------------------------------------------
      // A UNICA timeline. Duracao normalizada: 1 = narrativa inteira.
      // ---------------------------------------------------------------
      const timeline = gsap.timeline({ paused: true });
      // Fixa a escala em 1 para que a tween de video possa entrar depois dos
      // metadados sem reescalar o que ja foi posicionado.
      timeline.to({}, { duration: 1 }, 0);

      // Momentos textuais — mesmo ritmo e mesmo easing de antes, apenas
      // reescalados para a fatia normalizada.
      beats.forEach((beat, index) => {
        const lines = gsap.utils.toArray<HTMLElement>("[data-hero-line]", beat);
        const start = index * U;
        const isFirst = index === 0;
        const isLast = index === beats.length - 1;

        timeline.addLabel(beat.dataset.beatId ?? `beat-${index}`, start);

        if (!isFirst) {
          timeline.to(beat, { autoAlpha: 1, duration: 0.22 * U, ease: "none" }, start).fromTo(
            lines,
            { yPercent: travel },
            {
              yPercent: 0,
              duration: 0.38 * U,
              stagger: 0.05 * U,
              ease: "power2.out",
            },
            start,
          );
        }

        // Saida ~0.7x da entrada. O ultimo momento permanece ate a saida da cena.
        if (!isLast) {
          timeline
            .to(beat, { autoAlpha: 0, duration: 0.18 * U, ease: "none" }, start + 0.72 * U)
            .to(
              lines,
              {
                yPercent: -46,
                duration: 0.26 * U,
                stagger: 0.03 * U,
                ease: "power2.in",
              },
              start + 0.72 * U,
            );
        }
      });

      // A virada: a Ramos entra e a cena esquenta.
      const turnIndex = Math.max(
        0,
        heroBeats.findIndex((beat) => beat.tone === "turn"),
      );
      timeline.fromTo(
        section,
        { "--scene-heat": 0 },
        { "--scene-heat": 1, duration: 0.9 * U, ease: "none" },
        (turnIndex - 0.25) * U,
      );

      // Parallax entre camadas, ao longo de toda a narrativa.
      const layers: [string, number][] = desktop
        ? [
            ["field", -6],
            ["grid", -12],
            ["beam", -20],
          ]
        : [
            ["field", -4],
            ["grid", -7],
          ];

      layers.forEach(([name, yPercent]) => {
        const layer = section.querySelector<HTMLElement>(`[data-hero-layer="${name}"]`);
        if (layer) timeline.to(layer, { yPercent, ease: "none", duration: 1 }, 0);
      });

      if (cue) {
        timeline.to(cue, { autoAlpha: 0, duration: 0.4 * U, ease: "none" }, 0.2 * U);
      }

      // O indicador "Conhecer nossos projetos" mantem a entrada no fim da
      // narrativa: no inicio, o "Role para continuar" ja cumpre esse papel.
      // A faixa reserva altura (visibility), entao nada desloca.
      if (scrollHint) {
        gsap.set(scrollHint, { autoAlpha: 0 });
        timeline.to(
          scrollHint,
          { autoAlpha: 1, duration: 0.3 * U, ease: "power2.out" },
          HINT_AT,
        );
      }

      // ---------------------------------------------------------------
      // SAIDA — ultimos 7%. Curta, suave e sem intervalo vazio depois.
      //
      // O conteudo sai e, ao mesmo tempo, o veu converge para `navy-900`, a
      // cor com que a secao seguinte comeca. Quando o pin/sticky solta, a
      // moldura ja esta exatamente na cor de "O que muda" — sem costura
      // visivel e sem o fundo anterior aparecendo por baixo.
      // ---------------------------------------------------------------
      timeline.to(
        stage,
        { autoAlpha: 0, yPercent: -8, duration: EXIT_SPAN, ease: "power2.in" },
        EXIT_START,
      );

      if (exitVeil) {
        timeline.to(exitVeil, { opacity: 1, duration: EXIT_SPAN, ease: "none" }, EXIT_START);
      }

      // ---------------------------------------------------------------
      // O UNICO ScrollTrigger da secao.
      // ---------------------------------------------------------------
      const scrollTrigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        // Desktop fixa e mede a distancia; no celular a altura da propria
        // secao (em `svh`, no CSS) define o percurso e o sticky sai sozinho
        // quando o wrapper termina.
        end: desktop ? () => `+=${DESKTOP_TRAVEL}%` : "bottom bottom",
        pin: desktop ? frame : false,
        pinSpacing: desktop,
        anticipatePin: desktop ? 1 : 0,
        scrub: 0.3,
        animation: timeline,
        invalidateOnRefresh: true,
      });

      // Camada de video. Entra na MESMA timeline — nao cria trigger proprio.
      let refreshed = false;
      const disposeVideo = createHeroVideoScene(section, timeline, {
        desktop,
        videoSpan: VIDEO_SPAN,
        onReady: () => {
          // Uma unica remedicao, apos os metadados. Nunca durante a rolagem.
          if (refreshed) return;
          refreshed = true;
          scrollTrigger.refresh();
        },
      });

      // `data-scene` e a cena de video sao imperativos e nao voltam sozinhos
      // com `mm.revert()`.
      return () => {
        disposeVideo();
        scrollTrigger.kill();
        timeline.kill();
        section.dataset.scene = "flow";
      };
    });

    return () => {
      cancelRefresh();
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={root}
      id="inicio"
      data-hero=""
      data-scene="flow"
      className="rt-hero"
      style={{ "--scene-heat": 0 } as React.CSSProperties}
      aria-label="Apresentação da Ramos Tecnologia"
    >
      <div data-hero-frame className="rt-hero-frame">
        {/* Composicao CSS: primeira pintura e fallback se o video falhar. */}
        <HeroBackdrop />

        {/* Narrativa em video, percorrida pela mesma timeline dos textos. */}
        <HeroVideoBackdrop />

        <div data-hero-stage className="rt-hero-stage">
          {/* Proposta de valor (D6): primeira no DOM e no visual, nos dois
              modos. Fora da timeline — so sai junto com o palco, na saida
              da cena. Paragrafo, nao heading: o H1 e o momento de assinatura. */}
          <p className="rt-hero-value">{heroValueLine}</p>

          {/* Faixa 2 do grid: apenas os momentos textuais. Os botoes NAO
              vivem aqui, entao nao ha como uma frase alta cruzar com eles. */}
          <div className="rt-hero-copy-area">
            {heroBeats.map((beat, index) => {
              const isSignature = index === heroBeats.length - 1;
              const length = beatLength(beat.lines);

              return (
                <div
                  key={beat.id}
                  data-hero-beat
                  data-beat-id={beat.id}
                  data-beat-align={beat.align}
                  data-beat-tone={beat.tone}
                  className="rt-hero-beat"
                >
                  {beat.kicker ? (
                    <p className="rt-eyebrow mb-4 overflow-hidden">
                      <span data-hero-line className="block">
                        {beat.kicker}
                      </span>
                    </p>
                  ) : null}

                  {isSignature ? (
                    <>
                      <p className="mb-5 overflow-hidden">
                        <span
                          data-hero-line
                          className="block font-[family-name:var(--font-mono)] text-[0.8125rem] tracking-[0.24em] text-[var(--color-champagne)] uppercase"
                        >
                          {company.name}
                        </span>
                      </p>
                      <h1 className="rt-hero-copy" data-beat-length={length}>
                        {beat.lines.map((line) => (
                          <span key={line} className="block overflow-hidden">
                            <span data-hero-line className="block">
                              {line}
                            </span>
                          </span>
                        ))}
                      </h1>
                    </>
                  ) : (
                    /* Momentos narrativos sao paragrafos, nao titulos: cinco
                       headings de frase corrida poluiriam o outline do
                       documento e a navegacao por titulos. */
                    <p className="rt-hero-copy" data-beat-length={length}>
                      {beat.lines.map((line) => (
                        <span key={line} className="block overflow-hidden">
                          <span data-hero-line className="block">
                            {line}
                          </span>
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Faixa 3 do grid: regiao propria e estavel dos CTAs. A CTA fica
              visivel desde a primeira tela; o indicador reserva altura mesmo
              invisivel, entao nada salta quando ele entra. */}
          <div data-hero-cta className="rt-hero-cta">
            <button
              type="button"
              onClick={(event) => openForm(undefined, { returnFocus: event.currentTarget })}
              className="rt-btn rt-btn-primary"
            >
              Solicitar um projeto
              <ArrowRight size={18} />
            </button>

            {/* Indicador de rolagem — NAO e botao, NAO e link, sem href e sem
                cursor de ponteiro. So convida a continuar rolando. */}
            <p data-hero-scrollhint className="rt-hero-scrollhint" aria-hidden>
              <span>Conhecer nossos projetos</span>
              <ArrowDown size={16} data-ambient-motion className="rt-hero-scrollhint-arrow" />
            </p>
          </div>
        </div>

        {/* Veu de saida: converge para a cor da secao seguinte nos ultimos 7%,
            de modo que a entrega nao mostre costura nem fundo anterior. */}
        <span data-hero-exit className="rt-hero-exit" aria-hidden />

        <p data-hero-cue className="rt-hero-cue" aria-hidden>
          <ArrowDown size={18} />
          <span>Role para continuar</span>
        </p>
      </div>
    </section>
  );
}
