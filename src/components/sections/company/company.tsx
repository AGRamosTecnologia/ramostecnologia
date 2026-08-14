/**
 * Ramos Tecnologia — secao de RESPIRO.
 *
 * A empresa como proxima, tecnologica e capaz de resolver problemas.
 * NAO e uma grande agencia: sem equipe inventada, sem escritorio,
 * sem departamentos, sem numeros.
 *
 * Server Component.
 */

import { Reveal, RevealRoot } from "@/components/ui/reveal";
import { company, companyPillars } from "@/content/site";

export function Company() {
  return (
    <section id="empresa" className="rt-section-tight relative" aria-labelledby="company-title">
      <RevealRoot className="rt-container">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="rt-eyebrow">A empresa</p>
            <div className="rt-rule-gold mt-4 mb-6" />
            <h2
              id="company-title"
              className="text-[length:var(--fs-h2)] leading-[1.1] tracking-[-0.02em]"
            >
              {company.name}
            </h2>
            <p className="rt-lead mt-5">
              {company.shortDescription} {company.coverage}, com contato direto entre você e
              quem desenvolve.
            </p>
          </Reveal>

          <div className="lg:col-span-7">
            <ul className="flex flex-col">
              {companyPillars.map((pillar, index) => (
                <Reveal
                  key={pillar.id}
                  as="li"
                  delay={index * 60}
                  className="border-t border-[var(--rt-line)] py-6 first:border-t-0 first:pt-0"
                >
                  <h3 className="font-[family-name:var(--font-display)] text-[1.125rem] leading-tight">
                    {pillar.title}
                  </h3>
                  <p className="rt-prose mt-2 text-[0.9375rem]">{pillar.description}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </RevealRoot>
    </section>
  );
}
