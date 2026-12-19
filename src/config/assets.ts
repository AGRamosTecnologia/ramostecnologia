/**
 * Registro tipado de midia.
 *
 * Nenhuma midia real existe nesta entrega. Cada slot declara a proporcao final
 * desde ja, de modo que a insercao futura do arquivo real nao provoque layout
 * shift. Enquanto `status === "pending"`, o componente renderiza o fallback
 * abstrato de marca — que e a direcao de arte corrente, nao uma lacuna.
 *
 * Para ativar uma midia: coloque o arquivo no caminho declarado, troque
 * `status` para `"ready"` e confirme o `alt`. Nenhum componente precisa mudar.
 *
 * Inventario completo e instrucoes: `docs/V2-ASSETS-PENDING.md`.
 *
 * Todo `alt` aqui chega a interface (leitor de tela): portugues acentuado, e
 * nomes de pessoas e da empresa derivados de `src/content/site.ts`. Slots cujo
 * assunto e um fato de `src/content/` (projetos) nao tem `alt` proprio: ver
 * `MediaSlot`.
 */

import { company, founderNames } from "@/content/site";

/** Tratamento visual do fallback abstrato. Nao ha um estilo "generico". */
export type FallbackKind =
  /** Cena profunda com feixe de luz — Hero e chamada final. */
  | "deep-field"
  /** Moldura de marca para captura de projeto. Nao simula a interface. */
  | "project-frame"
  /** Retrato abstrato. Nunca sugere pessoa, silhueta ou rosto. */
  | "portrait-frame";

/**
 * Slot de midia sem texto alternativo proprio. Usado quando o assunto da
 * imagem ja e um fato de `src/content/` (os projetos): o `alt` e montado pelo
 * consumidor a partir desse fato, em vez de repetir o nome aqui a mao. Assim
 * `config` nao importa `content/projects` (que ja importa daqui) e o nome
 * vive num lugar so.
 */
export type MediaSlot = {
  /** Caminho publico esperado, sem extensao. */
  readonly path: string;
  /** Proporcao final, em `width / height`. Reserva o espaco no layout. */
  readonly ratio: number;
  /** Rotulo legivel da proporcao, para documentacao e QA. */
  readonly ratioLabel: string;
  /** `pending` enquanto a midia real nao existir. */
  readonly status: "pending" | "ready";
  /** Tratamento do fallback abstrato. */
  readonly fallback: FallbackKind;
};

/** Slot com texto alternativo proprio. */
export type AssetSlot = MediaSlot & {
  /** Texto alternativo. Provisorio ate a midia real ser confirmada. */
  readonly alt: string;
};

function slot(value: AssetSlot): AssetSlot {
  return value;
}

function mediaSlot(value: MediaSlot): MediaSlot {
  return value;
}

export const assets = {
  hero: {
    poster: slot({
      path: "/media/hero/hero-poster",
      ratio: 16 / 9,
      ratioLabel: "16:9",
      status: "pending",
      fallback: "deep-field",
      alt: `Composição atmosférica da ${company.name}`,
    }),
    /**
     * Slot generico de video do Hero.
     *
     * SUPERADO pela narrativa de dois videos controlados pela rolagem —
     * ver `heroScrollVideos` abaixo. Mantido apenas como espaco reservado
     * para uma eventual peca unica futura; nenhum componente o consome.
     */
    video: slot({
      path: "/media/hero/hero",
      ratio: 16 / 9,
      ratioLabel: "16:9",
      status: "pending",
      fallback: "deep-field",
      alt: `Vídeo atmosférico da ${company.name}`,
    }),
  },
  founders: {
    /**
     * FOTOGRAFIA CONJUNTA de Ana Luz e Paulo Luz — uma unica imagem com os
     * dois juntos. Substitui os dois retratos individuais anteriores.
     *
     * PARA SUBSTITUIR: coloque o arquivo em `public/media/founders/` com o
     * nome abaixo (`.avif`, `.webp` e `.jpg`) e troque `status` para
     * "ready". Nenhum componente precisa mudar.
     *
     * Enquanto `status === "pending"`, NENHUMA requisicao de imagem e feita:
     * o `MediaFrame` renderiza apenas a composicao abstrata de marca.
     *
     * Proporcao 16:10 — o enquadramento precisa acomodar as duas pessoas lado
     * a lado com folga, sem cortar rostos.
     */
    together: slot({
      path: "/media/founders/ana-luz-e-paulo-luz",
      ratio: 16 / 10,
      ratioLabel: "16:10",
      status: "pending",
      fallback: "portrait-frame",
      alt: `${founderNames}, fundadores e desenvolvedores da ${company.name}`,
    }),
  },
  /**
   * Capturas dos projetos. Sem `alt` aqui: o texto alternativo e montado com
   * `ui.portfolio.mediaAlt(project)` a partir de `src/content/projects.ts`,
   * que e a fonte unica do nome, da categoria e da area de cada projeto.
   */
  projects: {
    "elisangela-neri": mediaSlot({
      path: "/media/projects/elisangela-neri",
      ratio: 16 / 10,
      ratioLabel: "16:10",
      status: "pending",
      fallback: "project-frame",
    }),
    "douglas-brito": mediaSlot({
      path: "/media/projects/douglas-brito",
      ratio: 16 / 10,
      ratioLabel: "16:10",
      status: "pending",
      fallback: "project-frame",
    }),
  },
  finalCta: {
    backdrop: slot({
      path: "/media/cta/final-atmosphere",
      ratio: 21 / 9,
      ratioLabel: "21:9",
      status: "pending",
      fallback: "deep-field",
      alt: `Atmosfera de fechamento da ${company.name}`,
    }),
  },
  /* Open Graph: nao e mais slot de midia. A imagem e gerada no build por
     `src/app/og.png/route.tsx` (decisao D13, Fase 3), com a tipografia,
     as cores e o simbolo da marca. Ver docs/V2-ASSETS-PENDING.md §2.8. */
} as const;

/**
 * Narrativa do Hero — UM unico arquivo por dispositivo.
 *
 * Fragmentacao e Sistema Organizado ja vem reunidos, com a transicao entre os
 * dois momentos incorporada ao proprio arquivo. Antes eram dois videos
 * separados, ambos baixados e decodificados ao mesmo tempo, com a dissolucao
 * feita em CSS.
 *
 * Codificados para busca frequente: 24 fps, quadro-chave a cada 0,25 s
 * (`-g 6 -keyint_min 6 -sc_threshold 0 -bf 0`), sem faixa de audio e com
 * `faststart`. Duracao real de 15,417 s (370 quadros).
 *
 * `mobile` e RETRATO 720x1280. A variante paisagem anterior precisava de um
 * upscale enorme para cobrir uma viewport vertical — era essa a causa da
 * perda de nitidez no celular.
 *
 * Sao os UNICOS videos de narrativa do site e nunca tocam sozinhos: o tempo e
 * escrito pelo progresso da rolagem. Apenas UMA variante e baixada: a `src` e
 * atribuida em tempo de execucao conforme o dispositivo, e o HTML nao declara
 * `<source>`. Os originais permanecem intocados em `videos/`.
 */
export const heroScrollNarrative = {
  /** 1280x720 — desktop e tablet em paisagem. */
  desktop: "/videos/caos-ao-sistema-scroll-desktop.mp4",
  /** 720x1280 — celular em retrato. */
  mobile: "/videos/caos-ao-sistema-scroll-mobile.mp4",
  /**
   * PRIMEIRO quadro de cada variante (extraido com ffmpeg do proprio arquivo,
   * WebP q78). E o que o visitante ve antes de o video ter quadro decodificado
   * — a narrativa comeca no caos, entao o poster tambem comeca nele.
   *
   * Aplicado como `background-image` da camada de midia, por variavel CSS e
   * so sob a cena cinematografica da variante: o navegador baixa apenas o
   * poster que esta em uso, e ele pinta antes da hidratacao. Tambem vai como
   * `<link rel="preload">` com `media` igual a condicao da cena
   * (`hero-video-backdrop.tsx`), para ser descoberto antes do CSS.
   */
  posterStart: {
    desktop: "/videos/caos-ao-sistema-inicio-desktop.webp",
    mobile: "/videos/caos-ao-sistema-inicio-mobile.webp",
  },
  /**
   * ULTIMO quadro (sistema organizado). Still do estado de movimento
   * reduzido — baixado somente sob `prefers-reduced-motion: reduce`.
   */
  still: "/videos/caos-ao-sistema-final.jpg",
  /** Medidas reais de cada variante, para `width`/`height` explicitos. */
  size: {
    desktop: { width: 1280, height: 720 },
    mobile: { width: 720, height: 1280 },
  },
} as const;

/**
 * Capas dos projetos em video.
 *
 * Arquivos originais em `capas projetos/` (preservados, fora do bundle).
 * Publicados otimizados: sem faixa de audio, 1280 de largura, `faststart`.
 * A associacao e pelo nome do arquivo de origem — `video-capa-elisangela.mp4`
 * e `video-capa-douglas.mp4` —, sem ambiguidade entre os dois.
 *
 * `ratio` e o do arquivo (~2.08:1), mais largo que a moldura 16:10 do card.
 * O recorte fica por conta de `object-fit: cover`, entao a proporcao original
 * e preservada e nada e esticado.
 */
export type ProjectCover = {
  readonly src: string;
  readonly poster: string;
  readonly ratio: number;
};

export const projectCovers: Record<ProjectAssetKey, ProjectCover> = {
  "elisangela-neri": {
    src: "/videos/projects/elisangela-capa-1280.mp4",
    poster: "/videos/projects/elisangela-capa-poster.jpg",
    ratio: 1280 / 614,
  },
  "douglas-brito": {
    src: "/videos/projects/douglas-capa-1280.mp4",
    poster: "/videos/projects/douglas-capa-poster.jpg",
    ratio: 1280 / 612,
  },
};

export type ProjectAssetKey = keyof typeof assets.projects;

/** `true` quando o arquivo real ja existe e deve ser renderizado. */
export function isAssetReady(asset: MediaSlot): boolean {
  return asset.status === "ready";
}

/** `padding-bottom` do box de proporcao, evitando layout shift. */
export function aspectPadding(asset: MediaSlot): string {
  return `${(100 / asset.ratio).toFixed(4)}%`;
}
