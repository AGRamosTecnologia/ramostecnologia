"use client";

/**
 * Header.
 *
 * Comeca transparente e integrado ao Hero; condensa ao sair dele. O progresso
 * de leitura e escrito em uma CSS custom property dentro de `onUpdate` — nunca
 * em `setState`, que dispararia render do React a cada frame de scroll.
 *
 * Mapa de motion em `docs/V2-MOTION-MAP.md` §3.1.
 */

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { useContact } from "@/components/providers/contact-provider";
import { Close, Menu } from "@/components/ui/icons";
import { brandSymbol } from "@/config/brand";
import { company, navLinks } from "@/content/site";
import { ui } from "@/content/ui";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { lockScroll } from "@/lib/scroll-lock";

export function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { openForm } = useContact();

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const context = gsap.context(() => {
      // Estado condensado. Reversivel ao subir.
      ScrollTrigger.create({
        start: "top -80",
        end: 99999,
        onToggle: (self) => {
          header.dataset.state = self.isActive ? "condensed" : "top";
        },
      });

      // Progresso de leitura: escrito direto no DOM, sem render do React.
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          header.style.setProperty("--progress", String(self.progress));
        },
      });
    }, header);

    return () => context.revert();
  }, []);

  // Esc fecha o menu mobile.
  useEffect(() => {
    if (!menuOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    const releaseScroll = lockScroll();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      releaseScroll();
    };
  }, [menuOpen]);

  return (
    <header ref={headerRef} data-state="top" className="rt-header">
      <div className="rt-header-inner">
        <a href="#inicio" className="rt-wordmark">
          {/* Simbolo oficial da marca. Dimensoes explicitas evitam layout shift;
              o nome ao lado permanece em texto, que continua legivel em 72px de
              header — o lockup completo teria a palavra ilegivel nesse tamanho. */}
          <Image
            src={brandSymbol.src}
            alt=""
            width={brandSymbol.width}
            height={brandSymbol.height}
            className="rt-wordmark-mark"
            priority
          />
          {/* Em telas estreitas o nome fica so para leitores de tela: o
              simbolo identifica a marca e cede espaco ao CTA do header. */}
          <span className="rt-wordmark-name">{company.name}</span>
        </a>

        <nav aria-label={ui.header.navLabel} className="rt-nav">
          {navLinks.map((link) => (
            <a key={link.id} href={`#${link.id}`} className="rt-nav-link">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {/* Visivel em todos os tamanhos: no celular e o unico CTA da
              primeira dobra fora do Hero. Rotulo curto abaixo de `md`. */}
          <button
            type="button"
            onClick={(event) => openForm(undefined, { returnFocus: event.currentTarget })}
            className="rt-btn rt-btn-primary rt-header-cta"
          >
            <span className="md:hidden">{ui.header.ctaShort}</span>
            <span className="hidden md:inline">{ui.header.cta}</span>
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="rt-mobile-menu"
            aria-label={menuOpen ? ui.header.closeMenu : ui.header.openMenu}
            className="grid h-11 w-11 cursor-pointer place-items-center rounded-[10px] border border-[var(--rt-line)] text-[var(--color-ink)] lg:hidden"
          >
            {menuOpen ? <Close /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Barra de progresso: informacao de leitura, mantida sob reduced motion. */}
      <span className="rt-progress" aria-hidden />

      <div
        id="rt-mobile-menu"
        data-open={menuOpen}
        className="rt-mobile-menu"
        hidden={!menuOpen}
      >
        <nav aria-label={ui.header.mobileNavLabel} className="flex flex-col">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={() => setMenuOpen(false)}
              className="border-b border-[var(--rt-line)] py-4 font-[family-name:var(--font-display)] text-[1.5rem] text-[var(--color-ink)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            // O botao do menu fica oculto ao fechar: o foco volta ao botao
            // que abre o menu quando o formulario for fechado.
            openForm(undefined, { returnFocus: menuButtonRef.current });
          }}
          className="rt-btn rt-btn-primary mt-8 w-full"
        >
          {ui.header.cta}
        </button>
      </div>
    </header>
  );
}
