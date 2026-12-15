"use client";

/**
 * Botao flutuante de WhatsApp.
 *
 * Nao e renderizado enquanto o numero real nao estiver configurado — um botao
 * que leva a lugar nenhum e pior do que a ausencia dele.
 *
 * O pulso e discreto, pausa no hover e no foco, e para completamente sob
 * `prefers-reduced-motion`.
 *
 * Continua sendo um `<a href>` real (funciona sem JS). No celular — inclusive
 * no navegador interno do Instagram, que costuma descartar novas abas — o
 * clique vira navegacao de topo; no desktop segue a nova aba do proprio link.
 */

import { WhatsApp } from "@/components/ui/icons";
import { isWhatsappConfigured, whatsappNumber } from "@/config/env";
import { openExternal, prefersSameTab } from "@/lib/open-external";

export function WhatsappFloat() {
  if (!isWhatsappConfigured || !whatsappNumber) return null;

  const message = encodeURIComponent(
    "Olá! Vim pelo site da Ramos Tecnologia e gostaria de conversar sobre um projeto.",
  );

  const href = `https://wa.me/${whatsappNumber}?text=${message}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => {
        if (!prefersSameTab()) return;
        event.preventDefault();
        openExternal(href);
      }}
      className="rt-wa-float"
      aria-label="Conversar pelo WhatsApp"
    >
      <span className="rt-wa-pulse" data-ambient-motion="" aria-hidden />
      <WhatsApp />
    </a>
  );
}
