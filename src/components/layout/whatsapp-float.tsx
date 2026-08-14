"use client";

/**
 * Botao flutuante de WhatsApp.
 *
 * Nao e renderizado enquanto o numero real nao estiver configurado — um botao
 * que leva a lugar nenhum e pior do que a ausencia dele.
 *
 * O pulso e discreto, pausa no hover e no foco, e para completamente sob
 * `prefers-reduced-motion`.
 */

import { WhatsApp } from "@/components/ui/icons";
import { isWhatsappConfigured, whatsappNumber } from "@/config/env";

export function WhatsappFloat() {
  if (!isWhatsappConfigured || !whatsappNumber) return null;

  const message = encodeURIComponent(
    "Olá! Vim pelo site da Ramos Tecnologia e gostaria de conversar sobre um projeto.",
  );

  return (
    <a
      href={`https://wa.me/${whatsappNumber}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className="rt-wa-float"
      aria-label="Conversar pelo WhatsApp"
    >
      <span className="rt-wa-pulse" data-ambient-motion="" aria-hidden />
      <WhatsApp />
    </a>
  );
}
