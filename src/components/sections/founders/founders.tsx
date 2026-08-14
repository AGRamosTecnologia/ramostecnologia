/**
 * Fundadores e desenvolvedores.
 *
 * PARIDADE ABSOLUTA entre Ana Luz e Paulo Luz: mesmo enquadramento, mesmo
 * tamanho, mesma hierarquia, mesmo tratamento e descricoes equivalentes.
 * O `delay` do reveal e IDENTICO para os dois — a paridade tambem e temporal,
 * ninguem entra primeiro.
 *
 * Somente "Ana Luz" e "Paulo Luz". Nomes civis completos nunca aparecem.
 *
 * Placeholder: frame abstrato 4:5. Sem pessoa generica, sem banco de imagens,
 * sem rosto gerado, sem silhueta que simule fotografia.
 * Ver `docs/V2-ASSETS-PENDING.md` §2.3-2.4.
 */

import { MediaFrame } from "@/components/ui/media-frame";
import { Reveal, RevealRoot } from "@/components/ui/reveal";
import { assets, type FounderAssetKey } from "@/config/assets";
import { founders } from "@/content/site";

export function Founders() {
  return (
    <section id="fundadores" className="rt-section" aria-labelledby="founders-title">
      <RevealRoot className="rt-container">
        <Reveal className="max-w-[44rem]">
          <p className="rt-eyebrow">Quem desenvolve</p>
          <div className="rt-rule-gold mt-4 mb-6" />
          <h2
            id="founders-title"
            className="text-[length:var(--fs-h2)] leading-[1.1] tracking-[-0.02em]"
          >
            Fundadores e desenvolvedores
          </h2>
          <p className="rt-lead mt-5">
            Você fala diretamente com quem escreve o código do seu projeto.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-10 sm:grid-cols-2 sm:gap-8 lg:gap-12">
          {founders.map((founder) => (
            /* delay identico: nenhum dos dois entra antes do outro. */
            <Reveal key={founder.id} as="article" delay={0} className="flex flex-col">
              <MediaFrame asset={assets.founders[founder.id as FounderAssetKey]} />

              <h3 className="mt-6 font-[family-name:var(--font-display)] text-[length:var(--fs-h3)] leading-tight">
                {founder.name}
              </h3>
              <p className="mt-1 text-[0.9375rem] text-[var(--color-champagne)]">
                {founder.role}
              </p>
              <p className="rt-prose mt-4 text-[0.9375rem]">{founder.description}</p>
            </Reveal>
          ))}
        </div>
      </RevealRoot>
    </section>
  );
}
