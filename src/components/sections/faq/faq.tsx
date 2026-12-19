"use client";

/**
 * FAQ acessivel.
 *
 * `<button>` real com `aria-expanded` e `aria-controls`. A abertura usa
 * transicao de `grid-template-rows` (0fr → 1fr) em CSS puro: nao ha altura
 * fixa animada, e a resposta chega em 260ms sem passar por GSAP.
 *
 * Resposta fechada = `hidden="until-found"`: sai da arvore de acessibilidade
 * (o leitor de tela nao le onze respostas fechadas), mas a busca do navegador
 * (Ctrl+F) ainda encontra o texto; o navegador abre o painel e dispara
 * `beforematch`, que sincroniza o estado. O React 19 so escreve `hidden` como
 * booleano, entao o atributo e mantido pelo DOM, aqui, e nunca e prop.
 * A saida espera o fim da transicao para esconder; sob movimento reduzido
 * (sem transicao) esconde na hora.
 *
 * Sem JavaScript (`@media (scripting: none)` no CSS), todas as respostas
 * ficam abertas e legiveis.
 *
 * Um item aberto por vez, para manter a lista escaneavel.
 */

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import { ChevronDown } from "@/components/ui/icons";
import { faq } from "@/content/faq";
import { ui } from "@/content/ui";

/** Teto de espera pelo `transitionend` da saida (a transicao dura 260ms). */
const CLOSE_FALLBACK_MS = 400;

export function Faq() {
  const baseId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  /** Item aberto no render anterior: o unico que fecha com transicao. */
  const previousOpen = useRef<string | null>(null);

  // Sincroniza `hidden="until-found"` com o estado, antes da pintura.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const closing = previousOpen.current;
    previousOpen.current = openId;
    const timers: number[] = [];
    const listeners: [HTMLElement, (event: TransitionEvent) => void][] = [];

    list.querySelectorAll<HTMLElement>("[data-faq-panel]").forEach((panel) => {
      const id = panel.dataset.faqPanel;

      if (id === openId) {
        panel.removeAttribute("hidden");
        return;
      }
      if (panel.hasAttribute("hidden")) return;

      const hide = () => {
        if (panel.dataset.open !== "true") panel.setAttribute("hidden", "until-found");
      };

      if (reduce || id !== closing) {
        hide();
        return;
      }

      const onEnd = (event: TransitionEvent) => {
        if (event.target === panel && event.propertyName === "grid-template-rows") hide();
      };
      panel.addEventListener("transitionend", onEnd);
      listeners.push([panel, onEnd]);
      timers.push(window.setTimeout(hide, CLOSE_FALLBACK_MS));
    });

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      listeners.forEach(([panel, onEnd]) => panel.removeEventListener("transitionend", onEnd));
    };
  }, [openId]);

  // Busca do navegador num painel fechado: o navegador ja tirou o `hidden`;
  // o estado passa a dizer que o item esta aberto.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const onBeforeMatch = (event: Event) => {
      const panel = event.target instanceof HTMLElement ? event.target : null;
      const id = panel?.dataset.faqPanel;
      if (id) setOpenId(id);
    };

    list.addEventListener("beforematch", onBeforeMatch);
    return () => list.removeEventListener("beforematch", onBeforeMatch);
  }, []);

  return (
    <section id="faq" className="rt-section" aria-labelledby="faq-title">
      <div className="rt-container grid gap-12 lg:grid-cols-12 lg:gap-16">
        <header className="lg:col-span-4">
          <p className="rt-eyebrow">{ui.faq.eyebrow}</p>
          <div className="rt-rule-gold mt-4 mb-6" />
          <h2 id="faq-title" className="rt-section-title">
            {ui.faq.title}
          </h2>
          <p className="rt-lead mt-5">{ui.faq.lead}</p>
        </header>

        <ul ref={listRef} className="rt-faq-list lg:col-span-8">
          {faq.map((item) => {
            const open = openId === item.id;
            const panelId = `${baseId}-${item.id}-panel`;
            const buttonId = `${baseId}-${item.id}-button`;

            return (
              <li key={item.id} className="border-b border-[var(--rt-line)] first:border-t">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenId(open ? null : item.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left text-[1.0625rem] font-medium text-[var(--color-ink)] transition-colors duration-200 hover:text-[var(--color-blue-soft)]"
                  >
                    {item.question}
                    <ChevronDown
                      className={`rt-acc-chevron shrink-0 text-[var(--color-ink-dim)] transition-transform duration-[220ms] ease-[var(--ease)] motion-reduce:transition-none ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </h3>

                {/* `hidden` e mantido pelo efeito acima (ver o topo do arquivo). */}
                <div
                  id={panelId}
                  // Regiao so quando aberta: catorze regioes vazias poluiam a
                  // lista de marcos do leitor de tela.
                  role={open ? "region" : undefined}
                  aria-labelledby={open ? buttonId : undefined}
                  data-faq-panel={item.id}
                  data-open={open}
                  className="rt-acc-panel"
                >
                  <div className="rt-acc-inner">
                    <p className="rt-prose pb-6">{item.answer}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
