"use client";

/**
 * EFEITO-ASSINATURA 1 — Hero cinematografico.
 *
 * Cena fixada, controlada pela rolagem, com seis momentos textuais encadeados
 * por uma timeline com scrub. Funciona INTEGRALMENTE sem video e sem imagem:
 * a composicao abstrata em CSS e a cena real desta entrega.
 *
 * Enhancement progressivo: o servidor renderiza `data-scene="flow"` — todos os
 * momentos em fluxo vertical, legiveis, sem depender de JavaScript. A timeline
 * eleva para `data-scene="cinematic"` antes da pintura (`useLayoutEffect`).
 *
 * Regra critica: o no fixado (`[data-hero-frame]`) NUNCA e animado. Todos os
 * transforms acontecem em filhos internos.
 *
 * Mapa completo em `docs/V2-MOTION-MAP.md` §3.2.
 */

import { useLayoutEffect, useRef } from "react";

import { useContact } from "@/components/providers/contact-provider";
import { ArrowDown, ArrowRight } from "@/components/ui/icons";
import { company } from "@/content/site";
import { heroBeats } from "@/content/narrative";
import { gsap, MEDIA, refreshAfterFonts, type MediaConditions } from "@/lib/gsap";

import { HeroBackdrop } from "./hero-backdrop";
import { HeroParticles } from "./particles/hero-particles";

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

/** Tempo que o momento de assinatura + CTAs permanecem antes da saida. */
const SIGNATURE_HOLD = 1.3;
/** Duracao da saida da cena, antes de o pin ser liberado. */
const EXIT_DURATION = 0.6;

/**
 * Fracao da timeline em que a narrativa de particulas se completa.
 *
 * A paisagem galactica precisa ser alcancada ANTES da saida do palco, senao o
 * ultimo estado so apareceria enquanto a cena ja esta se despedindo. O restante
 * da timeline mantem a galaxia formada.
 */
const PARTICLE_SPAN = 0.92;

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const { openForm } = useContact();

  /**
   * Ponte de progresso entre a timeline do Hero e a cena WebGL.
   *
   * Objeto mutavel, nunca estado do React: o valor e escrito pelo GSAP e lido
   * dentro do `requestAnimationFrame` da cena, sem provocar um unico render
   * durante a rolagem.
   */
  const progressRef = useRef({ value: 0 });

  useLayoutEffect(() => {
    const section = root.current;
    if (!section) return;

    const cancelRefresh = refreshAfterFonts();
    const mm = gsap.matchMedia(section);

    mm.add(MEDIA, (context) => {
      const { desktop, reduceMotion } = context.conditions as MediaConditions;

      // Movimento reduzido: variante projetada. Sem pin, sem scrub — os seis
      // momentos permanecem em fluxo vertical, na ordem do DOM, com a
      // atmosfera ja no estado final.
      if (reduceMotion) {
        section.dataset.scene = "flow";
        gsap.set(section, { "--scene-heat": 1 });
        // A cena de particulas nao e montada sob movimento reduzido; o
        // progresso fica no estado final para qualquer leitor do ref.
        progressRef.current.value = 1;
        return;
      }

      section.dataset.scene = "cinematic";

      const frame = section.querySelector<HTMLElement>("[data-hero-frame]");
      const stage = section.querySelector<HTMLElement>("[data-hero-stage]");
      const beats = gsap.utils.toArray<HTMLElement>("[data-hero-beat]", section);
      const cta = section.querySelector<HTMLElement>("[data-hero-cta]");
      const cue = section.querySelector<HTMLElement>("[data-hero-cue]");
      if (!frame || !stage || beats.length === 0) return;

      const travel = desktop ? 115 : 100;
      // Um momento por unidade, mais a permanencia final e a saida.
      const totalUnits = beats.length - 1 + SIGNATURE_HOLD + EXIT_DURATION;

      // Estado inicial: apenas o primeiro momento visivel.
      beats.forEach((beat, index) => {
        gsap.set(beat, { autoAlpha: index === 0 ? 1 : 0 });
      });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          // A distancia acompanha o numero de unidades da timeline, para que
          // cada momento receba a mesma fatia de scroll independente de
          // quantos momentos existam.
          end: () => `+=${Math.round(totalUnits * (desktop ? 48 : 34))}%`,
          pin: frame,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // PROGRESSO COMPARTILHADO — texto e WebGL na mesma timeline.
      //
      // O valor e um tween da PRÓPRIA timeline, não um segundo ScrollTrigger.
      // Assim a cena recebe exatamente o mesmo progresso suavizado pelo
      // `scrub` que move os textos: nada pode dessincronizar, e continua
      // existindo um único controlador de pin na seção.
      progressRef.current.value = 0;
      timeline.to(
        progressRef.current,
        { value: 1, duration: totalUnits * PARTICLE_SPAN, ease: "none" },
        0,
      );

      beats.forEach((beat, index) => {
        const lines = gsap.utils.toArray<HTMLElement>("[data-hero-line]", beat);
        const start = index;
        const isFirst = index === 0;
        const isLast = index === beats.length - 1;

        timeline.addLabel(beat.dataset.beatId ?? `beat-${index}`, start);

        if (!isFirst) {
          timeline
            .to(beat, { autoAlpha: 1, duration: 0.22, ease: "none" }, start)
            .fromTo(
              lines,
              { yPercent: travel },
              { yPercent: 0, duration: 0.38, stagger: 0.05, ease: "power2.out" },
              start,
            );
        }

        // Saida ~0.7x da entrada. O ultimo momento permanece ate o fim da cena.
        if (!isLast) {
          timeline
            .to(beat, { autoAlpha: 0, duration: 0.18, ease: "none" }, start + 0.72)
            .to(
              lines,
              { yPercent: -46, duration: 0.26, stagger: 0.03, ease: "power2.in" },
              start + 0.72,
            );
        }
      });

      // A virada: a Ramos entra e a cena esquenta. Indice 3 = momento "virada".
      const turnIndex = Math.max(
        0,
        heroBeats.findIndex((beat) => beat.tone === "turn"),
      );
      timeline.fromTo(
        section,
        { "--scene-heat": 0 },
        { "--scene-heat": 1, duration: 0.9, ease: "none" },
        turnIndex - 0.25,
      );

      // Parallax entre camadas. Desktop usa as tres; mobile so as duas
      // primeiras — a terceira e a mais cara e a que menos rende em tela pequena.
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
        if (layer) {
          timeline.to(layer, { yPercent, ease: "none", duration: totalUnits }, 0);
        }
      });

      if (cue) {
        timeline.to(cue, { autoAlpha: 0, duration: 0.4, ease: "none" }, 0.2);
      }

      const signatureAt = beats.length - 1;

      if (cta) {
        // Os CTAs entram com o momento de assinatura. A faixa deles ja ocupa
        // altura reservada no grid, entao a entrada nao desloca nada.
        gsap.set(cta, { autoAlpha: 0 });
        timeline.to(
          cta,
          { autoAlpha: 1, duration: 0.3, ease: "power2.out" },
          signatureAt + 0.2,
        );
      }

      // SAIDA DA CENA — antes de o pin ser liberado.
      //
      // Sem este trecho, o ultimo momento e os botoes permaneciam em opacidade
      // total ate o instante exato em que o pin soltava: a Hero "entrava" na
      // secao seguinte. Agora a cena se despede dentro do proprio pin, e o
      // scroll so e devolvido depois que o palco ja saiu.
      //
      // O alvo e `stage`, filho interno — o no fixado (`frame`) permanece
      // intocado, preservando as medidas do ScrollTrigger.
      timeline.to(
        stage,
        { autoAlpha: 0, yPercent: -8, duration: EXIT_DURATION, ease: "power2.in" },
        signatureAt + SIGNATURE_HOLD,
      );

      // `data-scene` e imperativo e nao e revertido por `mm.revert()`.
      return () => {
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
        {/* Fundo estático: primeira pintura, poster enquanto a cena carrega e
            fallback definitivo se o WebGL falhar. Nunca é removido. */}
        <HeroBackdrop />

        {/* Cena procedural de partículas, sobreposta ao fundo estático. */}
        <HeroParticles progressRef={progressRef} />

        {/* Guarda de contraste sobre as partículas: mantém o texto legível
            mesmo sobre aglomerados brilhantes do núcleo galáctico. */}
        <div className="rt-hero-veil" aria-hidden />

        <div data-hero-stage className="rt-hero-stage">
          {/* Faixa 1 do grid: apenas os momentos textuais. Os botoes NAO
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

          {/* Faixa 2 do grid: regiao propria e estavel dos CTAs. Reserva
              altura mesmo invisivel, entao nada salta quando eles entram. */}
          <div data-hero-cta className="rt-hero-cta">
            <button type="button" onClick={() => openForm()} className="rt-btn rt-btn-primary">
              Solicitar um projeto
              <ArrowRight size={18} />
            </button>

            <a href="#projetos" className="rt-btn rt-btn-secondary">
              Conhecer nossos projetos
            </a>
          </div>
        </div>

        <p data-hero-cue className="rt-hero-cue" aria-hidden>
          <ArrowDown size={18} />
          <span>Role para continuar</span>
        </p>
      </div>
    </section>
  );
}
