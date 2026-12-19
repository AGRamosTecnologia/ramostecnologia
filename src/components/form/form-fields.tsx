"use client";

/**
 * Campos de formulario.
 *
 * Regras aplicadas: label sempre visivel (placeholder nunca e label);
 * erro proximo ao campo, com `role="alert"` e `aria-invalid`; texto de apoio
 * associado por `aria-describedby`; fonte de 16px para nao disparar zoom no iOS.
 */

import type { ReactNode } from "react";

import { ui } from "@/content/ui";

const FIELD_CLASS = [
  "w-full rounded-[10px] border border-[var(--rt-line)] bg-[var(--color-navy-800)]",
  "px-4 py-3 text-[1rem] text-[var(--color-ink)]",
  "placeholder:text-[var(--color-ink-subtle)]",
  "transition-[border-color,box-shadow] duration-[180ms] ease-[var(--ease)]",
  "focus-visible:border-[var(--color-blue)] focus-visible:shadow-[var(--glow-blue)] focus-visible:outline-none",
  "aria-[invalid=true]:border-[var(--color-danger)]",
].join(" ");

type FieldShellProps = {
  id: string;
  label: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  children: (props: {
    id: string;
    className: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  }) => ReactNode;
};

export function Field({ id, label, optional, hint, error, children }: FieldShellProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[0.9375rem] font-medium text-[var(--color-ink)]">
        {label}
        {optional ? (
          <span className="ml-2 font-normal text-[var(--color-ink-subtle)]">
            {ui.form.optional}
          </span>
        ) : null}
      </label>

      {children({
        id,
        className: FIELD_CLASS,
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy,
      })}

      {/* A mensagem de erro vem antes da dica: e a informacao mais urgente. */}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-[length:var(--fs-sm)] leading-snug text-[var(--color-danger)]"
        >
          {error}
        </p>
      ) : null}

      {hint ? (
        <p
          id={hintId}
          className="text-[length:var(--fs-sm)] leading-snug text-[var(--color-ink-subtle)]"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
