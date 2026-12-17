import type { MetadataRoute } from "next";

import { siteUrl } from "@/config/env";

/**
 * `out/robots.txt`, gerado no build (export estatico).
 *
 * Tudo liberado: o site e publico e nao tem area privada. `/_next/` precisa
 * continuar acessivel para o buscador renderizar a pagina. A linha `Sitemap`
 * so sai com o dominio configurado.
 */
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(siteUrl ? { sitemap: `${siteUrl}/sitemap.xml` } : {}),
  };
}
