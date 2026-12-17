import type { MetadataRoute } from "next";

import { brandColors } from "@/config/brand";
import { seo } from "@/content/seo";
import { company, locale } from "@/content/site";

/**
 * `out/manifest.webmanifest`, gerado no build (export estatico).
 *
 * Serve ao "Adicionar a tela inicial" e a cor da barra do navegador.
 * `display: "browser"`: o site e institucional, nao um aplicativo — o atalho
 * abre no navegador, com barra de endereco e compartilhamento.
 * O tipo MIME `.webmanifest` e declarado em `public/.htaccess`.
 */
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: company.name,
    short_name: company.name,
    description: seo.description,
    lang: locale,
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "browser",
    background_color: brandColors.navy900,
    theme_color: brandColors.navy900,
    icons: [
      { src: "/icon.png", sizes: "256x256", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
