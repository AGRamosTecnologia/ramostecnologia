/**
 * Projetos reais. Somente os dois informados.
 *
 * Regra: sem estudo de caso, sem resultado, sem metrica, sem depoimento.
 * Descricoes dizem o que o projeto e, nao o que ele supostamente alcancou.
 *
 * `id` corresponde a chave em `src/config/assets.ts` (`assets.projects`).
 */

import type { ProjectAssetKey } from "@/config/assets";
import type { ServiceId } from "@/content/services";

export type Project = {
  readonly id: ProjectAssetKey;
  readonly name: string;
  /** Rotulo obrigatorio de origem. */
  readonly kind: "Projeto de cliente";
  readonly category: string;
  /**
   * Serviço correspondente a `category`: o formulario aberto por "pedir algo
   * semelhante" ja vem com ele selecionado.
   */
  readonly service: ServiceId;
  readonly field: string;
  /** Breve, factual, sem resultado inventado. */
  readonly description: string;
  readonly href: string;
};

export const projects: readonly Project[] = [
  {
    id: "elisangela-neri",
    name: "Elisângela Neri",
    kind: "Projeto de cliente",
    category: "Landing page",
    service: "landing-pages",
    field: "Fisioterapia & Pilates",
    description:
      "Landing page desenvolvida para apresentar o trabalho de fisioterapia e pilates e conduzir o visitante ao contato.",
    href: "https://elisangelaneri.com.br/",
  },
  {
    id: "douglas-brito",
    name: "Douglas Brito",
    kind: "Projeto de cliente",
    category: "Landing page",
    service: "landing-pages",
    field: "Fisioterapia",
    description:
      "Landing page desenvolvida para apresentar o atendimento em fisioterapia e organizar o contato com novos pacientes.",
    href: "https://dbfisioterapia.com.br/",
  },
] as const;

/**
 * Depoimentos: estrutura reservada, DESATIVADA e fora da renderizacao.
 * Nao preencha com texto ficticio. Somente textos reais e aprovados.
 */
export const testimonialsEnabled = false;
