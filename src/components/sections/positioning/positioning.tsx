/**
 * Faixa de posicionamento — RESPIRO entre "O que muda" e a pilha de Serviços.
 *
 * Uma faixa horizontal baixa, assimetrica, para ser lida com calma: o rotulo
 * de um lado, os cinco pontos do outro. Sem marquee, sem pills, sem cards.
 * No celular vira uma lista vertical — nada de rolagem horizontal.
 *
 * Server Component: estrutura e texto saem no HTML. So a lista
 * (`PositioningList`) e client, para a revelacao de entrada.
 *
 * Conteudo: somente os cinco `positioningPoints` de `site.ts` (Storyboard,
 * cena 04). Dourado: uma vez, na hairline do rotulo.
 *
 * Mapa de motion em `docs/V2-MOTION-MAP.md` §3.4.
 */

import { positioningPoints } from "@/content/site";
import { ui } from "@/content/ui";

import { PositioningList } from "./positioning-list";

export function Positioning() {
  return (
    <section id="posicionamento" className="rt-positioning" aria-labelledby="positioning-title">
      <div className="rt-container rt-positioning-inner">
        <div className="rt-positioning-head">
          <div className="rt-rule-gold" />
          {/* Nome acessivel da secao. Discreto de proposito: a faixa e uma
              pausa, nao uma nova cena com titulo grande. */}
          <h2 id="positioning-title" className="rt-eyebrow mt-4">
            {ui.positioning.title}
          </h2>
        </div>

        <PositioningList>
          {positioningPoints.map((point, index) => (
            <li key={point.id} data-positioning-item className="rt-positioning-item">
              <span className="rt-positioning-index" aria-hidden>
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="rt-positioning-label">{point.label}</span>
            </li>
          ))}
        </PositioningList>
      </div>
    </section>
  );
}
