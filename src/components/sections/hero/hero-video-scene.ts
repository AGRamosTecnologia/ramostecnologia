/**
 * Camada de video do Hero.
 *
 * ISOLADO DE PROPOSITO: nenhuma linha aqui toca em texto, palco ou CTA.
 *
 * Esta cena NAO tem ScrollTrigger proprio. Antes tinha — um segundo trigger,
 * com `scrub` de 0.22 contra os 0.5 dos textos, disputando exatamente o mesmo
 * intervalo. Era essa disputa que fazia os quadros saltarem e as transicoes de
 * texto parecerem quebradas nos gestos rapidos.
 *
 * Agora existe UMA fonte de progresso: `hero.tsx` cria a timeline normalizada
 * (0 a 1) e esta funcao apenas acrescenta a ela a tween de `currentTime`.
 */

import { heroScrollNarrative } from "@/config/assets";
import { gsap } from "@/lib/gsap";

/** Margem para nao encostar no fim exato e cair em quadro vazio. */
const TAIL_SAFETY = 0.05;

type SceneOptions = {
  /** `true` no desktop e no tablet em paisagem: variante 1280x720. */
  desktop: boolean;
  /** Fracao do progresso em que o video percorre do inicio ao ultimo quadro. */
  videoSpan: number;
  /** Chamado quando a tween entra depois dos metadados, para remedir. */
  onReady: () => void;
};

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

  media.dataset.heroMedia = "video";

  // Medidas explicitas da variante escolhida, antes de qualquer byte chegar.
  video.width = size.width;
  video.height = size.height;

  // Uma unica variante e baixada: a fonte e atribuida aqui, e o HTML nao
  // declara `<source>` nenhum.
  video.src = heroScrollNarrative[variant];
  video.load();

  let disposed = false;

  /**
   * `currentTime = progress * (duration - TAIL_SAFETY)`, escrito pela timeline
   * compartilhada. So entra depois dos metadados, e so se a duracao for real.
   */
  const attach = () => {
    if (disposed) return;
    if (!Number.isFinite(video.duration) || video.duration <= 0) return;

    // Garante que nada esteja tocando por conta propria.
    video.pause();

    timeline.fromTo(
      video,
      { currentTime: 0 },
      {
        currentTime: Math.max(0, video.duration - TAIL_SAFETY),
        ease: "none",
        duration: options.videoSpan,
      },
      0,
    );

    // Os metadados podem chegar depois de o visitante ja ter rolado: remede
    // uma unica vez, aqui, em vez de a cada quadro.
    options.onReady();
  };

  if (video.readyState >= 1) {
    attach();
  } else {
    video.addEventListener("loadedmetadata", attach, { once: true });
  }

  return () => {
    disposed = true;
    video.removeEventListener("loadedmetadata", attach);
    media.dataset.heroMedia = "idle";
    // Interrompe qualquer download em andamento ao desmontar.
    video.removeAttribute("src");
    video.load();
  };
}
