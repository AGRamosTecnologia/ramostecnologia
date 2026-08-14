"use client";

/**
 * FAQ acessivel.
 *
 * `<button>` real com `aria-expanded` e `aria-controls`. A abertura usa
 * transicao de `grid-template-rows` (0fr → 1fr) em CSS puro: nao ha altura
 * fixa animada, e a resposta chega em 260ms sem passar por GSAP.
 *
 * Um item aberto por vez, para manter a lista escaneavel.
 */

import { useId, useState } from "react";

import { ChevronDown } from "@/components/ui/icons";
import { faq } from "@/content/faq";

export function Faq() {
  const baseId = useId();
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section id="faq" className="rt-section" aria-labelledby="faq-title">
      <div className="rt-container grid gap-12 lg:grid-cols-12 lg:gap-16">
        <header className="lg:col-span-4">
          <p className="rt-eyebrow">Perguntas frequentes</p>
          <div className="rt-rule-gold mt-4 mb-6" />
          <h2
            id="faq-title"
            className="text-[length:var(--fs-h2)] leading-[1.1] tracking-[-0.02em]"
          >
            O que costumam perguntar
          </h2>
          <p className="rt-lead mt-5">
            Se a sua dúvida não estiver aqui, envie pelo formulário — respondemos diretamente.
          </p>
        </header>

        <ul className="lg:col-span-8">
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
                      className={`shrink-0 text-[var(--color-ink-dim)] transition-transform duration-[220ms] ease-[var(--ease)] motion-reduce:transition-none ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  data-open={open}
                  className="rt-acc-panel"
                >
                  <div className="rt-acc-inner">
                    <p className="rt-prose pb-6 text-[0.9375rem]">{item.answer}</p>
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
