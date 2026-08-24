/**
 * Camada de fundo em video do Hero.
 *
 * MARCACAO PURA — sem hooks, sem efeito, sem ScrollTrigger proprio. Toda a
 * logica vive em `hero-video-scene.ts`, que so enxerga os atributos
 * `data-hero-*` daqui. Os textos e o palco nao sao tocados por este arquivo.
 *
 * UM unico <video>. Antes eram dois, ambos com `preload="auto"` e ambos
 * decodificados ao mesmo tempo; a transicao entre os momentos agora ja vem
 * dentro do proprio arquivo.
 *
 * O video NUNCA toca sozinho: sem `autoplay`, sem `loop`, sem controles e sem
 * audio. O tempo e escrito exclusivamente pelo progresso da rolagem.
 *
 * Nasce SEM `src`. Quem escolhe a variante (paisagem no desktop, retrato no
 * celular) e a atribui e a cena, em tempo de execucao — assim uma unica
 * variante e baixada, nunca as duas.
 */

import { heroScrollNarrative } from "@/config/assets";

export function HeroVideoBackdrop() {
  return (
    <div data-hero-media="idle" className="rt-hero-media" aria-hidden>
      <video
        data-hero-video
        className="rt-hero-video"
        poster={heroScrollNarrative.poster}
        preload="auto"
        muted
        playsInline
        disablePictureInPicture
        tabIndex={-1}
        width={heroScrollNarrative.size.desktop.width}
        height={heroScrollNarrative.size.desktop.height}
      />

      {/* Quadro final estatico. Visivel apenas sob movimento reduzido ou se o
          video falhar — nesses casos nenhum <video> chega a ser carregado. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- imagem decorativa
          de fundo, servida direto de /public e sem necessidade de otimizacao. */}
      <img
        data-hero-still
        className="rt-hero-still"
        src={heroScrollNarrative.poster}
        alt=""
        loading="lazy"
        decoding="async"
      />

      {/* Vinheta de legibilidade sobre o video. */}
      <span className="rt-hero-video-overlay" />
    </div>
  );
}
