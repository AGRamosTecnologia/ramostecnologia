"use client";

/**
 * Manutencao, hospedagem, dominio e suporte — continuidade apos a entrega.
 *
 * Diferencia explicitamente correcao, manutencao, nova funcionalidade e
 * suporte mensal. Sem planos, sem valores, sem pacotes inventados.
 *
 * Client Component porque cada CTA abre o formulario com a categoria
 * correspondente ja selecionada.
 */

import { useContact } from "@/components/providers/contact-provider";
import { ArrowRight } from "@/components/ui/icons";
import { Reveal, RevealRoot } from "@/components/ui/reveal";
import { supportDistinctions, supportServices } from "@/content/services";

export function Support() {
  const { openForm } = useContact();

  return (
    <section
      id="suporte"
      className="rt-section border-y border-[var(--rt-line)] bg-[var(--color-navy-800)]"
      aria-labelledby="support-title"
    >
      <RevealRoot className="rt-container">
        <Reveal className="max-w-[46rem]">
          <p className="rt-eyebrow">Depois da entrega</p>
          <div className="rt-rule-gold mt-4 mb-6" />
          <h2
            id="support-title"
            className="text-[length:var(--fs-h2)] leading-[1.1] tracking-[-0.02em]"
          >
            Manutenção, hospedagem, domínio e suporte
          </h2>
          <p className="rt-lead mt-5">
            Publicar não é o fim do projeto. Estes serviços mantêm o que foi entregue no ar e
            atualizado.
          </p>
        </Reveal>

        <ul className="mt-14 grid gap-4 md:grid-cols-2">
          {supportServices.map((service, index) => (
            <Reveal
              key={service.id}
              as="li"
              delay={index * 60}
              className="rt-card flex flex-col p-6"
            >
              <h3 className="font-[family-name:var(--font-display)] text-[1.125rem] leading-tight">
                {service.name}
              </h3>
              <p className="mt-2 text-[0.9375rem] text-[var(--color-ink-muted)]">
                {service.summary}
              </p>
              <p className="rt-prose mt-3 text-[0.875rem]">{service.detail}</p>

              <button
                type="button"
                onClick={() => openForm(service.id)}
                className="rt-btn rt-btn-ghost mt-6 self-start !px-0 text-[var(--color-blue-soft)]"
              >
                Falar sobre {service.name.toLowerCase()}
                <ArrowRight size={16} />
              </button>
            </Reveal>
          ))}
        </ul>

        <Reveal className="mt-12">
          <h3 className="rt-eyebrow mb-6">O que é cada coisa</h3>
          <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {supportDistinctions.map((item) => (
              <div key={item.id} className="border-t border-[var(--rt-line)] pt-4">
                <dt className="font-[family-name:var(--font-display)] text-[1rem] text-[var(--color-champagne)]">
                  {item.term}
                </dt>
                <dd className="mt-2 text-[0.875rem] leading-relaxed text-[var(--color-ink-muted)]">
                  {item.definition}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </RevealRoot>
    </section>
  );
}
