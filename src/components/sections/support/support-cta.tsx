"use client";

/**
 * CTA de um servico complementar — a unica parte client da secao de suporte.
 *
 * Abre o formulario com o servico ja selecionado. O gatilho vai explicito
 * (`event.currentTarget`): o Safari/iOS nao foca `<button>` no clique, e sem
 * ele o foco nao voltaria a este botao ao fechar o formulario.
 */

import { useContact } from "@/components/providers/contact-provider";
import { ArrowRight } from "@/components/ui/icons";
import type { ServiceId } from "@/content/services";

type SupportCtaProps = {
  serviceId: ServiceId;
  label: string;
};

export function SupportCta({ serviceId, label }: SupportCtaProps) {
  const { openForm } = useContact();

  return (
    <button
      type="button"
      onClick={(event) => openForm(serviceId, { returnFocus: event.currentTarget })}
      className="rt-btn rt-support-cta"
    >
      {label}
      <ArrowRight size={16} />
    </button>
  );
}
