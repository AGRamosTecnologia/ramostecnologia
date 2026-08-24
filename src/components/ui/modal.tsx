"use client";

/**
 * Modal acessivel.
 *
 * `role="dialog"` + `aria-modal`, rotulado pelo proprio titulo, focus trap,
 * fechamento por Esc e por overlay, restauracao de foco no gatilho e trava de
 * scroll do body.
 *
 * Movimento por CSS puro, nao por GSAP: entrada 280ms, saida 180ms (~0.64x).
 * Sob `prefers-reduced-motion`, so ha troca de opacidade em 120ms, sem transform.
 */

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { Close } from "./icons";

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

const EXIT_MS = 180;

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Linha curta acima do titulo (categoria, indice). */
  eyebrow?: string;
  children: ReactNode;
  /** Acoes fixadas no rodape do painel. */
  footer?: ReactNode;
};

export function Modal({ open, onClose, title, eyebrow, children, footer }: ModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  /** Elemento que abriu o modal — o foco volta para ele ao fechar. */
  const triggerRef = useRef<HTMLElement | null>(null);

  /** Continua renderizado durante a saida, para a transicao acontecer. */
  const [present, setPresent] = useState(open);
  const [entered, setEntered] = useState(false);

  // Monta assim que abre e adia a desmontagem para a transicao de saida.
  //
  // O par `present`/`prevOpen` anterior espelhava `open` em DUAS variaveis de
  // estado. Com tres modais irmaos, elas saiam de sincronia: o painel chegava
  // ao DOM, os efeitos nunca rodavam e `present` voltava a false em ~35ms — o
  // dialogo abria e sumia sozinho, sem ninguem chamar `onClose`. Aqui a
  // condicao le o proprio `present`, entao nao ha segunda copia para divergir.
  if (open && !present) setPresent(true);
  if (!open && entered) setEntered(false);

  // Saida: o `setState` mora no callback do timer, nao no corpo do efeito.
  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => setPresent(false), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Entrada no quadro seguinte, ja com o painel no DOM — sem isso a transicao
  // de abertura nao teria estado inicial para interpolar.
  useEffect(() => {
    if (!open || !present) return;
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, [open, present]);

  // Guarda o gatilho e devolve o foco a ele no fechamento.
  useEffect(() => {
    if (!open) return;

    triggerRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 40);

    return () => {
      window.clearTimeout(focusTimer);
      triggerRef.current?.focus?.();
    };
  }, [open]);

  // Trava o scroll do body enquanto qualquer modal estiver aberto.
  useEffect(() => {
    if (!present) return;

    document.body.setAttribute("data-scroll-locked", "true");
    return () => document.body.removeAttribute("data-scroll-locked");
  }, [present]);

  // Esc fecha; Tab circula dentro do painel.
  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;

      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (item) => item.offsetParent !== null,
      );
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [onClose],
  );

  // Durante o SSR nao ha `document` — e `open` e sempre false no primeiro
  // render, entao nada e perdido na hidratacao.
  if (typeof document === "undefined" || !present) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center p-0 sm:items-center sm:p-6"
      data-state={entered ? "open" : "closed"}
      onKeyDown={onKeyDown}
    >
      {/* Overlay: clique fecha. Nao recebe foco — o botao de fechar cobre isso. */}
      <div
        className="absolute inset-0 bg-[rgba(5,7,15,0.78)] backdrop-blur-md transition-opacity duration-200 data-[state=closed]:opacity-0 data-[state=open]:opacity-100 motion-reduce:transition-none"
        data-state={entered ? "open" : "closed"}
        onClick={onClose}
        aria-hidden
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-state={entered ? "open" : "closed"}
        className={[
          "relative flex max-h-[88vh] w-full flex-col overflow-hidden",
          "rounded-t-[24px] sm:w-[min(100%,46rem)] sm:rounded-[24px]",
          "border border-[var(--rt-line-strong)] bg-[var(--color-navy-700)]",
          "shadow-[var(--shadow-raised)]",
          "transition-[opacity,transform] duration-[280ms] ease-[var(--ease)]",
          "data-[state=closed]:duration-[180ms]",
          "data-[state=closed]:translate-y-3 data-[state=closed]:opacity-0 data-[state=closed]:sm:scale-[0.98]",
          "data-[state=open]:translate-y-0 data-[state=open]:opacity-100 data-[state=open]:sm:scale-100",
          "motion-reduce:transform-none motion-reduce:transition-opacity motion-reduce:duration-[120ms]",
        ].join(" ")}
      >
        <header className="flex items-start justify-between gap-4 border-b border-[var(--rt-line)] px-6 py-5 sm:px-8">
          <div className="min-w-0">
            {eyebrow ? <p className="rt-eyebrow mb-2">{eyebrow}</p> : null}
            <h2
              id={titleId}
              className="text-[length:var(--fs-h3)] leading-tight tracking-[-0.01em]"
            >
              {title}
            </h2>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-[10px] border border-[var(--rt-line)] text-[var(--color-ink-muted)] transition-colors duration-200 hover:border-[var(--rt-line-strong)] hover:text-[var(--color-ink)]"
          >
            <Close />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-8">{children}</div>

        {footer ? (
          <footer className="flex flex-col gap-3 border-t border-[var(--rt-line)] px-6 py-5 sm:flex-row sm:px-8">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
