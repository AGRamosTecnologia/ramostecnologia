/**
 * Fatos institucionais da Ramos Tecnologia.
 *
 * FONTE UNICA DE VERDADE. Nenhum componente declara fato comercial.
 *
 * Regra inviolavel: nada aqui pode ser inventado. Sem metricas, depoimentos,
 * clientes, resultados, premios, certificacoes, valores, prazos fixos, planos,
 * garantias ou equipe alem de Ana Luz e Paulo Luz.
 *
 * A estrutura ja esta preparada para internacionalizacao futura (pt-BR agora,
 * `en` depois). Nao existe seletor de idioma nesta entrega e o site NAO afirma
 * atendimento internacional atual.
 */

export const locale = "pt-BR" as const;

export const company = {
  name: "Ramos Tecnologia",
  /** Descricao curta e verdadeira. Usada em metadata e no rodape. */
  tagline: "Transformamos desafios em experiências digitais.",
  shortDescription:
    "Estúdio digital que desenvolve landing pages, sites institucionais, sistemas web, aplicativos, bots e automações sob medida.",
  /** Atendimento atual, sem exagero de alcance. */
  coverage: "Atendimento em todo o Brasil",
} as const;

/**
 * Fundadores. Somente os nomes visiveis "Ana Luz" e "Paulo Luz".
 * Nomes civis completos sao proibidos na interface.
 *
 * Paridade obrigatoria: mesma funcao, mesmo peso, descricoes equivalentes em
 * extensao e tom. Nenhum dos dois recebe destaque maior — inclusive na animacao.
 */
export const founders = [
  {
    id: "ana-luz",
    name: "Ana Luz",
    role: "Fundadora e desenvolvedora",
    description:
      "Participa do projeto do primeiro entendimento até a publicação, escrevendo o código e cuidando para que a solução reflita o negócio de quem contrata.",
  },
  {
    id: "paulo-luz",
    name: "Paulo Luz",
    role: "Fundador e desenvolvedor",
    description:
      "Participa do projeto do primeiro entendimento até a publicação, escrevendo o código e cuidando para que a solução reflita o negócio de quem contrata.",
  },
] as const;

export type Founder = (typeof founders)[number];

/**
 * Canais externos reais e verificados.
 * WhatsApp, e-mail e dominio NAO estao aqui: dependem de configuracao por
 * variavel de ambiente. Ver `src/config/env.ts`.
 */
export const socialLinks = [
  {
    id: "instagram",
    label: "Instagram",
    handle: "@ramostecnologia.ofc",
    href: "https://www.instagram.com/ramostecnologia.ofc/",
  },
] as const;

/** Condicoes comerciais reais. Nada alem do que foi informado. */
export const commercialTerms = [
  { id: "pix", label: "Pagamento por Pix" },
  { id: "card", label: "Pagamento por cartão" },
  { id: "deadline", label: "Prazo variável conforme o projeto" },
  { id: "support", label: "Suporte continuado mediante assinatura mensal" },
] as const;

/** Faixa de posicionamento — exatamente os cinco pontos autorizados. */
export const positioning = [
  "Atendimento em todo o Brasil",
  "Desenvolvimento personalizado",
  "Contato direto com os fundadores e desenvolvedores",
  "Projetos responsivos",
  "Soluções preparadas para evoluir",
] as const;

/** Como a empresa e apresentada. Proxima e tecnica — nunca "grande agencia". */
export const companyPillars = [
  {
    id: "understand",
    title: "Compreensão da dificuldade",
    description:
      "Antes de propor qualquer solução, entendemos o que trava o seu negócio hoje e o que precisa mudar.",
  },
  {
    id: "plan",
    title: "Planejamento da solução",
    description:
      "Definimos escopo, estrutura e prioridades de acordo com o que o projeto realmente exige.",
  },
  {
    id: "build",
    title: "Desenvolvimento da experiência",
    description:
      "Escrevemos o código e construímos a interface pensando em quem vai usar e em quem vai manter.",
  },
  {
    id: "deliver",
    title: "Entrega coerente com o negócio",
    description:
      "A solução publicada corresponde ao que a sua empresa faz e ao valor que ela entrega.",
  },
  {
    id: "contact",
    title: "Contato direto com o cliente",
    description:
      "Você fala com quem desenvolve. Não há camada intermediária entre a sua necessidade e o código.",
  },
] as const;

/** Ancoras da navegacao. `id` corresponde ao `id` da seção no DOM. */
export const navLinks = [
  { id: "servicos", label: "Serviços" },
  { id: "projetos", label: "Projetos" },
  { id: "processo", label: "Processo" },
  { id: "fundadores", label: "Fundadores" },
  { id: "faq", label: "Perguntas" },
] as const;
