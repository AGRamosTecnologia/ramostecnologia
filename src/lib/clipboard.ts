/**
 * Copia texto para a area de transferencia.
 *
 * Ordem de tentativas:
 *   1. `navigator.clipboard.writeText` — navegadores atuais em contexto seguro;
 *   2. `document.execCommand("copy")` sobre um textarea temporario — webviews
 *      (ex.: navegador interno do Instagram) sem Clipboard API ou que a negam.
 *
 * Retorna `false` quando nenhuma funcionou; quem chama oferece a copia manual.
 */
export async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permissao negada ou API parcial: cai para o metodo legado.
    }
  }

  return copyTextSync(text);
}

/**
 * Copia de forma SINCRONA (textarea + `execCommand("copy")`), ainda dentro do
 * gesto do usuario. Usada quando, no mesmo clique, uma nova aba vai abrir:
 * depois que a aba abre, o documento perde o foco e a Clipboard API recusa
 * a escrita.
 */
export function copyTextSync(text: string): boolean {
  if (typeof document === "undefined") return false;

  const previousFocus = document.activeElement as HTMLElement | null;
  // Dentro do dialogo aberto, para nao sair da area modal.
  const host = previousFocus?.closest<HTMLElement>("[role='dialog']") ?? document.body;

  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.setAttribute("aria-hidden", "true");
  field.tabIndex = -1;
  // 16px evita o zoom automatico do iOS ao selecionar.
  Object.assign(field.style, {
    position: "fixed",
    top: "0",
    left: "0",
    width: "1px",
    height: "1px",
    opacity: "0",
    fontSize: "16px",
    pointerEvents: "none",
  });

  host.appendChild(field);

  let copied = false;
  try {
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, text.length);
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  } finally {
    field.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }

  return copied;
}
