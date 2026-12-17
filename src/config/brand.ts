/**
 * Identidade da marca fora do CSS.
 *
 * Os tokens vivos ficam em `src/app/globals.css` e em
 * `design-system/ramos-tecnologia/MASTER.md` §1. Este modulo existe para os
 * pontos que nao leem variaveis CSS: a imagem de Open Graph (`next/og`
 * desenha com Satori, sem cascata), o manifesto e o `themeColor`.
 * Ao mudar um token no MASTER, mude aqui tambem.
 */

/** Simbolo oficial da marca (PNG com fundo transparente). */
export const brandSymbol = {
  src: "/brand/ramos-simbolo-256.png",
  width: 256,
  height: 256,
} as const;

/** Espelho dos tokens do MASTER §1 usados fora do CSS. */
export const brandColors = {
  /** `--rt-void`: chao mais profundo. */
  void: "#05070F",
  /** `--rt-navy-900`: fundo da pagina. */
  navy900: "#070B18",
  /** `--rt-navy-800`: superficie de secao. */
  navy800: "#0B1224",
  /** `--rt-blue`: azul eletrico (progresso, foco, luz ambiente). */
  blue: "#2E7BFF",
  /** `--rt-champagne`: apoio quente. */
  champagne: "#E8D9B5",
  /** `--rt-text`: titulos. */
  text: "#F4F7FF",
  /** `--rt-text-muted`: corpo. */
  textMuted: "#A9B6D4",
} as const;
