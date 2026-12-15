/**
 * Abertura de destinos externos (WhatsApp, Direct do Instagram).
 *
 * No celular — inclusive no navegador interno do Instagram, que costuma
 * descartar novas abas — a navegacao e de topo. No desktop, nova aba
 * detectavel: o retorno diz apenas o que o codigo sabe de fato.
 */

/**
 * - `same-tab`: navegacao de topo iniciada;
 * - `new-tab`: o navegador devolveu uma nova aba (nao garante que carregou);
 * - `blocked`: o navegador recusou a nova aba (bloqueio de pop-up).
 */
export type ExternalOpenMode = "same-tab" | "new-tab" | "blocked";

/** Toque como entrada principal: celular e tablet. */
export function prefersSameTab(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
}

/**
 * Reserva uma aba vazia de forma SINCRONA, ainda dentro do gesto do usuario.
 * Permite abrir o destino depois de um `await` (ex.: copiar a mensagem) sem
 * depender da ativacao transitoria do gesto, que alguns navegadores
 * (Safari) nao preservam atraves de operacoes assincronas.
 */
export function reserveTab(): Window | null {
  const tab = window.open("", "_blank");
  // Com `noopener` o retorno seria sempre `null` e nada seria detectavel.
  // Cortar o `opener` em seguida mantem a nova pagina sem acesso a esta.
  if (tab) tab.opener = null;
  return tab;
}

/**
 * Leva ao destino. Chamar dentro do gesto do usuario, ou passar uma aba ja
 * reservada por `reserveTab()` antes de qualquer `await`.
 */
export function openExternal(url: string, reserved?: Window | null): ExternalOpenMode {
  if (prefersSameTab()) {
    reserved?.close();
    // Navegacao de topo nao depende de ativacao do usuario.
    window.location.assign(url);
    return "same-tab";
  }

  const tab = reserved === undefined ? reserveTab() : reserved;
  if (!tab) return "blocked";

  tab.location.href = url;
  return "new-tab";
}
