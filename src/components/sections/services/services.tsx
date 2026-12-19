"use client";

/**
 * EFEITO-ASSINATURA 2 — Serviços em cards empilhados.
 *
 * Cada card entra e se posiciona sobre o anterior; o anterior reduz escala e
 * luz. Um card ativo por vez.
 *
 * DESKTOP = STICKY, NAO PIN (Fase 5). O frame (`[data-stack-frame]`) gruda no
 * topo com `position: sticky` e a propria secao reserva o percurso em CSS
 * (`--stack-travel`, vindo de `STACK_TRAVEL`). O ScrollTrigger so calcula o
 * progresso (`end: "bottom bottom"`), como o Hero faz no celular. Motivo: o
 * pin do GSAP troca o frame de `relative` para `fixed` no meio do documento, e
 * o Chrome contava essa troca como layout shift (1,0 no engate e 0,5 a 0,9 na
 * soltura, medidos no build). Deslocamento de sticky nao e layout shift.
 * Tirar so o `anticipatePin` nao mudou nada (o engate continuou em 1,0).
 *
 * Regra critica: o frame NUNCA e animado — todos os transforms acontecem nos
 * cards, que sao filhos internos. `z-index` e deterministico por indice.
 *
 * Mobile: sticky simples por card, sem GSAP — so quando o card mais alto cabe
 * na altura util; senao (celular deitado), coluna em fluxo. Reduced motion:
 * coluna em fluxo.
 *
 * Mapa de motion em `docs/V2-MOTION-MAP.md` §3.5.
 */

import { useLayoutEffect, useRef, type CSSProperties } from "react";

import { useContact } from "@/components/providers/contact-provider";
import { ArrowRight } from "@/components/ui/icons";
import { services } from "@/content/services";
import { ui } from "@/content/ui";
import { EASE, gsap, MEDIA, ScrollTrigger, type MediaConditions } from "@/lib/gsap";

/**
 * Permanencia do ultimo card antes de a cena terminar. Sem esta folga, o
 * ultimo card chegava exatamente no instante em que a cena soltava e nunca
 * era lido parado.
 */
const LAST_CARD_HOLD = 0.6;
/** Rolagem por card, em % da viewport: distancia suficiente para leitura. */
const TRAVEL_PER_CARD = 88;
/** Unidades da timeline: uma por troca de card, mais a permanencia final. */
const STACK_UNITS = services.length - 1 + LAST_CARD_HOLD;
/**
 * Percurso da cena, em % da viewport. UNICA fonte: vai para o CSS como
 * `--stack-travel` (altura da secao) e a timeline o percorre inteiro.
 */
const STACK_TRAVEL = Math.round(STACK_UNITS * TRAVEL_PER_CARD);

/** Folga abaixo do frame para o card ainda nao revelado. */
const OFFSCREEN_GAP = 24;

/**
 * Janela da timeline em que o card `i` ja esta assentado e com o botao
 * descoberto. Com `expo.out` o card chega a ~99% em 0,65 unidade; a partir de
 * `i` o card seguinte comeca a cobri-lo.
 */
const SETTLED_BEFORE = 0.35;
const SETTLED_AFTER = 0.01;

/**
 * Foco por teclado na pilha. Os botoes dos cards cobertos continuam na ordem
 * de Tab (com `inert`, seis servicos ficariam inalcancaveis). Quando o foco
 * entra no card `i` e ele nao esta no ponto de descanso, a rolagem vai ate la
 * sem animacao.
 *
 * O salto acontece no quadro SEGUINTE ao `focusin`: o navegador so rola o
 * foco para a vista depois do evento, e com `scroll-behavior: smooth` no
 * `html` essa rolagem e animada. Um salto feito dentro do evento era desfeito
 * por ela (o card seguinte acabava cobrindo o botao). A rolagem instantanea do
 * quadro seguinte interrompe a animacao nativa e decide a posicao final.
 *
 * A decisao usa a rolagem do momento do evento, antes da rolagem nativa: se o
 * card ja esta assentado, o botao ja esta visivel e o navegador nao rola.
 *
 * So foco `:focus-visible`: Tab e Shift+Tab, e tambem foco programatico que o
 * navegador marque assim depois de uso do teclado (o retorno de foco de um
 * modal, por exemplo) — nesse caso a rolagem vai ao card focado, que e o
 * comportamento desejado. Clique e toque nunca movem a rolagem.
 */
function settleOnKeyboardFocus(
  section: HTMLElement,
  cards: HTMLElement[],
  targetFor: (index: number) => number | null,
  afterJump?: () => void,
): () => void {
  let frame = 0;

  const onFocusIn = (event: FocusEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.matches(":focus-visible")) return;

    const card = target.closest<HTMLElement>("[data-stack-card]");
    const index = card ? cards.indexOf(card) : -1;
    if (index < 0) return;

    const top = targetFor(index);
    cancelAnimationFrame(frame);
    if (top === null) return;

    frame = requestAnimationFrame(() => {
      frame = 0;
      window.scrollTo({ top, behavior: "instant" });
      afterJump?.();
    });
  };

  section.addEventListener("focusin", onFocusIn);

  return () => {
    cancelAnimationFrame(frame);
    section.removeEventListener("focusin", onFocusIn);
  };
}

/**
 * O `revert()` do ramo cinematografico devolvia os cards com
 * `transform: translate(0px, 0px)` inline (os `fromTo` com valor por funcao).
 * Sem efeito visual medido, mas o ramo sticky/fluxo deve comecar limpo: tira
 * do `style` inline so o que o GSAP escreve nos cards. Direto no DOM, fora do
 * contexto do `matchMedia` (um `gsap.set` ali seria revertido de novo). O
 * `z-index` inline do React fica.
 */
function clearCardMotion(cards: HTMLElement[]) {
  for (const card of cards) {
    for (const prop of ["transform", "translate", "rotate", "scale", "--card-light"]) {
      card.style.removeProperty(prop);
    }
  }
}

export function Services() {
  const root = useRef<HTMLElement>(null);
  const { openService } = useContact();

  useLayoutEffect(() => {
    const section = root.current;
    if (!section) return;

    const mm = gsap.matchMedia(section);

    // `landscape` so serve para reavaliar o modo do celular quando a tela
    // gira (a largura continua abaixo de 1024 e `MEDIA` sozinho nao muda).
    mm.add({ ...MEDIA, landscape: "(orientation: landscape)" }, (context) => {
      const { desktop, reduceMotion } = context.conditions as MediaConditions;

      const list = section.querySelector<HTMLElement>("[data-stack-list]");
      const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]", section);

      // Reduced motion e mobile compartilham o fluxo vertical; o mobile apenas
      // recebe o comportamento sticky simplificado, definido em CSS.
      if (reduceMotion) {
        clearCardMotion(cards);
        section.dataset.scene = "flow";
        return;
      }

      if (!list || cards.length === 0) return;

      if (!desktop) {
        clearCardMotion(cards);
        section.dataset.scene = "sticky";

        /**
         * O sticky so vale quando o card mais alto cabe abaixo do ponto em que
         * gruda. No celular deitado (844x390, 740x360) os cards medem 380 a
         * 420 px para ~300 px uteis: o seguinte grudava por cima antes de o
         * botao "Ver detalhes" aparecer. Ai a pilha fica em fluxo (a mesma
         * coluna do movimento reduzido). Medido com o sticky aplicado, antes
         * da pintura; o retrato comum (360x640 em diante) continua sticky.
         */
        const stickyTop = parseFloat(getComputedStyle(cards[0]).top) || 0;
        const tallest = Math.max(...cards.map((card) => card.offsetHeight));
        if (tallest > window.innerHeight - stickyTop) {
          section.dataset.scene = "flow";
          return;
        }

        /**
         * TECLADO NO STICKY (< 1024 px). Cada card gruda em `top` (CSS) e o
         * seguinte so comeca a cobri-lo depois de percorrer o `gap` da lista.
         * O ponto de descanso do card `i` e o instante em que ele acabou de
         * grudar: o anterior ja esta coberto por ele e o seguinte ainda esta
         * um `gap` abaixo. Sem isto, a rolagem nativa do foco centralizava o
         * botao e o card seguinte o cobria (WCAG 2.4.11). Nada visual muda:
         * so a posicao da rolagem.
         */
        const restingTop = (index: number) => {
          const listStyle = getComputedStyle(list);
          const gap = parseFloat(listStyle.rowGap) || 0;
          let natural =
            list.getBoundingClientRect().top +
            window.scrollY +
            (parseFloat(listStyle.paddingTop) || 0);
          for (let k = 0; k < index; k += 1) natural += cards[k].offsetHeight + gap;
          const stickyTop = parseFloat(getComputedStyle(cards[index]).top) || 0;
          const top = Math.ceil(natural - stickyTop);
          return window.scrollY >= top - 1 && window.scrollY <= top + gap ? null : top;
        };

        const disposeFocus = settleOnKeyboardFocus(section, cards, restingTop);
        return () => {
          disposeFocus();
          section.dataset.scene = "flow";
        };
      }

      section.dataset.scene = "cinematic";

      const frame = section.querySelector<HTMLElement>("[data-stack-frame]");
      if (!frame) return;

      /**
       * Distancia que leva um card para baixo do frame, medida na geometria
       * real (o frame e a lista nao recebem transform). Antes era
       * `yPercent: 108` fixo, e o card de maior `z-index` espiava no rodape do
       * frame enquanto os anteriores estavam ativos.
       *
       * Medida UMA vez por refresh (`refreshInit`, antes de qualquer tween
       * regravar valores) e lida do cache pelos seis `fromTo`. Medir dentro
       * de cada `fromTo` intercalava leitura de layout com a escrita de
       * `transform` do card anterior: seis recalculos forcados por refresh.
       * O frame e sticky, mas frame e lista se deslocam juntos: a diferenca
       * nao depende da rolagem.
       */
      let offscreen = 0;
      const measure = () => {
        offscreen =
          frame.getBoundingClientRect().bottom -
          list.getBoundingClientRect().top +
          OFFSCREEN_GAP;
      };
      measure();
      ScrollTrigger.addEventListener("refreshInit", measure);

      gsap.set(cards, { y: 0, yPercent: 0, scale: 1, "--card-light": 1 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          // A secao mede frame + `--stack-travel`: o fim e o proprio fundo.
          end: "bottom bottom",
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });

      // Mantem a timeline com a duracao total, incluindo a permanencia final.
      timeline.to({}, { duration: STACK_UNITS }, 0);

      cards.forEach((card, index) => {
        if (index === 0) return;
        const at = index - 1;

        timeline
          // `fromTo` com render imediato: o estado inicial (fora do frame) ja
          // vale antes da rolagem e e reaplicado a cada refresh.
          .fromTo(card, { y: () => offscreen }, { y: 0, duration: 1, ease: EASE.enter }, at)
          // O anterior recua no MESMO compasso do card que o cobre (e a
          // resposta a entrada, nao uma saida independente). O conteudo
          // continua presente — apenas deixa de ser o foco.
          .to(
            cards[index - 1],
            {
              scale: 0.94,
              yPercent: -3,
              "--card-light": 0.45,
              duration: 1,
              ease: EASE.enter,
            },
            at,
          );
      });

      /**
       * TECLADO NO DESKTOP. O ponto da rolagem em que o card `i` esta
       * assentado sai do `start`/`end` do trigger, nunca de `progress()`:
       * fora da cena o progresso satura em 0 ou 1, e entrar na pilha por Tab
       * vindo do Hero parecia "ja assentado" no card 1.
       */
      const settledTop = (index: number) => {
        const trigger = timeline.scrollTrigger;
        if (!trigger) return null;
        const span = trigger.end - trigger.start;
        const y = window.scrollY;
        const now = ((y - trigger.start) / span) * STACK_UNITS;
        const upper = index === cards.length - 1 ? STACK_UNITS : index + SETTLED_AFTER;
        const inside = y >= trigger.start && y <= trigger.end;
        if (inside && now >= index - SETTLED_BEFORE && now <= upper) return null;
        return trigger.start + span * (index / STACK_UNITS);
      };

      const disposeFocus = settleOnKeyboardFocus(section, cards, settledTop, () => {
        // A timeline chega ao ponto no mesmo quadro, sem esperar o scrub.
        ScrollTrigger.update();
        timeline.scrollTrigger?.getTween()?.progress(1);
      });

      return () => {
        disposeFocus();
        ScrollTrigger.removeEventListener("refreshInit", measure);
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
      style={{ "--stack-travel": `${STACK_TRAVEL}svh` } as CSSProperties}
    >
      <div data-stack-frame className="rt-stack-frame">
        <div className="rt-container rt-stack-inner">
          <header className="rt-stack-header">
            <p className="rt-eyebrow">{ui.services.eyebrow}</p>
            {/* Sem hairline dourada: a faixa de posicionamento, logo acima,
                ja usa a dela, e as duas dividiriam a mesma viewport
                (MASTER §1.2). */}
            <h2 id="services-title" className="rt-section-title mt-4">
              {ui.services.title}
            </h2>
          </header>

          <ul data-stack-list className="rt-stack-list">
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
