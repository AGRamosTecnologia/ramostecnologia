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
     * Vídeo do Hero. Nao existe arquivo e nenhum elemento `<video>` e
     * renderizado enquanto `status === "pending"` — nada e baixado.
     *
     * DESCONTINUADO como plano principal: o fundo do Hero passou a ser a cena
     * procedural de particulas em WebGL. Este slot permanece apenas como
     * possibilidade futura e nao e consumido por nenhum componente.
     */
    video: slot({
      path: "/media/hero/hero",
      ratio: 16 / 9,
      ratioLabel: "16:9",
      status: "pending",
      fallback: "deep-field",
      alt: "Video atmosferico da Ramos Tecnologia",
    }),
    /**
     * Imagem de referencia da galaxia azul.
     *
     * NAO FOI FORNECIDA e nao existe no repositorio. Nenhum hotlink externo
     * foi criado. Enquanto ausente, a direcao de arte da cena de particulas
     * seguiu a descricao textual, e o fallback estatico continua sendo a
     * composicao CSS de `hero-backdrop.tsx`.
     *
     * Para adotar a imagem como fallback estatico: coloque o arquivo no
     * caminho abaixo e troque `status` para "ready".
     */
    galaxyReference: slot({
      path: "/media/hero/galaxy-reference",
      ratio: 16 / 9,
      ratioLabel: "16:9",
      status: "pending",
      fallback: "deep-field",
      alt: "Paisagem galactica de referencia da Ramos Tecnologia",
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
