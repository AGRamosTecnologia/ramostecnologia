import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";

import { ContactProvider } from "@/components/providers/contact-provider";
import { ScrollKeeper } from "@/components/layout/scroll-keeper";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { WhatsappFloat } from "@/components/layout/whatsapp-float";
import { brandColors } from "@/config/brand";
import { siteUrl } from "@/config/env";
import { seo } from "@/content/seo";
import { company, founders, locale } from "@/content/site";
import { ui } from "@/content/ui";
import { buildStructuredData, serializeStructuredData } from "@/lib/structured-data";

import "./globals.css";

/**
 * Tri-stack tipografico, self-hosted pelo `next/font` — nenhuma requisicao a
 * CDN externa. Ver design-system/ramos-tecnologia/MASTER.md §2.
 */
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

/**
 * `metadataBase` e `canonical` so existem quando o dominio real for
 * configurado (`NEXT_PUBLIC_SITE_URL`). Nenhum dominio e inventado.
 *
 * A imagem de Open Graph e gerada no build por `og.png/route.tsx` (ver la por
 * que nao e a convencao `opengraph-image`). O cartao do X herda titulo,
 * descricao e imagem do Open Graph; aqui so se escolhe o formato grande.
 * Sitemap, robots e manifesto: `sitemap.ts`, `robots.ts` e `manifest.ts`.
 */
export const metadata: Metadata = {
  title: {
    default: seo.title,
    template: `%s · ${company.name}`,
  },
  description: seo.description,
  applicationName: company.name,
  authors: founders.map((founder) => ({ name: founder.name })),
  ...(siteUrl ? { metadataBase: new URL(siteUrl), alternates: { canonical: "/" } } : {}),
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: company.name,
    title: seo.title,
    description: seo.description,
    // URL e imagem precisam ser absolutas: sem dominio, nao saem (o Next
    // completaria com `localhost`).
    ...(siteUrl
      ? {
          url: "/",
          images: [
            {
              url: seo.ogImage.path,
              width: seo.ogImage.width,
              height: seo.ogImage.height,
              type: "image/png",
              alt: seo.ogImage.alt,
            },
          ],
        }
      : {}),
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: brandColors.navy900,
  colorScheme: "dark",
};

/** JSON-LD da organizacao e do site (so com o dominio configurado). */
const structuredData = buildStructuredData();

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang={locale}
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <a href="#conteudo" className="rt-skip">
          {ui.a11y.skipToContent}
        </a>

        <ContactProvider>
          <SiteHeader />
          <main id="conteudo">{children}</main>
          <SiteFooter />
          <WhatsappFloat />
          <ScrollKeeper />
        </ContactProvider>

        {/* Dados, nao codigo: `<script>` nativo, nao `next/script`. */}
        {structuredData ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: serializeStructuredData(structuredData) }}
          />
        ) : null}
      </body>
    </html>
  );
}
