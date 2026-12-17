/**
 * Textos de busca e de compartilhamento (titulo, descricao, imagem de Open
 * Graph). Derivados dos fatos de `site.ts` e `narrative.ts` — nada novo e
 * afirmado aqui.
 */

import { heroValueLine } from "@/content/narrative";
import { company } from "@/content/site";

export const seo = {
  /**
   * Titulo da aba e do resultado de busca. Marca primeiro, depois o que a
   * Ramos faz, com os termos que o visitante procura. Ate ~60 caracteres,
   * para nao ser cortado no Google.
   */
  title: `${company.name} | Sites, landing pages e sistemas sob medida`,
  /** Meta description. Ate ~155 caracteres. */
  description: `${company.shortDescription} ${company.coverage}.`,
  /** Imagem de Open Graph, gerada no build por `src/app/og.png/route.tsx`. */
  ogImage: {
    path: "/og.png",
    width: 1200,
    height: 630,
    eyebrow: "Estúdio digital",
    headline: company.name,
    line: heroValueLine,
    alt: `${company.name}: ${heroValueLine}`,
  },
} as const;
