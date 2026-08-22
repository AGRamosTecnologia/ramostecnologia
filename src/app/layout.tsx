import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";

import { ContactProvider } from "@/components/providers/contact-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { WhatsappFloat } from "@/components/layout/whatsapp-float";
import { siteUrl } from "@/config/env";
import { company, locale } from "@/content/site";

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

const description = `${company.shortDescription} ${company.coverage}.`;

/**
 * `metadataBase` e `canonical` so existem quando o dominio real for
 * configurado (`NEXT_PUBLIC_SITE_URL`). Nenhum dominio e inventado.
 * A imagem de Open Graph ainda nao existe — ver docs/V2-ASSETS-PENDING.md §2.8.
 */
export const metadata: Metadata = {
  title: {
    default: `${company.name} — ${company.tagline}`,
    template: `%s · ${company.name}`,
  },
  description,
  applicationName: company.name,
  authors: [{ name: "Ana Luz" }, { name: "Paulo Luz" }],
  ...(siteUrl ? { metadataBase: new URL(siteUrl), alternates: { canonical: "/" } } : {}),
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: company.name,
    title: `${company.name} — ${company.tagline}`,
    description,
    ...(siteUrl ? { url: siteUrl } : {}),
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#070b18",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang={locale}
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <a href="#conteudo" className="rt-skip">
          Pular para o conteúdo
        </a>

        <ContactProvider>
          <SiteHeader />
          <main id="conteudo">{children}</main>
          <SiteFooter />
          <WhatsappFloat />
        </ContactProvider>
      </body>
    </html>
  );
}
