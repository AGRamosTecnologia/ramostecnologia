/**
 * Pagina unica (one-page).
 *
 * Composicao em Server Component: cada secao decide sozinha se precisa de uma
 * fronteira client. Detalhes de serviços e projetos abrem em modais montados
 * pelo `ContactProvider` — nao existem rotas separadas para eles.
 *
 * A ordem segue a progressao narrativa documentada em `docs/V2-STORYBOARD.md`.
 * O ritmo alterna cenas intensas e respiros: nenhum pin pesado e adjacente a
 * outro sem uma secao de descanso.
 */

import { Company } from "@/components/sections/company/company";
import { Faq } from "@/components/sections/faq/faq";
import { FinalCta } from "@/components/sections/final-cta/final-cta";
import { Founders } from "@/components/sections/founders/founders";
import { Hero } from "@/components/sections/hero/hero";
import { Portfolio } from "@/components/sections/portfolio/portfolio";
import { Positioning } from "@/components/sections/positioning/positioning";
import { Process } from "@/components/sections/process/process";
import { Services } from "@/components/sections/services/services";
import { Support } from "@/components/sections/support/support";
import { Transformation } from "@/components/sections/transformation/transformation";

export default function Home() {
  return (
    <>
      {/* Ato I e II — conflito e entrada da Ramos (PIN) */}
      <Hero />

      {/* Ato III — transformacao */}
      <Transformation />

      {/* RESPIRO curto — faixa de posicionamento, entre duas cenas intensas */}
      <Positioning />

      {/* Ato IV — capacidade (PIN) */}
      <Services />

      {/* Ato V — prova (PIN) */}
      <Portfolio />

      {/* RESPIRO longo, logo apos dois pins */}
      <Process />

      {/* Ato VI — confianca */}
      <Company />
      <Founders />

      {/* Ato VII — continuidade e conversao */}
      <Support />
      <Faq />
      <FinalCta />
    </>
  );
}
