/**
 * Rodape.
 *
 * Ausencias honestas: e-mail e telefone nao aparecem enquanto nao existirem.
 * Nenhum canal falso, nenhum endereco inventado.
 *
 * Server Component — `contactEmail` e resolvido em build a partir da variavel
 * de ambiente e simplesmente nao renderiza nada quando ausente.
 */

import Image from "next/image";

import { Instagram } from "@/components/ui/icons";
import { brandSymbol } from "@/config/brand";
import { contactEmail } from "@/config/env";
import { services, supportServices } from "@/content/services";
import { commercialTerms, company, navLinks, socialLinks } from "@/content/site";
import { ui } from "@/content/ui";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--rt-line)] bg-[var(--color-void)] pt-16 pb-10">
      <div className="rt-container">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="rt-wordmark !text-[1.125rem]">
              <Image
                src={brandSymbol.src}
                alt=""
                width={brandSymbol.width}
                height={brandSymbol.height}
                className="rt-wordmark-mark"
              />
              {company.name}
            </p>
            <p className="rt-prose mt-4 max-w-[34ch]">{company.tagline}</p>
            <p className="mt-4 text-[0.9375rem] text-[var(--color-champagne)]">
              {company.coverage}
            </p>
          </div>

          <div className="lg:col-span-3">
            <h2 className="rt-eyebrow mb-4">{ui.footer.servicesTitle}</h2>
            <ul className="flex flex-col gap-2 text-[0.9375rem] text-[var(--color-ink-muted)]">
              {services.map((service) => (
                <li key={service.id}>{service.name}</li>
              ))}
              {supportServices.map((service) => (
                <li key={service.id}>{service.name}</li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="rt-eyebrow mb-2">{ui.footer.navTitle}</h2>
            {/* Sem `gap`: cada link ja tem 44px de altura (area de toque); o
                passo entre eles fica no proprio alvo. */}
            <ul className="flex flex-col text-[0.9375rem]">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <a href={`#${link.id}`} className="rt-link rt-link-target">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="rt-eyebrow mb-2">{ui.footer.contactTitle}</h2>

            <ul className="flex flex-col text-[0.9375rem]">
              {socialLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 text-[var(--color-ink-muted)] transition-colors duration-200 hover:text-[var(--color-ink)]"
                  >
                    <Instagram size={18} />
                    {link.handle}
                  </a>
                </li>
              ))}

              {/* Renderiza apenas se o e-mail profissional ja existir. */}
              {contactEmail ? (
                <li>
                  <a href={`mailto:${contactEmail}`} className="rt-link rt-link-target">
                    {contactEmail}
                  </a>
                </li>
              ) : null}
            </ul>

            <h2 className="rt-eyebrow mt-8 mb-4">{ui.footer.termsTitle}</h2>
            <ul className="flex flex-col gap-2 text-[0.875rem] text-[var(--color-ink-dim)]">
              {commercialTerms.map((term) => (
                <li key={term.id}>{term.label}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-[var(--rt-line)] pt-6 text-[0.8125rem] text-[var(--color-ink-dim)] sm:flex-row sm:items-center sm:justify-between">
          <p>{ui.footer.copyright(year)}</p>
          <p>{ui.footer.credit}</p>
        </div>
      </div>
    </footer>
  );
}
