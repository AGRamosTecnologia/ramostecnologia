/**
 * Fundadores e desenvolvedores.
 *
 * COMPOSICAO UNICA: uma so fotografia conjunta e um bloco de conteudo, em vez
 * de um card por pessoa. A paridade deixa de depender de dois cards espelhados
 * e passa a ser estrutural — Ana Luz e Paulo Luz ocupam a mesma linha, com o
 * mesmo peso tipografico e a mesma hierarquia.
 *
 * Somente "Ana Luz" e "Paulo Luz". Nomes civis completos nunca aparecem.
 *
 * A fotografia conjunta ainda sera produzida. Ate la o `MediaFrame` mostra a
 * composicao abstrata de marca e NAO faz nenhuma requisicao de imagem. O
 * caminho futuro esta centralizado em `assets.founders.together`.
 */

import { MediaFrame } from "@/components/ui/media-frame";
import { Reveal, RevealRoot } from "@/components/ui/reveal";
import { assets } from "@/config/assets";
import { founders } from "@/content/site";

export function Founders() {
  /* As duas descricoes sao identicas no conteudo — vale para os dois por
     igual. Exibida uma vez, sem duplicar o mesmo paragrafo lado a lado. */
  const sharedDescription = founders[0].description;

  return (
    <section id="fundadores" className="rt-section" aria-labelledby="founders-title">
      <RevealRoot className="rt-container">
        <Reveal className="max-w-[44rem]">
          <p className="rt-eyebrow">Quem desenvolve</p>
          <div className="rt-rule-gold mt-4 mb-6" />
          <h2 id="founders-title" className="rt-section-title">
            Fundadores e desenvolvedores
          </h2>
          <p className="rt-lead mt-5">
            Você fala diretamente com quem escreve o código do seu projeto.
          </p>
        </Reveal>

        {/* Bloco unico. `delay` igual ao da entrada anterior: a secao continua
            entrando do mesmo jeito, so o alvo mudou de dois cards para um. */}
        <Reveal as="article" delay={0} className="rt-founders mt-14">
          {/* Area da fotografia conjunta — 16:10, reservada desde ja. */}
          <div className="rt-founders-media">
            <MediaFrame asset={assets.founders.together} />
          </div>

          <div className="rt-founders-content">
            <ul className="rt-founders-names">
              {founders.map((founder) => (
                <li key={founder.id}>
                  <p className="rt-founders-name">{founder.name}</p>
                  <p className="rt-founders-role">{founder.role}</p>
                </li>
              ))}
            </ul>

            <p className="rt-prose text-[length:var(--fs-sm)]">{sharedDescription}</p>
          </div>
        </Reveal>
      </RevealRoot>
    </section>
  );
}
