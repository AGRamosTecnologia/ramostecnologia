/**
 * Dados estruturados (JSON-LD) da organizacao e do site.
 *
 * So fatos verificados (CLAUDE.md §3): nome, descricao, fundadores (apenas
 * "Ana Luz" e "Paulo Luz"), atendimento em todo o Brasil, servicos principais
 * e o Instagram. Sem endereco, telefone, avaliacao, preco ou data de fundacao.
 *
 * `Organization`, e nao `ProfessionalService`: este ultimo e um subtipo de
 * `LocalBusiness`, que pede endereco fisico — e a Ramos atende de forma
 * remota, sem escritorio.
 *
 * Precisa do dominio (`NEXT_PUBLIC_SITE_URL`): `@id`, `url` e `logo` sao URLs
 * absolutas. Sem ele, nada e emitido — nenhum dominio e inventado.
 */

import { brandSymbol } from "@/config/brand";
import { contactEmail, siteUrl } from "@/config/env";
import { seo } from "@/content/seo";
import { services } from "@/content/services";
import { company, founders, instagram, locale } from "@/content/site";

export function buildStructuredData(): Record<string, unknown> | null {
  if (!siteUrl) return null;

  const home = `${siteUrl}/`;
  const organizationId = `${home}#organizacao`;

  const organization = {
    "@type": "Organization",
    "@id": organizationId,
    name: company.name,
    url: home,
    logo: {
      "@type": "ImageObject",
      url: `${siteUrl}${brandSymbol.src}`,
      width: brandSymbol.width,
      height: brandSymbol.height,
    },
    description: seo.description,
    slogan: company.tagline,
    founder: founders.map((founder) => ({
      "@type": "Person",
      name: founder.name,
      jobTitle: founder.role,
    })),
    areaServed: { "@type": "Country", name: "Brasil" },
    knowsAbout: services.map((service) => service.name),
    sameAs: [instagram.profileUrl],
    ...(contactEmail ? { email: contactEmail } : {}),
  };

  const website = {
    "@type": "WebSite",
    "@id": `${home}#site`,
    url: home,
    name: company.name,
    inLanguage: locale,
    publisher: { "@id": organizationId },
  };

  return {
    "@context": "https://schema.org",
    "@graph": [organization, website],
  };
}

/**
 * Serializa para `<script type="application/ld+json">`. O `<` vira `<`
 * para que nenhum texto feche a tag (recomendacao do guia de JSON-LD do Next).
 */
export function serializeStructuredData(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
