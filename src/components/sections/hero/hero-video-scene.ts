/**
 * Camada de video do Hero.
 *
 * ISOLADO DE PROPOSITO: nenhuma linha aqui toca em texto, palco ou CTA.
 *
 * Esta cena NAO tem ScrollTrigger proprio. `hero.tsx` cria a timeline
 * normalizada (0 a 1) e esta funcao apenas acrescenta a ela uma tween de
 * progresso do video. Uma unica fonte de progresso para texto e video.
 *
 * CARGA EM DUAS ETAPAS
 *   1. Ao montar: a `src` da variante com `preload="none"`. NENHUM byte do
 *      video e pedido — o poster do primeiro quadro ja esta pintado pelo CSS,
 *      e a duracao so e necessaria quando houver rolagem. (`preload=
 *      "metadata"` foi medido e descartado: o Chrome nao para nos metadados,
 *      bufferiza ate `canplaythrough` — ~1 MB da variante mobile em Slow 4G
 *      antes de qualquer toque.)
 *   2. Na primeira interacao (toque, ponteiro, roda, tecla ou rolagem) ou
 *      quando o navegador fica ocioso (2,5 s depois do `load`, via
 *      `requestIdleCallback`, com timeout): `preload="auto"` (e `load()` se o
 *      motor nao reagir ao atributo), e o buffer completo comeca (metadados
 *      primeiro: `faststart`). Com `saveData` ligado, so a interacao
 *      promove.
 *
 * BUSCA SEM FILA
 *   A tween nao escreve `currentTime` direto. Ela escreve um alvo; se o video
 *   ainda esta buscando (`video.seeking`), o alvo fica pendente e so o MAIS
 *   RECENTE e aplicado no `seeked`. Sem isso, cada tick da rolagem empilhava
 *   uma busca nova sobre a anterior e o decodificador nunca alcancava.
 *
 * FALHA
 *   `error`, `stalled` sem recuperacao e metadados ou primeiro quadro que
 *   nunca chegam levam ao mesmo fim: `data-hero-media="failed"`, a `src` sai,
 *   o poster sai e a composicao CSS volta inteira. Sem nova tentativa. A
 *   narrativa de texto segue na mesma timeline, sem o video.
 *
 * CUSTO ESCONDIDO
 *   Enquanto o video tem quadro decodificado, a secao recebe
 *   `data-hero-frames` e o CSS tira a composicao abstrata da
 *   renderizacao (ela fica inteira por baixo de uma camada opaca).
 */

import { heroScrollNarrative } from "@/config/assets";
import { gsap } from "@/lib/gsap";

/** Margem para nao encostar no fim exato e cair em quadro vazio. */
const TAIL_SAFETY = 0.05;
/** Meio quadro a 24 fps: abaixo disso uma nova busca nao muda a imagem. */
const SEEK_EPSILON = 1 / 48;
/** Depois da carga pedida, sem `loadedmetadata` ate aqui: indisponivel. */
const METADATA_TIMEOUT = 10_000;
/** Depois da carga completa pedida, prazo para o primeiro quadro. */
const FIRST_FRAME_TIMEOUT = 12_000;
/** Depois de um `stalled` sem quadro, prazo para algum byte novo chegar. */
const STALL_GRACE = 6_000;
/**
 * Respiro depois do `load` antes de procurar ocio: quem abre o link e sai em
 * poucos segundos sem tocar na tela nao paga os megabytes do video, e o
 * buffer nao disputa banda com o que a primeira tela ainda pede.
 */
const IDLE_DELAY = 2_500;
/** Ociosidade maxima esperada, depois do respiro, antes de promover a carga. */
const IDLE_TIMEOUT = 3_000;

const INTERACTION_EVENTS = ["pointerdown", "touchstart", "wheel", "keydown", "scroll"] as const;

type SceneOptions = {
  /** `true` no desktop e no tablet em paisagem: variante 1280x720. */
  desktop: boolean;
  /** Fracao do progresso em que o video percorre do inicio ao ultimo quadro. */
  videoSpan: number;
};

type NetworkInformationLike = { saveData?: boolean };

/**
 * Prepara a camada de video e devolve a limpeza — que remove APENAS o que esta
 * cena criou.
 */
export function createHeroVideoScene(
  section: HTMLElement,
  timeline: gsap.core.Timeline,
  options: SceneOptions,
): () => void {
  const media = section.querySelector<HTMLElement>("[data-hero-media]");
  const video = section.querySelector<HTMLVideoElement>("[data-hero-video]");

  if (!media || !video) return () => {};

  const variant = options.desktop ? "desktop" : "mobile";
  const size = heroScrollNarrative.size[variant];

  let disposed = false;
  let failed = false;
  let hasFrames = false;
  let upgraded = false;
  let pendingTime: number | null = null;
  let tween: gsap.core.Tween | null = null;

  const timers = new Set<number>();
  let idleHandle: number | null = null;
  const cleanups: Array<() => void> = [];

  const listen = (
    target: EventTarget,
    type: string,
    handler: EventListener,
    listenerOptions?: AddEventListenerOptions,
  ) => {
    target.addEventListener(type, handler, listenerOptions);
    cleanups.push(() => target.removeEventListener(type, handler, listenerOptions));
  };

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };

  const clear = (id: number | null) => {
    if (id === null) return;
    window.clearTimeout(id);
    timers.delete(id);
  };

  // ---------------------------------------------------------------------
  // Busca com guarda de `seeking`
  // ---------------------------------------------------------------------

  const applyPending = () => {
    if (disposed || failed || pendingTime === null || video.seeking) return;
    const target = pendingTime;
    pendingTime = null;
    if (Math.abs(video.currentTime - target) < SEEK_EPSILON) return;
    video.currentTime = target;
  };

  const requestTime = (time: number) => {
    pendingTime = time;
    applyPending();
  };

  // ---------------------------------------------------------------------
  // Falha: volta para a composicao CSS, sem nova tentativa
  // ---------------------------------------------------------------------

  let stallTimer: number | null = null;
  let frameTimer: number | null = null;
  let metadataTimer: number | null = null;

  const releaseLoading = () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers.clear();
    if (idleHandle !== null && "cancelIdleCallback" in window) {
      window.cancelIdleCallback(idleHandle);
    }
    idleHandle = null;
    cleanups.splice(0).forEach((cleanup) => cleanup());
  };

  const fail = () => {
    if (failed || disposed) return;
    failed = true;
    pendingTime = null;
    releaseLoading();
    tween?.kill();
    tween = null;
    delete section.dataset.heroFrames;
    media.dataset.heroMedia = "failed";
    // Interrompe qualquer download. Sem `src`, `load()` nao dispara erro.
    video.removeAttribute("src");
    video.load();
  };

  // ---------------------------------------------------------------------
  // Primeiro quadro: so entao a composicao CSS sai da renderizacao
  // ---------------------------------------------------------------------

  const markFrames = () => {
    if (hasFrames || failed || disposed) return;
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    hasFrames = true;
    clear(stallTimer);
    clear(frameTimer);
    stallTimer = null;
    frameTimer = null;
    section.dataset.heroFrames = "";
  };

  // ---------------------------------------------------------------------
  // Carga completa: primeira interacao ou ocio depois do `load`
  // ---------------------------------------------------------------------

  const removeInteractionListeners: Array<() => void> = [];

  const upgrade = () => {
    if (upgraded || failed || disposed) return;
    upgraded = true;
    removeInteractionListeners.splice(0).forEach((remove) => remove());
    if (idleHandle !== null && "cancelIdleCallback" in window) {
      window.cancelIdleCallback(idleHandle);
    }
    idleHandle = null;

    // A troca do atributo ja retoma o carregamento no Chrome. Se depois de
    // uma volta do loop o elemento ainda nao estiver carregando nada (motor
    // que nao reage ao atributo), `load()` inicia — chamar sempre geraria
    // uma requisicao cancelada a mais.
    video.preload = "auto";
    later(() => {
      if (
        video.readyState === HTMLMediaElement.HAVE_NOTHING &&
        video.networkState !== HTMLMediaElement.NETWORK_LOADING
      ) {
        video.load();
      }
    }, 0);

    metadataTimer = later(() => {
      if (video.readyState < HTMLMediaElement.HAVE_METADATA) fail();
    }, METADATA_TIMEOUT);

    if (!hasFrames) {
      frameTimer = later(() => {
        if (!hasFrames) fail();
      }, FIRST_FRAME_TIMEOUT);
    }
  };

  INTERACTION_EVENTS.forEach((type) => {
    const listenerOptions: AddEventListenerOptions = {
      passive: true,
      capture: true,
      once: true,
    };
    const handler = () => upgrade();
    window.addEventListener(type, handler, listenerOptions);
    removeInteractionListeners.push(() =>
      window.removeEventListener(type, handler, listenerOptions),
    );
  });
  cleanups.push(() => removeInteractionListeners.splice(0).forEach((remove) => remove()));

  const connection = (navigator as Navigator & { connection?: NetworkInformationLike })
    .connection;
  const saveData = connection?.saveData === true;

  const scheduleIdle = () => {
    if (saveData || upgraded || failed || disposed) return;
    if ("requestIdleCallback" in window) {
      idleHandle = window.requestIdleCallback(
        () => {
          idleHandle = null;
          upgrade();
        },
        { timeout: IDLE_TIMEOUT },
      );
    } else {
      later(upgrade, IDLE_TIMEOUT);
    }
  };

  const afterLoad = () => later(scheduleIdle, IDLE_DELAY);

  if (document.readyState === "complete") {
    afterLoad();
  } else {
    listen(window, "load", afterLoad, { once: true });
  }

  // ---------------------------------------------------------------------
  // Tween de progresso na timeline compartilhada
  // ---------------------------------------------------------------------

  const proxy = { progress: 0 };

  const attach = () => {
    if (disposed || failed || tween) return;
    if (!Number.isFinite(video.duration) || video.duration <= 0) {
      fail();
      return;
    }

    // Garante que nada esteja tocando por conta propria.
    video.pause();

    const endTime = Math.max(0, video.duration - TAIL_SAFETY);

    tween = gsap.fromTo(
      proxy,
      { progress: 0 },
      {
        progress: 1,
        ease: "none",
        duration: options.videoSpan,
        immediateRender: false,
        onUpdate: () => requestTime(proxy.progress * endTime),
      },
    );
    timeline.add(tween, 0);

    // Os metadados podem chegar depois de o visitante ja ter rolado: leva o
    // video ao ponto atual da narrativa uma unica vez, sem remedir a pagina.
    const current = gsap.utils.clamp(0, 1, timeline.time() / options.videoSpan);
    if (current > 0) requestTime(current * endTime);
  };

  // ---------------------------------------------------------------------
  // Eventos do elemento
  // ---------------------------------------------------------------------

  listen(video, "loadedmetadata", () => {
    clear(metadataTimer);
    attach();
  });
  listen(video, "loadeddata", markFrames);
  listen(video, "seeked", () => {
    markFrames();
    applyPending();
  });
  listen(video, "error", fail);
  listen(video, "stalled", () => {
    // Depois do primeiro quadro, um `stalled` so atrasa buscas: o ultimo
    // quadro decodificado continua na tela. Antes dele, a tela ficaria
    // presa no poster — da um prazo e cai para a composicao CSS.
    if (hasFrames || stallTimer !== null) return;
    stallTimer = later(() => {
      stallTimer = null;
      if (!hasFrames) fail();
    }, STALL_GRACE);
  });
  listen(video, "progress", () => {
    clear(stallTimer);
    stallTimer = null;
  });

  // ---------------------------------------------------------------------
  // Fonte: uma unica variante, ainda sem nenhum byte pedido
  // ---------------------------------------------------------------------

  media.dataset.heroMedia = "video";
  // Medidas explicitas da variante escolhida, antes de qualquer byte chegar.
  video.width = size.width;
  video.height = size.height;
  video.preload = "none";
  video.src = heroScrollNarrative[variant];

  if (video.readyState >= HTMLMediaElement.HAVE_METADATA) attach();

  return () => {
    disposed = true;
    pendingTime = null;
    releaseLoading();
    tween?.kill();
    tween = null;
    delete section.dataset.heroFrames;
    media.dataset.heroMedia = "idle";
    // Interrompe qualquer download em andamento ao desmontar.
    video.preload = "none";
    video.removeAttribute("src");
    video.load();
  };
}
