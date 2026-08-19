/**
 * Controle da camada de video do Hero.
 *
 * ISOLADO DE PROPOSITO: nenhuma linha aqui toca em texto, palco, CTA ou
 * qualquer tween da narrativa textual. `hero.tsx` apenas chama `createHeroVideoScene`
 * e guarda a funcao de limpeza devolvida.
 *
 * O video NAO compartilha o scrub dos textos. Ele usa um ScrollTrigger proprio,
 * ancorado exatamente nas mesmas coordenadas de scroll do trigger existente
 * (`start`/`end` lidos dele, ja resolvidos em pixels), porem SEM pin e com um
 * scrub bem mais curto — o seeking precisa colar na barra de rolagem, enquanto
 * o texto mantem o amortecimento aprovado. Como as coordenadas sao lidas do
 * trigger original e o refresh acontece depois dele (`refreshPriority: -1`),
 * nao ha disputa nem divergencia de geometria.
 */

import { heroScrollVideos } from "@/config/assets";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/** Faixas de progresso da narrativa, como fracao de 0 a 1 da secao. */
const MAP = {
  /** Fragmentacao percorre de 0 ate aqui. */
  fragmentationEnd: 0.45,
  /** Janela da dissolucao. */
  dissolveStart: 0.45,
  dissolveEnd: 0.55,
  /** Sistema Organizado percorre daqui ate 1. */
  organizedStart: 0.55,
} as const;

/** Margem para nao encostar no fim exato e cair em quadro vazio. */
const TAIL_SAFETY = 0.05;

/** Amplitude e ritmo do movimento ambiente antes da primeira rolagem. */
const AMBIENT = {
  /** Segundos de video percorridos na oscilacao. Curto de proposito: quando o
   *  scroll assume, o salto possivel fica abaixo de meio segundo. */
  span: 0.4,
  duration: 3.5,
  /** Tempo de rolagem parada antes de a oscilacao voltar. */
  idleDelay: 420,
} as const;

/** Abaixo disto a secao e considerada "no topo", onde o ambiente pode rodar. */
const TOP_EPSILON = 0.004;

type SceneOptions = {
  /** `true` no desktop: define a variante 1080 e a densidade da cena. */
  desktop: boolean;
};

/**
 * Monta a cena de video. Devolve a funcao de limpeza — que remove APENAS o
 * que esta cena criou.
 */
export function createHeroVideoScene(
  section: HTMLElement,
  textTrigger: ScrollTrigger,
  options: SceneOptions,
): () => void {
  const media = section.querySelector<HTMLElement>("[data-hero-media]");
  const videoA = section.querySelector<HTMLVideoElement>('[data-hero-video="a"]');
  const videoB = section.querySelector<HTMLVideoElement>('[data-hero-video="b"]');
  const dissolve = section.querySelector<HTMLElement>("[data-hero-dissolve]");

  if (!media || !videoA || !videoB) return () => {};

  const quality = options.desktop ? "desktop" : "mobile";
  media.dataset.heroMedia = "video";

  // Uma unica variante e baixada: a fonte e atribuida agora, e o HTML nao
  // declara `<source>` nenhum.
  videoA.src = heroScrollVideos.fragmentation[quality];
  videoB.src = heroScrollVideos.organized[quality];
  videoA.preload = "auto";
  videoB.preload = "auto";
  videoA.load();
  videoB.load();

  gsap.set(videoA, { opacity: 1 });
  gsap.set(videoB, { opacity: 0 });

  // ---------------------------------------------------------------------
  // Timeline propria do video, com duracao normalizada 1 = progresso da secao.
  // ---------------------------------------------------------------------
  const videoTl = gsap.timeline({ paused: true });
  // Fixa a duracao total em 1, para que as tweens de tempo possam ser
  // acrescentadas depois dos metadados sem alterar a escala.
  videoTl.to({}, { duration: 1 }, 0);

  const dissolveSpan = MAP.dissolveEnd - MAP.dissolveStart;

  // DISSOLUCAO — so opacidade cruzada. Sem circulo, sem anel, sem pulso,
  // sem brilho dourado, sem escala, sem blur, sem flash.
  videoTl
    .to(videoA, { opacity: 0, ease: "none", duration: dissolveSpan }, MAP.dissolveStart)
    .to(videoB, { opacity: 1, ease: "none", duration: dissolveSpan }, MAP.dissolveStart);

  if (dissolve) {
    // Azul-marinho muito sutil, que escurece alguns pontos percentuais no meio
    // da troca e volta ao normal. Suaviza a passagem sem chamar atencao.
    videoTl
      .fromTo(
        dissolve,
        { opacity: 0 },
        { opacity: 1, ease: "sine.inOut", duration: dissolveSpan / 2 },
        MAP.dissolveStart,
      )
      .to(
        dissolve,
        { opacity: 0, ease: "sine.inOut", duration: dissolveSpan / 2 },
        MAP.dissolveStart + dissolveSpan / 2,
      );
  }

  // ---------------------------------------------------------------------
  // Tempo dos videos — depende de `duration`, entao espera os metadados.
  // ---------------------------------------------------------------------
  const detachers: (() => void)[] = [];

  const bindTime = (video: HTMLVideoElement, from: number, to: number) => {
    const attach = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      video.pause();

      videoTl.fromTo(
        video,
        { currentTime: 0 },
        {
          currentTime: Math.max(0, video.duration - TAIL_SAFETY),
          ease: "none",
          duration: to - from,
        },
        from,
      );

      // Realinha com a posicao de scroll atual, caso os metadados tenham
      // chegado depois de o visitante ja ter rolado.
      videoScrollTrigger?.refresh();
    };

    if (video.readyState >= 1) {
      attach();
    } else {
      video.addEventListener("loadedmetadata", attach, { once: true });
      detachers.push(() => video.removeEventListener("loadedmetadata", attach));
    }
  };

  bindTime(videoA, 0, MAP.fragmentationEnd);
  bindTime(videoB, MAP.organizedStart, 1);

  // ---------------------------------------------------------------------
  // Movimento ambiente antes da primeira rolagem.
  // ---------------------------------------------------------------------
  let ambient: gsap.core.Tween | null = null;
  let idleTimer = 0;

  const stopAmbient = () => {
    if (!ambient) return;
    ambient.kill();
    ambient = null;
  };

  const startAmbient = () => {
    if (ambient || document.hidden) return;
    if (!videoScrollTrigger || videoScrollTrigger.progress > TOP_EPSILON) return;
    if (!Number.isFinite(videoA.duration) || videoA.duration <= 0) return;

    // Oscila apenas os primeiros quadros: a narrativa nao avanca, so respira.
    ambient = gsap.fromTo(
      videoA,
      { currentTime: 0 },
      {
        currentTime: AMBIENT.span,
        duration: AMBIENT.duration,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      },
    );
  };

  const scheduleAmbient = () => {
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(startAmbient, AMBIENT.idleDelay);
  };

  // ---------------------------------------------------------------------
  // ScrollTrigger exclusivo do fundo: mesmas coordenadas, sem pin.
  // ---------------------------------------------------------------------
  const videoScrollTrigger: ScrollTrigger = ScrollTrigger.create({
    trigger: section,
    // Coordenadas ja resolvidas do trigger dos textos: geometria identica,
    // sem recalcular a distancia e sem criar um segundo pin.
    start: () => textTrigger.start,
    end: () => textTrigger.end,
    // Scrub curto: o video acompanha a rolagem de perto. O amortecimento dos
    // textos permanece o que ja estava aprovado, em outro trigger.
    scrub: 0.22,
    animation: videoTl,
    invalidateOnRefresh: true,
    // Atualiza depois do trigger fixado, entao `start`/`end` ja estao corretos.
    refreshPriority: -1,
    onUpdate: (self) => {
      // Qualquer movimento entrega o controle ao scroll.
      stopAmbient();
      if (self.progress <= TOP_EPSILON) scheduleAmbient();
    },
  });

  // Pausa o ambiente com a aba oculta; retoma quando ela volta.
  const onVisibility = () => {
    if (document.hidden) stopAmbient();
    else scheduleAmbient();
  };
  document.addEventListener("visibilitychange", onVisibility);

  // Primeira oscilacao assim que houver metadados.
  if (videoA.readyState >= 1) scheduleAmbient();
  else {
    const kick = () => scheduleAmbient();
    videoA.addEventListener("loadedmetadata", kick, { once: true });
    detachers.push(() => videoA.removeEventListener("loadedmetadata", kick));
  }

  // ---------------------------------------------------------------------
  // Limpeza — somente o que esta cena criou.
  // ---------------------------------------------------------------------
  return () => {
    window.clearTimeout(idleTimer);
    stopAmbient();
    document.removeEventListener("visibilitychange", onVisibility);
    detachers.forEach((detach) => detach());
    videoScrollTrigger.kill();
    videoTl.kill();
    media.dataset.heroMedia = "idle";
    // Interrompe qualquer download em andamento ao desmontar.
    videoA.removeAttribute("src");
    videoB.removeAttribute("src");
    videoA.load();
    videoB.load();
  };
}
