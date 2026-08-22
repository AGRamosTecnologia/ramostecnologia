/**
 * Camada de fundo em video do Hero.
 *
 * MARCACAO PURA — sem hooks, sem efeito, sem ScrollTrigger proprio.
 * Toda a logica vive em `hero-video-scene.ts`, que so enxerga os atributos
 * `data-hero-*` daqui. Os textos e o palco nao sao tocados por este arquivo.
 *
 * Os videos NUNCA tocam sozinhos: sem `autoplay`, sem `loop`, sem controles e
 * sem audio. O tempo de cada um e escrito pelo progresso da rolagem.
 *
 * Os elementos nascem SEM `src` e com `preload="none"`. Quem escolhe a fonte
 * (1080 no desktop, 720 no toque) e a atribui e a cena, em tempo de execucao —
 * assim so uma variante e baixada, nunca as duas.
 */

import { heroScrollVideos } from "@/config/assets";

export function HeroVideoBackdrop() {
  return (
    <div data-hero-media="idle" className="rt-hero-media" aria-hidden>
      {/* Ato I — fragmentacao. O poster do primeiro quadro evita o retangulo
          preto enquanto os metadados ainda nao chegaram. */}
      <video
        data-hero-video="a"
        className="rt-hero-video"
        poster={heroScrollVideos.fragmentation.poster}
        preload="none"
        muted
        playsInline
        disablePictureInPicture
        tabIndex={-1}
      />

      {/* Ato II — sistema organizado. Entra pela dissolucao em 45%-55%. */}
      <video
        data-hero-video="b"
        className="rt-hero-video"
        poster={heroScrollVideos.organized.poster}
        preload="none"
        muted
        playsInline
        disablePictureInPicture
        tabIndex={-1}
      />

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

      {/* Escurecimento azul-marinho muito discreto no meio da dissolucao.
          Substitui o antigo pulso circular: sem circulo, sem anel, sem brilho
          dourado, sem expansao, sem flash. */}
      <span data-hero-dissolve className="rt-hero-dissolve" />

      {/* Vinheta de legibilidade sobre o video. */}
      <span className="rt-hero-video-overlay" />
    </div>
  );
}
