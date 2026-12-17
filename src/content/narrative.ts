/**
 * Conteudo narrativo: Hero, dores/transformacao, processo e chamada final.
 *
 * A Ramos Tecnologia e a protagonista. O cliente aparece com uma dificuldade;
 * a Ramos chega com conhecimento, direcao e desenvolvimento.
 * Sem estetica literal de super-heroi.
 */

import { founders } from "@/content/site";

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
    lines: ["Uma presença digital fraca", "esconde o valor", "da sua empresa."],
    tone: "cold",
    align: "left-mid",
    mobile: false,
  },
  {
    id: "sintomas",
    lines: [
      "Um site confuso afasta clientes,",
      "e tarefas feitas à mão",
      "consomem o seu tempo.",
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
    lines: ["Entendemos o problema", "e desenvolvemos a solução", "para o seu negócio."],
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
 * Dores e transformacao. Cada par troca de estado conforme a rolagem: a
 * solucao responde a dor da mesma linha. Sem metrica, sem contador, sem
 * percentual.
 */
export const transformations = [
  {
    id: "presenca",
    pain: "Sua empresa ainda não tem um site profissional",
    solution: "Um site profissional, feito para o seu negócio",
  },
  {
    id: "generico",
    pain: "Site antigo ou genérico, igual ao de todo mundo",
    solution: "Visual próprio, criado a partir da sua marca",
  },
  {
    id: "clareza",
    pain: "O visitante não entende rapidamente o que você faz",
    solution: "Páginas que explicam o seu serviço logo no começo",
  },
  {
    id: "mobile",
    pain: "O site é difícil de usar no celular",
    solution: "Um site fácil de usar no celular e no computador",
  },
  {
    id: "contatos",
    pain: "Os contatos chegam sem as informações de que você precisa",
    solution: "Um formulário que já pede o que você precisa saber",
  },
  {
    id: "manual",
    pain: "Tarefas manuais tomam o tempo da equipe",
    solution: "Sistemas, bots e automações para essas tarefas",
  },
  {
    id: "evolucao",
    pain: "O site não mostra a qualidade do seu trabalho",
    solution: "Uma apresentação à altura do trabalho que você entrega",
  },
] as const;

/**
 * Etapas do processo. Sem prazo fixo prometido em nenhuma delas.
 * Fatos (CLAUDE.md §3, D8): reunioes por Google Meet; o projeto e construido
 * conforme o que o cliente informa na reuniao; depois da criacao, testes sobre
 * o que foi pedido. Sem promessa de correcao ou ajuste gratuito.
 */
export const processSteps = [
  {
    id: "entendimento",
    name: "Entendimento",
    description:
      "Você conta como o seu negócio funciona e o que precisa mudar. A reunião é por Google Meet, e o projeto parte do que você informar nela.",
  },
  {
    id: "planejamento",
    name: "Planejamento",
    description:
      "Definimos com você o escopo, a estrutura e as prioridades. Com isso, estimamos o prazo e informamos a você.",
  },
  {
    id: "direcao-visual",
    name: "Direção visual",
    description:
      "Definimos a linguagem visual do projeto a partir da sua marca e do seu público.",
  },
  {
    id: "desenvolvimento",
    name: "Desenvolvimento",
    description: "Escrevemos o código da solução para o seu negócio.",
  },
  {
    id: "revisao",
    name: "Testes",
    description:
      "Antes de publicar, fazemos todos os testes necessários. O projeto só é entregue funcionando como deve.",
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
    description: "Com a assinatura mensal ativa, você tem suporte sempre que precisar.",
  },
] as const;

/**
 * Chamada final. Retoma o Hero ("Seu negócio enfrenta um problema.") e fecha
 * com uma acao concreta: o botao abre o formulario.
 */
export const finalCta = {
  lines: ["Conte o que o seu negócio", "precisa resolver."],
  /* Espaco nao separavel dentro de cada nome: "Paulo Luz" nao quebra entre
     linhas no celular. O leitor de tela le igual. */
  support: `Você fala direto com ${founders.map((founder) => founder.name.replace(/ /g, "\u00A0")).join(" e ")}, que desenvolvem o projeto.`,
  action: "Descrever meu projeto",
} as const;
