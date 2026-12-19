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
 *   - desktop e celular: `position: sticky` no wrapper estavel
 *     (`[data-hero-frame]`), SEM pin. A secao reserva em CSS so o percurso da
 *     narrativa (`heroTravel()`); o ScrollTrigger apenas calcula o progresso.
 *     Desde a Fase 5 o desktop tambem e sticky: o pin do GSAP trocava a
 *     moldura de `relative` para `fixed` no meio do documento (layout shift),
 *     e a saida antiga subia o palco por tween com scrub, que atrasava contra
 *     a rolagem nativa da secao seguinte e a deixava cobrir a CTA em rolagem
 *     rapida;
 *   - movimento reduzido: composicao estatica em fluxo, sem scrub e sem video.
 *
 * Regra critica: a moldura grudada NUNCA e animada. Todos os transforms
 * acontecem em filhos internos.
 *
 * PRIMEIRA PINTURA = ESTADO INICIAL DO GSAP. O servidor entrega
 * `data-scene="flow"` (sem JavaScript, o Hero e legivel em fluxo). Um script
 * inline, PRIMEIRO filho da secao, roda durante o parse — antes de qualquer
 * filho ser pintado — e, sem movimento reduzido, troca para `cinematic` ou
 * `cinematic-sticky` com as MESMAS media queries de `MEDIA` (no celular
 * deitado, `SHORT_LANDSCAPE`, fica no `flow`: o palco fixo nao cabe na
 * altura e a faixa de CTA ficava abaixo da dobra). O CSS ja pinta
 * so o primeiro momento, exatamente como a timeline comeca; a hidratacao
 * apenas assume a cena, sem salto. Se o JavaScript nunca hidratar (bundle
 * falhou), o proprio script volta para `flow` alguns segundos depois do
 * `load`, e o conteudo completo fica legivel.
 *
 * ORDEM DO DOM = ORDEM DE LEITURA NO `flow`: linha de valor → 1o momento →
 * faixa de CTA → momentos 2 a 6. Nas cenas o palco e um grid com areas
 * nomeadas e todos os momentos dividem a area `copy`: no celular ela fica
 * entre `value` e `cta`; no desktop fica acima das duas, e momento, linha de
 * valor e CTA formam um bloco so no canto inferior esquerdo (Fase 5, K1).
 *
 * Mapa completo em `docs/V2-MOTION-MAP.md` §3.2.
 */

import { useLayoutEffect, useRef, type CSSProperties } from "react";

import { useContact } from "@/components/providers/contact-provider";
import { ArrowDown, ArrowRight } from "@/components/ui/icons";
import { InlineScript } from "@/components/ui/inline-script";
import { company } from "@/content/site";
import { heroBeats, heroValueLine, type HeroBeat } from "@/content/narrative";
import { ui } from "@/content/ui";
import {
  EASE,
  gsap,
  MEDIA,
  ScrollTrigger,
  refreshAfterFonts,
  SHORT_LANDSCAPE,
  type MediaConditions,
} from "@/lib/gsap";

import { HeroBackdrop } from "./hero-backdrop";
import { HeroVideoBackdrop } from "./hero-video-backdrop";
import { createHeroVideoScene } from "./hero-video-scene";

/**
 * Prazo, depois do `load`, para a hidratacao assumir a cena. Passado isso sem
 * React, o script de boot devolve o Hero ao `flow` (todo o conteudo legivel)
 * e marca `data-hero-boot-expired`: se a hidratacao chegar depois, ela mantem
 * o `flow` nesta visita, em vez de trocar a cena sob quem ja esta lendo.
 * A hidratacao marca `data-hero-owned` e tira `data-hero-boot` assim que
 * assume, e o failsafe nao age mais. A altura da cena nao depende disso: vem
 * do CSS desde a primeira pintura.
 * Folgado de proposito: no pior caso medido (Slow 4G, CPU 6x) a hidratacao
 * chega ~1,5 s depois do `load`.
 */
const BOOT_FALLBACK_MS = 8000;

/**
 * Roda durante o parse, com a secao como `parentNode`. Usa as mesmas
 * condicoes de `MEDIA` que o `gsap.matchMedia()` usa depois — a cena pintada
 * antes e depois da hidratacao e sempre a mesma.
 */
const HERO_BOOT_SCRIPT =
  "(function(){try{" +
  "var s=document.currentScript&&document.currentScript.parentNode;" +
  "if(!s||!window.matchMedia)return;" +
  "var m=function(q){return window.matchMedia(q).matches};" +
  `if(m(${JSON.stringify(MEDIA.desktop)}))s.setAttribute("data-scene","cinematic");` +
  `else if(m(${JSON.stringify(MEDIA.mobile)})&&!m(${JSON.stringify(SHORT_LANDSCAPE)}))s.setAttribute("data-scene","cinematic-sticky");` +
  "else return;" +
  's.setAttribute("data-hero-boot","");' +
  'var r=function(){if(s.hasAttribute("data-hero-owned")||!s.hasAttribute("data-hero-boot"))return;' +
  's.removeAttribute("data-hero-boot");s.setAttribute("data-hero-boot-expired","");s.setAttribute("data-scene","flow")};' +
  `var a=function(){setTimeout(r,${BOOT_FALLBACK_MS})};` +
  'if(document.readyState==="complete")a();else window.addEventListener("load",a,{once:true});' +
  "}catch(e){}})();";

/** Um momento do Hero. Fora do componente porque aparece em dois pontos do DOM. */
function HeroBeatBlock({ beat, index }: { beat: HeroBeat; index: number }) {
  const isSignature = index === heroBeats.length - 1;
  const length = beatLength(beat.lines);

  return (
    <div
      data-hero-beat
      data-beat-id={beat.id}
      data-beat-align={beat.align}
      data-beat-tone={beat.tone}
      data-beat-lead={index === 0 ? "" : undefined}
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
        <p className="mb-5 overflow-hidden">
          <span
            data-hero-line
            className="block font-[family-name:var(--font-mono)] text-[0.8125rem] tracking-[0.24em] text-[var(--color-champagne)] uppercase"
          >
            {company.name}
          </span>
        </p>
      ) : null}

      {/* Momentos narrativos, inclusive a assinatura, sao paragrafos, nao
          titulos: seis headings de frase corrida poluiriam o outline do
          documento e a navegacao por titulos. O H1 e a linha de valor. */}
      <p className="rt-hero-copy" data-beat-length={length}>
        {beat.lines.map((line) => (
          <span key={line} className="block overflow-hidden">
            <span data-hero-line className="block">
              {/* Espaco final: sem ele o textContent cola as linhas. */}
              {line}{" "}
            </span>
          </span>
        ))}
      </p>
    </div>
  );
}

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
   0.930            o sticky solta: a moldura passa a rolar com a pagina e
                    "O que muda" vem logo abaixo dela, em fluxo
   0.930 .. fim     saida (EXIT_TRAVEL de rolagem DEPOIS da soltura, ~0.22
                    no desktop e ~0.31 no celular): a moldura sobe 1:1 com
                    a rolagem nativa, o palco apaga por opacidade e o fundo
                    converge para a cor da secao seguinte.

   A narrativa (0 .. 0.930) ocupa a mesma rolagem de antes. A unidade da
   timeline vale UNIT_TRAVEL; a saida e somada a ela.

   O antigo mapa gastava 25% do percurso com o palco ja em opacidade 0 e o
   video congelado no ultimo quadro — era o intervalo vazio antes de
   "O que muda". Na Fase 5, a saida curta antes da soltura ainda deixava a
   moldura vazia (cerca de uma tela) rolar para fora antes do titulo
   seguinte. Agora a saida acontece enquanto a moldura ja esta saindo, com o
   palco ainda visivel, e o titulo seguinte chega ao terco de cima da tela
   quando ela termina.
   -------------------------------------------------------------------------- */

/** Fatia de progresso de cada momento textual. */
const BEAT_STEP = 0.144;
/** Progresso em que o indicador de projetos entra. */
const HINT_AT = 0.75;
/** Fracao em que o video alcanca o ultimo quadro e passa a segurar. */
const VIDEO_SPAN = 0.93;
/** Inicio da saida da cena. */
const EXIT_START = 0.93;

/**
 * Rolagem por unidade da timeline, em % da viewport, no desktop e no celular.
 * Mantem o ritmo aprovado da narrativa.
 */
const UNIT_TRAVEL = { desktop: 300, mobile: 210 } as const;
/**
 * Rolagem da saida, em % da viewport, contada a partir da soltura do sticky:
 * e o quanto a moldura ja subiu quando o palco termina de apagar.
 */
const EXIT_TRAVEL = 65;

type HeroMode = keyof typeof UNIT_TRAVEL;

/** Duracao da saida em unidades da timeline. */
function exitSpan(mode: HeroMode): number {
  return EXIT_TRAVEL / UNIT_TRAVEL[mode];
}

/**
 * Percurso da narrativa com a moldura grudada, em % da viewport. UNICA fonte:
 * vai para o CSS como `--hero-travel-desktop` / `--hero-travel-mobile` (a
 * altura da secao e moldura + percurso, desde a primeira pintura) e o
 * ScrollTrigger mede o fim pela propria secao. A saida nao entra aqui: ela
 * corre depois da soltura, com a moldura ja rolando.
 */
function heroTravel(mode: HeroMode): number {
  return Math.round(EXIT_START * UNIT_TRAVEL[mode] * 10) / 10;
}

/** Custom properties da secao, escritas no HTML (mesmas antes e depois da hidratacao). */
const HERO_STYLE = {
  "--hero-travel-desktop": `${heroTravel("desktop")}svh`,
  "--hero-travel-mobile": `${heroTravel("mobile")}svh`,
} as CSSProperties;

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const { openForm } = useContact();

  useLayoutEffect(() => {
    const section = root.current;
    if (!section) return;

    /**
     * O failsafe do boot ja devolveu o Hero ao `flow` (hidratacao mais de 8 s
     * depois do `load`)? Entao o `flow` fica nesta visita: trocar para a cena
     * cinematografica agora moveria o conteudo sob quem ja rolou e esta lendo.
     * Lido antes de marcar a posse, que desliga o failsafe.
     */
    const bootExpired = section.hasAttribute("data-hero-boot-expired");
    // A hidratacao assume a cena: com `data-hero-owned` e sem
    // `data-hero-boot`, o script de boot nao volta mais ao `flow`. O atributo
    // de boot nao reserva altura nenhuma (a altura da cena vem do CSS desde a
    // primeira pintura), entao sai aqui mesmo.
    section.dataset.heroOwned = "";
    delete section.dataset.heroBoot;

    const cancelRefresh = refreshAfterFonts();
    const mm = gsap.matchMedia(section);

    mm.add({ ...MEDIA, shortLandscape: SHORT_LANDSCAPE }, (context) => {
      const { desktop, reduceMotion, shortLandscape } =
        context.conditions as MediaConditions & {
          shortLandscape: boolean;
        };

      /** Nos da virada: opacidade fria no `style`, quente no atributo. */
      const heatNodes = gsap.utils.toArray<HTMLElement>("[data-hero-heat]", section);
      const warmOpacity = (node: HTMLElement) => Number(node.dataset.heroHeat ?? 1);

      // ---------------------------------------------------------------
      // Movimento reduzido: variante projetada. Sem pin, sem sticky, sem
      // scrub e sem video — os seis momentos permanecem em fluxo vertical,
      // na ordem do DOM, com a atmosfera ja no estado final. O ultimo
      // quadro (still) vem do CSS, so sob `prefers-reduced-motion`.
      // ---------------------------------------------------------------
      if (reduceMotion) {
        section.dataset.scene = "flow";
        heatNodes.forEach((node) => gsap.set(node, { opacity: warmOpacity(node) }));

        const media = section.querySelector<HTMLElement>("[data-hero-media]");
        if (media) media.dataset.heroMedia = "static";
        return;
      }

      // Failsafe expirado: o mesmo `flow` que o script pintou, sem video
      // (o elemento de video segue sem `src`) e sem scrub.
      if (bootExpired) {
        section.dataset.scene = "flow";
        return;
      }

      // Celular deitado: o mesmo `flow` que o script de boot pintou, sem video
      // e sem scrub. A faixa de CTA vem logo depois do 1o momento, na rolagem
      // nativa, em vez de ficar abaixo da dobra durante toda a narrativa.
      if (!desktop && shortLandscape) {
        section.dataset.scene = "flow";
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
      const mode: HeroMode = desktop ? "desktop" : "mobile";
      const EXIT_SPAN = exitSpan(mode);

      // Estado inicial: apenas o primeiro momento visivel (o mesmo que o CSS
      // ja pinta antes da hidratacao). UMA chamada por propriedade, para
      // todos os alvos: o GSAP le todos os estilos e so depois escreve.
      // Um `set`/`fromTo` com render imediato por momento intercalava
      // leitura e escrita, e cada leitura forcava um recalculo de estilo
      // (~75 ms do Hero na hidratacao, com CPU 4x).
      const laterBeats = beats.slice(1);
      const laterLines = laterBeats.flatMap((beat) =>
        gsap.utils.toArray<HTMLElement>("[data-hero-line]", beat),
      );
      //
      // Momentos: SO `opacity` (sem `visibility`/`autoAlpha`), para a
      // narrativa inteira ficar na arvore de acessibilidade desde a carga. Como os
      // momentos dividem a mesma celula, `pointer-events` acompanha a
      // opacidade: so o momento ativo recebe ponteiro e selecao.
      gsap.set(beats[0], { opacity: 1, pointerEvents: "auto" });
      gsap.set(laterBeats, { opacity: 0, pointerEvents: "none" });
      gsap.set(laterLines, { yPercent: travel });
      if (exitVeil) gsap.set(exitVeil, { opacity: 0 });

      // ---------------------------------------------------------------
      // A UNICA timeline. 1 unidade = UNIT_TRAVEL de rolagem; a narrativa
      // vai ate EXIT_START e a saida soma EXIT_SPAN.
      // ---------------------------------------------------------------
      const timeline = gsap.timeline({ paused: true });
      // Fixa a duracao total (narrativa + saida) para que a tween de video
      // possa entrar depois dos metadados sem reescalar o que ja foi
      // posicionado.
      timeline.to({}, { duration: EXIT_START + EXIT_SPAN }, 0);

      // Momentos textuais — mesmo ritmo e mesmo easing de antes, apenas
      // reescalados para a fatia normalizada.
      beats.forEach((beat, index) => {
        const lines = gsap.utils.toArray<HTMLElement>("[data-hero-line]", beat);
        const start = index * U;
        const isFirst = index === 0;
        const isLast = index === beats.length - 1;

        timeline.addLabel(beat.dataset.beatId ?? `beat-${index}`, start);

        // Entrada: as linhas ja estao em `yPercent: travel` (set acima). O
        // `from` continua explicito (imune ao `invalidateOnRefresh`), mas sem
        // o render imediato por momento.
        if (!isFirst) {
          timeline
            .set(beat, { pointerEvents: "auto" }, start)
            .to(beat, { opacity: 1, duration: 0.22 * U, ease: "none" }, start)
            .fromTo(
              lines,
              { yPercent: travel },
              {
                yPercent: 0,
                duration: 0.38 * U,
                stagger: 0.05 * U,
                ease: EASE.enter,
                immediateRender: false,
              },
              start,
            );
        }

        // Saida ~0.7x da entrada. O ultimo momento permanece ate a saida da cena.
        if (!isLast) {
          timeline
            .set(beat, { pointerEvents: "none" }, start + 0.72 * U)
            .to(beat, { opacity: 0, duration: 0.18 * U, ease: "none" }, start + 0.72 * U)
            .to(
              lines,
              {
                yPercent: -46,
                duration: 0.26 * U,
                stagger: 0.03 * U,
                // Saida dentro de scrub = `EASE.swap` (MASTER §6,
                // `--ease-inout`). Com `expo.in` as linhas quase nao se
                // moviam enquanto visiveis; com `expo.inOut` o deslocamento
                // virava um tranco de ~24 px de rolagem.
                ease: EASE.swap,
              },
              start + 0.72 * U,
            );
        }
      });

      // A virada: a Ramos entra e a cena esquenta. So `opacity`, e so nos
      // nos que mudam — nada herdado pela subarvore da secao.
      const turnIndex = Math.max(
        0,
        heroBeats.findIndex((beat) => beat.tone === "turn"),
      );
      heatNodes.forEach((node) => {
        timeline.to(
          node,
          { opacity: warmOpacity(node), duration: 0.9 * U, ease: "none" },
          (turnIndex - 0.25) * U,
        );
      });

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
        timeline.to(scrollHint, { autoAlpha: 1, duration: 0.3 * U, ease: EASE.enter }, HINT_AT);
      }

      // ---------------------------------------------------------------
      // SAIDA — EXIT_TRAVEL de rolagem DEPOIS da soltura do sticky.
      //
      // Nada aqui move o palco: a moldura sai rolando com a pagina, 1:1 com
      // a rolagem nativa, e "O que muda" vem logo abaixo dela, em fluxo. Os
      // dois andam juntos no compositor, entao a secao seguinte nunca cobre o
      // palco, em qualquer velocidade (antes o palco subia por tween com
      // scrub e ficava ~0,3 s atrasado contra a "cortina"). Atraso de
      // opacidade nao sobrepoe nada, entao opacidade e veu seguem no scrub.
      // ---------------------------------------------------------------
      //
      // O palco some so por `opacity` (o `h1` continua na arvore de
      // acessibilidade depois que a cena passa), na segunda metade da
      // saida, com `EASE.sceneExit` (`expo.in`, excecao registrada em
      // `src/lib/gsap.ts`): segue legivel enquanto sobe e apaga no fim
      // (~100 px de rolagem entre 90% e 10% de opacidade, sem estalo). E a
      // saida da cena inteira, nao uma troca: uma curva `inOut` apagaria o
      // palco com a moldura ainda no meio da tela e abriria uma faixa vazia
      // acima do titulo seguinte. So a faixa da CTA ganha `visibility:
      // hidden` (um botao invisivel nao pode seguir na ordem de Tab): o corte
      // fica em 99,5% da saida, com o palco em ~7% de opacidade (RR-1: a CTA
      // nunca some com o palco ainda visivel). O ultimo momento deixa de
      // receber ponteiro.
      const ctaBand = section.querySelector<HTMLElement>("[data-hero-cta]");
      const lastBeat = beats[beats.length - 1];
      timeline
        .to(
          stage,
          { opacity: 0, duration: EXIT_SPAN * 0.5, ease: EASE.sceneExit },
          EXIT_START + EXIT_SPAN * 0.5,
        )
        .set(lastBeat, { pointerEvents: "none" }, EXIT_START);
      if (ctaBand) {
        timeline.set(ctaBand, { visibility: "hidden" }, EXIT_START + EXIT_SPAN * 0.995);
      }

      // O veu converge o fundo para `navy-900`, a cor com que "O que muda"
      // comeca. Fica abaixo do palco (CSS), entao nao apaga a CTA.
      if (exitVeil) {
        timeline.to(exitVeil, { opacity: 1, duration: EXIT_SPAN, ease: "none" }, EXIT_START);
      }

      // O fio dourado da composicao (MASTER §1.2: um dourado por viewport)
      // apaga logo no inicio da saida, antes de a hairline dourada de
      // "O que muda" entrar na tela. Sem isto, quando o video nao pinta
      // (falha, `saveData`, antes do primeiro quadro), os dois dividiam a
      // viewport durante a saida.
      const goldThread = section.querySelector<HTMLElement>("[data-hero-gold]");
      if (goldThread) {
        timeline.to(
          goldThread,
          { opacity: 0, duration: EXIT_SPAN * 0.25, ease: "none" },
          EXIT_START,
        );
      }

      // ---------------------------------------------------------------
      // O UNICO ScrollTrigger da secao. So calcula progresso: a altura da
      // secao (moldura + `heroTravel()`, no CSS) define a narrativa, e o fim
      // passa da soltura pelo comprimento da saida.
      // ---------------------------------------------------------------
      const scrollTrigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `bottom+=${(EXIT_TRAVEL / 100) * window.innerHeight} bottom`,
        scrub: 0.3,
        animation: timeline,
        invalidateOnRefresh: true,
      });

      // Camada de video. Entra na MESMA timeline — nao cria trigger proprio,
      // e a chegada dos metadados nao remede a pagina (a tween nao muda o
      // inicio nem o fim do trigger; a cena leva o video ao ponto atual).
      const disposeVideo = createHeroVideoScene(section, timeline, {
        desktop,
        videoSpan: VIDEO_SPAN,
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
      delete section.dataset.heroOwned;
    };
  }, []);

  const [leadBeat, ...laterBeats] = heroBeats;

  return (
    <section
      ref={root}
      id="inicio"
      data-hero=""
      data-scene="flow"
      className="rt-hero"
      aria-label={ui.hero.regionLabel}
      style={HERO_STYLE}
      // O script de boot troca `data-scene` antes da hidratacao; o DOM vence.
      suppressHydrationWarning
    >
      {/* PRIMEIRO filho: roda antes de qualquer conteudo da secao ser
          pintado. Ver o comentario do topo e `HERO_BOOT_SCRIPT`. */}
      <InlineScript html={HERO_BOOT_SCRIPT} />

      <div data-hero-frame className="rt-hero-frame">
        {/* Composicao CSS: primeira pintura e fallback se o video falhar. */}
        <HeroBackdrop />

        {/* Narrativa em video, percorrida pela mesma timeline dos textos. */}
        <HeroVideoBackdrop />

        <div data-hero-stage className="rt-hero-stage">
          {/* Proposta de valor (D6): primeira no DOM. No `flow` e no celular
              tambem e a primeira no visual; no desktop fica logo acima da
              faixa de CTA, em bloco com o momento ativo. Fora da timeline — so sai junto com o palco, na saida
              da cena. E o H1 da pagina (Fase 3, SEO): diz o que a Ramos faz,
              com os termos que o visitante procura, e esta legivel desde a
              primeira tela em qualquer modo. O corpo visual continua o da
              linha de valor; o momento de assinatura virou paragrafo. */}
          <h1 className="rt-hero-value">{heroValueLine}</h1>

          {/* 1o momento logo apos a linha de valor. Area `copy` no grid. */}
          <HeroBeatBlock beat={leadBeat} index={0} />

          {/* Faixa de CTA: area `cta` do grid no cinematic (regiao propria e
              estavel, nenhuma frase cruza com ela); no `flow`, logo depois
              do 1o momento, para caber na primeira tela. A CTA fica visivel
              desde a primeira tela; o indicador reserva altura mesmo
              invisivel, entao nada salta quando ele entra. */}
          <div data-hero-cta className="rt-hero-cta">
            <button
              type="button"
              onClick={(event) => openForm(undefined, { returnFocus: event.currentTarget })}
              className="rt-btn rt-btn-primary"
            >
              {ui.hero.cta}
              <ArrowRight size={18} />
            </button>

            {/* Link real para o portfolio (Fase 5): parecia link e nao era.
                O nome acessivel e o proprio texto; a seta e decorativa. No
                cinematic entra em HINT_AT por `autoAlpha` (antes disso esta
                `visibility: hidden` e fora da ordem de Tab); no `flow` fica
                sempre visivel. O id e o da secao em `portfolio.tsx`. */}
            <a href="#projetos" data-hero-scrollhint className="rt-hero-scrollhint">
              <span>{ui.hero.scrollHint}</span>
              <ArrowDown size={16} data-ambient-motion className="rt-hero-scrollhint-arrow" />
            </a>
          </div>

          {/* Momentos 2 a 6, depois da CTA no DOM. No cinematic dividem a
              area `copy` com o 1o momento e alternam no tempo. */}
          {laterBeats.map((beat, offset) => (
            <HeroBeatBlock key={beat.id} beat={beat} index={offset + 1} />
          ))}
        </div>

        {/* Veu de saida: converge para a cor da secao seguinte durante a
            saida (`EXIT_SPAN`, depois da soltura), de modo que a entrega nao
            mostre costura nem fundo anterior. Fica abaixo do palco. */}
        <span data-hero-exit className="rt-hero-exit" aria-hidden />

        <p data-hero-cue className="rt-hero-cue" aria-hidden>
          <ArrowDown size={18} />
          <span>{ui.hero.scrollCue}</span>
        </p>
      </div>
    </section>
  );
}
