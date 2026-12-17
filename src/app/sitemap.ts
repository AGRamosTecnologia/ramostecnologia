import type { MetadataRoute } from "next";

import { siteUrl } from "@/config/env";

/**
 * `out/sitemap.xml`, gerado no build (export estatico).
 *
 * O site e uma pagina so: servicos e projetos abrem em modais, sem rota
 * propria (CLAUDE.md §2). Sem `lastModified`: o build roda a cada push, ate
 * quando so a infraestrutura muda, e uma data que nao reflete mudanca de
 * conteudo ensina o buscador a ignora-la. `changeFrequency` e `priority` sao
 * ignorados pelo Google.
 *
 * Sem dominio configurado, a lista fica vazia — nenhuma URL e inventada.
 */
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];
  return [{ url: `${siteUrl}/` }];
}
