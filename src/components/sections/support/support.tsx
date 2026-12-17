/**
 * Manutencao, hospedagem, dominio e suporte — continuidade depois da
 * publicacao (Storyboard, cena 10).
 *
 * Composicao editorial assimetrica, no tom de "A empresa": a coluna estreita
 * apresenta a secao e as condicoes de pagamento e prazo; a coluna larga lista
 * os quatro servicos complementares em linhas separadas por hairline, cada um
 * com nome, resumo, detalhe e um CTA terciario que abre o formulario com
 * aquele servico ja selecionado. Nada de quatro cards identicos em fila.
 *
 * Sem planos, valores, pacotes, prazos ou garantias: so `supportServices` e
 * `commercialTerms`. Dourado: uma vez, na hairline do cabecalho. O CTA
 * primario (`--color-cta`) fica para as acoes principais da pagina.
 *
 * Server Component. Client: so o botao (`SupportCta`) e o `Reveal`
 * (MOTION-MAP §3.8), sem GSAP.
 */

import { Reveal, RevealRoot } from "@/components/ui/reveal";
import { supportServices } from "@/content/services";
import { commercialTerms } from "@/content/site";
import { ui } from "@/content/ui";

import { SupportCta } from "./support-cta";

export function Support() {
  return (
    <section id="suporte" className="rt-section rt-support" aria-labelledby="support-title">
      <RevealRoot className="rt-container">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="rt-eyebrow">{ui.support.eyebrow}</p>
              <div className="rt-rule-gold mt-4 mb-6" />
              <h2 id="support-title" className="rt-section-title">
                {ui.support.title}
              </h2>
              <p className="rt-lead mt-5">{ui.support.lead}</p>
            </Reveal>

            <Reveal delay={60} className="rt-support-terms">
              <h3 className="rt-eyebrow">{ui.support.termsTitle}</h3>
              <ul className="mt-4">
                {commercialTerms.map((term) => (
                  <li key={term.id}>{term.label}</li>
                ))}
              </ul>
            </Reveal>
          </div>

          <ul className="rt-support-list lg:col-span-7">
            {supportServices.map((service, index) => (
              <Reveal key={service.id} as="li" delay={index * 60} className="rt-support-item">
                <h3 className="rt-support-name">{service.name}</h3>

                <div className="rt-support-body">
                  <p className="text-[length:var(--fs-body)] leading-[1.55] text-[var(--color-ink)]">
                    {service.summary}
                  </p>
                  {"detail" in service && service.detail ? (
                    <p className="rt-prose mt-2 text-[length:var(--fs-sm)]">{service.detail}</p>
                  ) : null}
                  <SupportCta serviceId={service.id} label={ui.support.cta(service.name)} />
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </RevealRoot>
    </section>
  );
}
