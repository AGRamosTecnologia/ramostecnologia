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
  /** Forma curta do mesmo nome, para frases como "Com a Ramos". Nao e outra marca. */
  shortName: "Ramos",
  /** Assinatura da marca. Rodape, momento final do Hero e `slogan` do JSON-LD. */
  tagline: "Transformamos desafios em experiências digitais.",
  /**
   * Descricao curta e verdadeira: meta description (com `coverage`), rodape e
   * secao "A empresa". Somada a `coverage`, fica em ate ~155 caracteres.
   */
  shortDescription:
    "Estúdio digital que desenvolve sites, landing pages, sistemas, aplicativos, bots e automações, e gerencia redes sociais.",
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

/** "Ana Luz e Paulo Luz", na ordem de `founders`. Use em vez de repetir os nomes. */
export const founderNames = founders.map((founder) => founder.name).join(" e ");

/**
 * Canais externos reais e verificados.
 * WhatsApp, e-mail e dominio NAO estao aqui: dependem de configuracao por
 * variavel de ambiente. Ver `src/config/env.ts`.
 */
export const instagram = {
  handle: "@ramostecnologia.ofc",
  /** Perfil publico. */
  profileUrl: "https://www.instagram.com/ramostecnologia.ofc/",
  /** Abre a conversa no Direct (DM) com o perfil, no app ou no navegador. */
  directUrl: "https://ig.me/m/ramostecnologia.ofc",
} as const;

export const socialLinks = [
  {
    id: "instagram",
    label: "Instagram",
    handle: instagram.handle,
    href: instagram.profileUrl,
  },
] as const;

/** Condicoes comerciais reais. Nada alem do que foi informado. */
export const commercialTerms = [
  { id: "pix", label: "Pagamento por Pix" },
  { id: "card", label: "Pagamento por cartão" },
  { id: "deadline", label: "Prazo variável conforme o projeto" },
  { id: "hosting", label: "Hospedagem gratuita por 12 meses" },
  { id: "support", label: "Suporte continuado mediante assinatura mensal" },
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
      "O projeto é construído conforme o que você informa na reunião e testado antes de ir ao ar.",
  },
  {
    id: "contact",
    title: "Contato direto com o cliente",
    description: `${founderNames} cuidam do projeto do primeiro contato à publicação.`,
  },
] as const;

/**
 * Faixa de posicionamento (respiro entre "Dores e Transformação" e
 * "Serviços"). Somente estes cinco pontos, definidos no Storyboard (cena 04).
 */
export const positioningPoints = [
  { id: "brasil", label: "Atendimento remoto em todo o Brasil" },
  { id: "sob-medida", label: "Desenvolvimento sob medida" },
  { id: "contato", label: "Contato direto com quem desenvolve" },
  { id: "telas", label: "Projetos para celular, tablet e computador" },
  { id: "evolucao", label: "Soluções preparadas para evoluir" },
] as const;

/** Ancoras da navegacao. `id` corresponde ao `id` da seção no DOM. */
export const navLinks = [
  { id: "servicos", label: "Serviços" },
  { id: "projetos", label: "Projetos" },
  { id: "processo", label: "Processo" },
  { id: "fundadores", label: "Fundadores" },
  { id: "faq", label: "Perguntas" },
] as const;
