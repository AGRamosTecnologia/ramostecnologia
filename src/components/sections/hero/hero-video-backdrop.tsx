/**
 * Camada de fundo em video do Hero.
 *
 * MARCACAO PURA — sem hooks, sem efeito, sem ScrollTrigger proprio.
 * Quem controla o tempo dos dois videos, o crossfade e o pulso e a timeline
 * que ja existe em `hero.tsx`, atraves dos atributos `data-hero-*` daqui.
 * Nao existe uma segunda narrativa disputando a secao.
 *
 * Os videos NUNCA tocam sozinhos: sem `autoplay`, sem `loop`, sem controles e
 * sem audio. O tempo deles e escrito quadro a quadro pelo progresso da rolagem.
 *
 * `preload="none"` no HTML e deliberado: quem decide carregar e o efeito do
 * Hero, e so no ramo com movimento. Assim um visitante com movimento reduzido
 * nao baixa megabytes de video que nunca vai ver.
 */

import { heroScrollVideos } from "@/config/assets";

const VIDEO_CLASS = "rt-hero-video";

export function HeroVideoBackdrop() {
  return (
    <div data-hero-media="idle" className="rt-hero-media" aria-hidden>
      {/* Ato I — fragmentacao. Poster do primeiro quadro evita o retangulo
          preto enquanto os metadados ainda nao chegaram. */}
      <video
        data-hero-video="a"
        className={VIDEO_CLASS}
        poster={heroScrollVideos.fragmentation.poster}
        preload="none"
        muted
        playsInline
        disablePictureInPicture
        tabIndex={-1}
      >
        <source src={heroScrollVideos.fragmentation.src} type="video/mp4" />
      </video>

      {/* Ato II — sistema organizado. Entra pelo crossfade em 45%-55%. */}
      <video
        data-hero-video="b"
        className={VIDEO_CLASS}
        poster={heroScrollVideos.organized.poster}
        preload="none"
        muted
        playsInline
        disablePictureInPicture
        tabIndex={-1}
      >
        <source src={heroScrollVideos.organized.src} type="video/mp4" />
      </video>

      {/* Quadro final estatico. Visivel apenas sob movimento reduzido ou se o
          video falhar — nesses casos nenhum <video> chega a ser carregado. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- imagem decorativa
          de fundo, servida direto de /public e sem necessidade de otimizacao. */}
      <img
        data-hero-still
        className="rt-hero-still"
        src={heroScrollVideos.organized.poster}
        alt=""
        loading="lazy"
        decoding="async"
      />

      {/* Pulso da virada: azul tecnologico com nucleo dourado. Puro CSS,
          escalado e esmaecido pela timeline. Sem flash branco. */}
      <span data-hero-pulse className="rt-hero-pulse" />

      {/* Vinheta de legibilidade sobre o video. */}
      <span className="rt-hero-video-overlay" />
    </div>
  );
}
