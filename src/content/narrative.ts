/**
 * Conteudo narrativo: Hero, dores/transformacao, processo e chamada final.
 *
 * A Ramos Tecnologia e a protagonista. O cliente aparece com uma dificuldade;
 * a Ramos chega com conhecimento, direcao e desenvolvimento.
 * Sem estetica literal de super-heroi.
 */

/**
 * Momentos do Hero, na ordem da timeline com scrub.
 *
 * `tone` controla a atmosfera da cena: `cold` antes da virada, `turn` no
 * momento em que a Ramos entra, `warm` depois dela.
 * `align` posiciona o texto em regioes diferentes da tela, com intencao.
 * `mobile: false` remove o momento da timeline reduzida do celular.
 */
export type HeroBeat = {
  readonly id: string;
  readonly kicker?: string;
  /** Quebrado em linhas para a revelacao por mascara. */
  readonly lines: readonly string[];
  readonly tone: "cold" | "turn" | "warm";
  readonly align: "left-low" | "left-mid" | "right-mid" | "center-low" | "left-high" | "center";
  readonly mobile: boolean;
};

/**
 * Linha de proposta de valor do Hero (decisao D6). Fica fixa no topo do palco
 * desde a primeira tela, fora do scrub: diz o que a Ramos faz e para quem
 * antes da narrativa. Fatos verificados — servicos principais e atendimento
 * em todo o Brasil.
 */
export const heroValueLine =
  "Sites, sistemas, aplicativos e automações sob medida para negócios de todo o Brasil.";

export const heroBeats: readonly HeroBeat[] = [
  {
    id: "problema",
    kicker: "O ponto de partida",
    lines: ["Seu negócio", "enfrenta um problema."],
    tone: "cold",
    align: "left-low",
    mobile: true,
  },
  {
    id: "custo",
    lines: [
      "Uma presença digital fraca",
      "pode esconder o verdadeiro valor",
      "da sua empresa.",
    ],
    tone: "cold",
    align: "left-mid",
    mobile: false,
  },
  {
    id: "sintomas",
    lines: [
      "Sites genéricos, experiências confusas",
      "e processos manuais",
      "limitam oportunidades.",
    ],
    tone: "cold",
    align: "right-mid",
    mobile: true,
  },
  {
    id: "virada",
    kicker: "A virada",
    lines: ["É aqui que a Ramos Tecnologia", "entra em cena."],
    tone: "turn",
    align: "center-low",
    mobile: true,
  },
  {
    id: "metodo",
    lines: [
      "Estratégia, design e desenvolvimento",
      "transformando dificuldades",
      "em soluções digitais.",
    ],
    tone: "warm",
    align: "left-high",
    mobile: false,
  },
  {
    id: "assinatura",
    lines: ["Transformamos desafios", "em experiências digitais."],
    tone: "warm",
    align: "center",
    mobile: true,
  },
] as const;

/**
 * Dores e transformacao. Cada par troca de estado conforme a rolagem.
 * Sem metrica, sem contador, sem percentual.
 */
export const transformations = [
  {
    id: "presenca",
    pain: "Ausência de presença digital profissional",
    solution: "Site profissional e personalizado",
  },
  {
    id: "generico",
    pain: "Site antigo ou genérico, igual ao de todo mundo",
    solution: "Direção visual própria, construída para o seu negócio",
  },
  {
    id: "clareza",
    pain: "O visitante não entende rapidamente o que você faz",
    solution: "Jornada clara e estratégica",
  },
  {
    id: "mobile",
    pain: "Experiência ruim no celular",
    solution: "Design responsivo",
  },
  {
    id: "contatos",
    pain: "Contatos chegam soltos e pouco estruturados",
    solution: "Estrutura focada em conversão",
  },
  {
    id: "manual",
    pain: "Processos manuais consumindo o tempo da equipe",
    solution: "Sistemas, bots e automações",
  },
  {
    id: "evolucao",
    pain: "A empresa transmite menos valor do que realmente entrega",
    solution: "Solução preparada para evoluir",
  },
] as const;

/** Etapas do processo. Sem prazo fixo prometido em nenhuma delas. */
export const processSteps = [
  {
    id: "entendimento",
    name: "Entendimento",
    description:
      "Conversamos sobre o seu negócio, a dificuldade atual e o que precisa mudar. Nada é proposto antes disso.",
  },
  {
    id: "planejamento",
    name: "Planejamento",
    description:
      "Definimos escopo, estrutura e prioridades. Você sabe o que está incluído antes de o desenvolvimento começar.",
  },
  {
    id: "direcao-visual",
    name: "Direção visual",
    description:
      "Definimos a linguagem visual do projeto a partir da sua marca e do seu público — não de um modelo pronto.",
  },
  {
    id: "desenvolvimento",
    name: "Desenvolvimento",
    description:
      "Construímos a solução. Você acompanha o progresso e fala diretamente com quem está desenvolvendo.",
  },
  {
    id: "revisao",
    name: "Revisão e validação",
    description:
      "Revisamos juntos, testamos em diferentes telas e ajustamos o que for necessário antes de publicar.",
  },
  {
    id: "publicacao",
    name: "Publicação",
    description:
      "Colocamos o projeto no ar, com domínio e hospedagem configurados conforme o combinado.",
  },
  {
    id: "suporte",
    name: "Suporte, quando contratado",
    description: "Com assinatura mensal ativa, o acompanhamento continua depois da publicação.",
  },
] as const;

/** Chamada final. Texto conforme a direcao do briefing. */
export const finalCta = {
  lines: [
    "Sua empresa não precisa continuar sendo representada",
    "por uma presença digital inferior",
    "ao que realmente entrega.",
  ],
  support:
    "A Ramos Tecnologia está pronta para transformar esse desafio em uma solução digital.",
  action: "Transformar minha presença digital",
} as const;
