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
 */

/** Tratamento visual do fallback abstrato. Nao ha um estilo "generico". */
export type FallbackKind =
  /** Cena profunda com feixe de luz — Hero e chamada final. */
  | "deep-field"
  /** Moldura de marca para captura de projeto. Nao simula a interface. */
  | "project-frame"
  /** Retrato abstrato. Nunca sugere pessoa, silhueta ou rosto. */
  | "portrait-frame";

export type AssetSlot = {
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
  /** Texto alternativo. Provisorio ate a midia real ser confirmada. */
  readonly alt: string;
};

function slot(value: AssetSlot): AssetSlot {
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
      alt: "Composicao atmosferica da Ramos Tecnologia",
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
      alt: "Video atmosferico da Ramos Tecnologia",
    }),
  },
  founders: {
    "ana-luz": slot({
      path: "/media/founders/ana-luz",
      ratio: 4 / 5,
      ratioLabel: "4:5",
      status: "pending",
      fallback: "portrait-frame",
      alt: "Ana Luz, fundadora e desenvolvedora da Ramos Tecnologia",
    }),
    "paulo-luz": slot({
      path: "/media/founders/paulo-luz",
      ratio: 4 / 5,
      ratioLabel: "4:5",
      status: "pending",
      fallback: "portrait-frame",
      alt: "Paulo Luz, fundador e desenvolvedor da Ramos Tecnologia",
    }),
  },
  projects: {
    "elisangela-neri": slot({
      path: "/media/projects/elisangela-neri",
      ratio: 16 / 10,
      ratioLabel: "16:10",
      status: "pending",
      fallback: "project-frame",
      alt: "Landing page de Elisangela Neri — Fisioterapia & Pilates",
    }),
    "douglas-brito": slot({
      path: "/media/projects/douglas-brito",
      ratio: 16 / 10,
      ratioLabel: "16:10",
      status: "pending",
      fallback: "project-frame",
      alt: "Landing page de Douglas Brito — Fisioterapia",
    }),
  },
  finalCta: {
    backdrop: slot({
      path: "/media/cta/final-atmosphere",
      ratio: 21 / 9,
      ratioLabel: "21:9",
      status: "pending",
      fallback: "deep-field",
      alt: "Atmosfera de fechamento da Ramos Tecnologia",
    }),
  },
  og: {
    default: slot({
      path: "/media/og/og-default",
      ratio: 1200 / 630,
      ratioLabel: "1.91:1",
      status: "pending",
      fallback: "deep-field",
      alt: "Ramos Tecnologia",
    }),
  },
} as const;

/**
 * Videos da narrativa do Hero, percorridos pela rolagem.
 *
 * Sao os UNICOS videos do site. Nunca tocam sozinhos: o tempo de cada um e
 * escrito pelo progresso da rolagem. Publicados em `public/videos/`; os
 * originais permanecem intocados em `videos/`.
 *
 * Reencodados para SEEKING FREQUENTE: keyframe a cada 6 quadros (32 por clipe,
 * um a cada 0,250s), sem B-frames, `faststart`. Os arquivos anteriores tinham
 * um unico keyframe em t=0, o que obrigava o decodificador a percorrer o clipe
 * inteiro a cada busca — a causa real do scrub travado.
 *
 * Apenas UMA das variantes e baixada: a `src` e atribuida em tempo de execucao
 * conforme o dispositivo, e o HTML nao declara `<source>`.
 *
 * Os posters cobrem os dois extremos da narrativa e evitam quadro preto:
 * o primeiro quadro da fragmentacao antes de qualquer decodificacao, e o
 * ultimo quadro do sistema organizado como estado final e fallback estatico
 * de movimento reduzido.
 */
export const heroScrollVideos = {
  /** Ato I — a materia se desfaz. Controlado de 0% a 45% do progresso. */
  fragmentation: {
    /** 1920x1080 — desktop. */
    desktop: "/videos/fragmentacao-scrub-1080.mp4",
    /** 1280x720 — toque e telas pequenas. */
    mobile: "/videos/fragmentacao-scrub-720.mp4",
    poster: "/videos/poster-fragmentacao-first.webp",
    posterFallback: "/videos/poster-fragmentacao-first.jpg",
    label: "Fragmentação",
  },
  /** Ato II — a materia se organiza. Controlado de 55% a 100%. */
  organized: {
    desktop: "/videos/sistema-organizado-scrub-1080.mp4",
    mobile: "/videos/sistema-organizado-scrub-720.mp4",
    poster: "/videos/poster-sistema-organizado-last.webp",
    posterFallback: "/videos/poster-sistema-organizado-last.jpg",
    label: "Sistema Organizado",
  },
} as const;

export type ProjectAssetKey = keyof typeof assets.projects;
export type FounderAssetKey = keyof typeof assets.founders;

/** `true` quando o arquivo real ja existe e deve ser renderizado. */
export function isAssetReady(asset: AssetSlot): boolean {
  return asset.status === "ready";
}

/** `padding-bottom` do box de proporcao, evitando layout shift. */
export function aspectPadding(asset: AssetSlot): string {
  return `${(100 / asset.ratio).toFixed(4)}%`;
}
