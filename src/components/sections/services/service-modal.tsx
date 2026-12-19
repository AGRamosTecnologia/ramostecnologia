"use client";

/**
 * Detalhe de um serviço.
 *
 * O CTA "Quero este serviço" abre o formulario ja com o serviço preenchido —
 * o visitante nao precisa selecionar de novo o que acabou de ler.
 */

import { useContact } from "@/components/providers/contact-provider";
import { ArrowRight, Check } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";
import { findService, type ServiceId } from "@/content/services";
import { ui } from "@/content/ui";
import { useLastPresent } from "@/lib/use-last-present";

type ServiceModalProps = {
  serviceId: ServiceId | null;
  onClose: () => void;
  /** Alvo de foco ao fechar quando o gatilho nao recebeu foco (Safari/iOS). */
  returnFocus?: () => HTMLElement | null | undefined;
};

export function ServiceModal({ serviceId, onClose, returnFocus }: ServiceModalProps) {
  const { openForm } = useContact();
  // O conteudo do ultimo serviço fica no painel durante a saida (titulo nunca
  // vazio com o dialogo ainda na arvore); `open` segue o id atual.
  const shownId = useLastPresent(serviceId);
  const service = shownId ? findService(shownId) : undefined;

  return (
    <Modal
      open={Boolean(serviceId && service)}
      onClose={onClose}
      returnFocus={returnFocus}
      eyebrow={ui.serviceModal.eyebrow}
      title={service?.name ?? ""}
      footer={
        <>
          <button
            type="button"
            onClick={(event) =>
              service && openForm(service.id, { returnFocus: event.currentTarget })
            }
            className="rt-btn rt-btn-primary flex-1"
          >
            {ui.serviceModal.request}
            <ArrowRight size={18} />
          </button>
          <button type="button" onClick={onClose} className="rt-btn rt-btn-secondary">
            {ui.serviceModal.back}
          </button>
        </>
      }
    >
      {service ? (
        <div className="flex flex-col gap-6">
          {service.detail.map((paragraph) => (
            <p key={paragraph} className="rt-prose">
              {paragraph}
            </p>
          ))}

          <div>
            <h3 className="rt-eyebrow mb-4">{ui.serviceModal.includesTitle}</h3>
            <ul className="flex flex-col gap-3">
              {service.includes.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[var(--color-ink-muted)]">
                  <Check className="mt-1 shrink-0 text-[var(--color-blue-soft)]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[10px] border border-[var(--rt-line)] bg-[var(--color-navy-800)] p-4">
            <h3 className="rt-eyebrow mb-2">{ui.serviceModal.bestForTitle}</h3>
            <p className="text-[length:var(--fs-body)] text-[var(--color-ink-muted)]">
              {service.bestFor}
            </p>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
