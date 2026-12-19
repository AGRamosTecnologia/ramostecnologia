/**
 * Camada de fundo em video do Hero.
 *
 * MARCACAO PURA — sem hooks, sem efeito, sem ScrollTrigger proprio. Toda a
 * logica vive em `hero-video-scene.ts`, que so enxerga os atributos
 * `data-hero-*` daqui. Os textos e o palco nao sao tocados por este arquivo.
 *
 * O video NUNCA toca sozinho: sem `autoplay`, sem `loop`, sem controles e sem
 * audio. O tempo e escrito exclusivamente pelo progresso da rolagem.
 *
 * Nasce SEM `src`, SEM `poster` e com `preload="none"`: nada do video e
 * pedido pelo HTML. A cena escolhe a variante (paisagem no desktop, retrato
 * no celular) e atribui a fonte em tempo de execucao — uma unica variante e
 * baixada, nunca as duas, e nunca sob movimento reduzido.
 *
 * As imagens de fundo desta camada vem do CSS (`globals.css`, "Camada de
 * video do Hero"), escolhidas pela cena em uso e alimentadas pelas variaveis
 * abaixo, cujos caminhos vivem em `src/config/assets.ts`:
 *   - cena cinematografica: PRIMEIRO quadro da variante, pintado antes da
 *     hidratacao (o navegador so baixa o `url()` da regra que casa);
 *   - movimento reduzido: ULTIMO quadro, como still estatico.
 *
 * O poster e o elemento de LCP, mas um `url()` de CSS so e descoberto depois
 * do CSSOM. Por isso cada variante tambem vai para o `<head>` como
 * `<link rel="preload" as="image">` com `media` IGUAL as condicoes da cena
 * (`MEDIA.desktop` / `HERO_STICKY_MEDIA`, incluindo `prefers-reduced-motion:
 * no-preference`): o navegador so baixa a que casa, e nenhuma sob movimento
 * reduzido nem no celular deitado (la o Hero fica no `flow`). Sem `fetchPriority: "high"`: o React manda preloads de imagem de
 * alta prioridade sem `srcset` tambem como cabecalho HTTP `Link`, e a
 * prioridade ja e alta para uma imagem descoberta tao cedo.
 */

import { preload } from "react-dom";

import { heroScrollNarrative } from "@/config/assets";
import { HERO_STICKY_MEDIA, MEDIA } from "@/lib/gsap";

const mediaStyle = {
  "--hero-poster-desktop": `url("${heroScrollNarrative.posterStart.desktop}")`,
  "--hero-poster-mobile": `url("${heroScrollNarrative.posterStart.mobile}")`,
  "--hero-still": `url("${heroScrollNarrative.still}")`,
} as React.CSSProperties;

export function HeroVideoBackdrop() {
  preload(heroScrollNarrative.posterStart.desktop, { as: "image", media: MEDIA.desktop });
  preload(heroScrollNarrative.posterStart.mobile, { as: "image", media: HERO_STICKY_MEDIA });

  return (
    <div data-hero-media="idle" className="rt-hero-media" style={mediaStyle} aria-hidden>
      <video
        data-hero-video
        className="rt-hero-video"
        preload="none"
        muted
        playsInline
        disablePictureInPicture
        tabIndex={-1}
        width={heroScrollNarrative.size.desktop.width}
        height={heroScrollNarrative.size.desktop.height}
      />

      {/* Vinheta de legibilidade sobre o video e sobre os quadros estaticos. */}
      <span className="rt-hero-video-overlay" />
    </div>
  );
}
