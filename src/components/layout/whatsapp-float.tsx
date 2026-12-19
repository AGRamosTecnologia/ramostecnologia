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
 *
 * Sai de cena enquanto um CTA marcado com `data-float-avoid` (o da chamada
 * final) estiver na tela: no celular o flutuante cobria a ponta desse CTA. O
 * CTA final ja e o caminho de contato daquele momento, entao nada se perde.
 * Fora de cena ele fica `inert` (fora da ordem de Tab e da arvore de
 * acessibilidade, nao so transparente); a volta e uma transicao de opacidade
 * e deslocamento curto no compositor, sem salto. O estado muda so quando o
 * IntersectionObserver informa uma travessia — nunca por quadro de rolagem.
 *
 * Enquanto o proprio flutuante tiver o foco, ele NAO sai de cena: ligar
 * `inert` num controle focado derruba o foco no `body` e o Tab seguinte
 * recomeca no topo da pagina. Ele sai quando perde o foco, se o CTA final
 * ainda estiver na tela. O foco nunca e movido por programa.
 */

import { useEffect, useState } from "react";

import { WhatsApp } from "@/components/ui/icons";
import { isWhatsappConfigured, whatsappNumber } from "@/config/env";
import { ui } from "@/content/ui";
import { openExternal, prefersSameTab } from "@/lib/open-external";

/**
 * Margem inferior do observador: o flutuante comeca a sair um pouco antes de
 * o CTA chegar a faixa de baixo da tela, onde ele fica.
 */
const AVOID_ROOT_MARGIN = "0px 0px 15% 0px";

function useAvoidTargetsInView(enabled: boolean): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const targets = document.querySelectorAll<HTMLElement>("[data-float-avoid]");
    if (targets.length === 0 || !("IntersectionObserver" in window)) return;

    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        setInView(visible.size > 0);
      },
      { rootMargin: AVOID_ROOT_MARGIN },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [enabled]);

  return inView;
}

export function WhatsappFloat() {
  const configured = isWhatsappConfigured && whatsappNumber !== null;
  const avoid = useAvoidTargetsInView(configured);
  const [focused, setFocused] = useState(false);
  const hidden = avoid && !focused;

  if (!configured) return null;

  const message = encodeURIComponent(ui.whatsappFloat.message);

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
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className="rt-wa-float"
      data-state={hidden ? "hidden" : "shown"}
      inert={hidden}
      aria-label={ui.whatsappFloat.label}
    >
      <span className="rt-wa-pulse" data-ambient-motion="" aria-hidden />
      <WhatsApp />
    </a>
  );
}
