/**
 * Trava de scroll do body com contador.
 *
 * Modais e o menu mobile podem se sobrepor por alguns quadros — ao abrir o
 * formulario a partir do detalhe de um serviço, o detalhe ainda esta saindo
 * quando o formulario ja entrou. Com um atributo liga/desliga, a saida do
 * primeiro removia a trava com o segundo aberto. Aqui cada dono recebe a sua
 * propria liberacao e o atributo so sai quando a ultima trava e liberada.
 *
 * Seguro sob React Strict Mode: o efeito duplicado trava, libera e trava de
 * novo, e a liberacao e idempotente — chamar duas vezes nao desconta duas.
 */

const ATTRIBUTE = "data-scroll-locked";

let locks = 0;

/** Trava o scroll e devolve a funcao que libera ESTA trava. */
export function lockScroll(): () => void {
  if (typeof document === "undefined") return () => {};

  locks += 1;
  if (locks === 1) document.body.setAttribute(ATTRIBUTE, "true");

  let released = false;

  return () => {
    if (released) return;
    released = true;

    locks = Math.max(0, locks - 1);
    if (locks === 0) document.body.removeAttribute(ATTRIBUTE);
  };
}
