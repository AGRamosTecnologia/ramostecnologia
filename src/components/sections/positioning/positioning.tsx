/**
 * Faixa de posicionamento — secao de RESPIRO entre o Hero e os Serviços.
 *
 * Somente os cinco pontos autorizados. Sem marquee infinito: a faixa e
 * adjacente a conteudo relevante e precisa ser lida com calma.
 *
 * Server Component. O unico client aqui e o wrapper `Reveal`.
 */

import { Reveal, RevealRoot } from "@/components/ui/reveal";
import { positioning } from "@/content/site";

export function Positioning() {
  return (
    <section
      className="rt-section-tight relative border-y border-[var(--rt-line)] bg-[var(--color-navy-800)]"
      aria-label="Posicionamento da Ramos Tecnologia"
    >
      <RevealRoot className="rt-container">
        <ul className="flex flex-wrap items-center gap-x-10 gap-y-5">
          {positioning.map((item, index) => (
            <Reveal
              key={item}
              as="li"
              delay={index * 70}
              className="flex items-center gap-3 text-[0.9375rem] text-[var(--color-ink-muted)]"
            >
              <span
                className="h-1 w-1 shrink-0 rounded-full bg-[var(--color-blue)]"
                aria-hidden
              />
              {item}
            </Reveal>
          ))}
        </ul>
      </RevealRoot>
    </section>
  );
}
