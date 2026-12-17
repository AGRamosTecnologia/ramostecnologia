/**
 * FAQ.
 *
 * Nenhuma resposta inventa condicao comercial. Onde a informacao real ainda
 * nao existe (valores, prazos fixos, planos), a resposta diz honestamente que
 * depende do projeto e encaminha para a conversa.
 *
 * Fatos usados (CLAUDE.md §3, decisoes D1 e D8): atendimento remoto em todo o
 * Brasil, reunioes por Google Meet; o projeto e construido conforme o que o
 * cliente informa na reuniao; funcionalidade nova pode ou nao ser cobrada
 * (caso a caso); suporte continuado sob assinatura mensal; Pix e cartao;
 * prazo variavel; redes sociais = posts e artes, publicacao, agendamento e
 * gestao do perfil.
 *
 * Informado pelo dono (2026-12-17): o prazo e estimado depois da conversa com
 * o cliente, quando o tipo de projeto ja foi entendido, e entao definido e
 * informado; os testes acontecem antes da publicacao, e o projeto so e
 * finalizado e entregue depois de todos os testes necessarios, funcionando
 * como deve; dominio que o cliente ja tem e usado no projeto; textos e imagens
 * preparados pela Ramos (sem sessao de fotos e sem ir ao local); hospedagem
 * gratuita por 12 meses para todo projeto fechado (nada sobre o depois);
 * sem assinatura mensal o projeto e entregue funcionando, mas sem suporte, e
 * com ela ha suporte sempre que precisar; redes sociais: hoje so Instagram,
 * com criacao de imagens, edicao de video quando o post pede, gestao do perfil
 * com edicao da biografia e pacote de postagens contratavel (sem quantidade,
 * valor ou plano). A Ramos nao trabalha com anuncios pagos: nao os mencione.
 */

import { company, founderNames } from "@/content/site";

export type FaqItem = {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
};

export const faq: readonly FaqItem[] = [
  {
    id: "atendimento",
    question: "Vocês atendem a minha região?",
    answer:
      "Sim. Atendemos todo o Brasil de forma remota. Quando é preciso conversar ao vivo, a reunião é feita por Google Meet.",
  },
  {
    id: "orcamento",
    question: "Como funciona o orçamento?",
    answer:
      "O orçamento é feito depois de entendermos o que você precisa. Cada projeto tem um escopo próprio, por isso não há tabela fixa. Descreva a sua necessidade pelo formulário para começarmos a conversa.",
  },
  {
    id: "prazo",
    question: "Qual é o prazo de entrega?",
    answer:
      "O prazo varia conforme o projeto. Depois da nossa conversa, quando já entendemos o tipo de projeto, definimos o prazo e informamos a você.",
  },
  {
    id: "pagamento",
    question: "Quais formas de pagamento vocês aceitam?",
    answer:
      "Aceitamos Pix e cartão. As condições de cada projeto são combinadas na conversa sobre ele.",
  },
  {
    id: "dominio",
    question: "Vocês cuidam do domínio?",
    answer:
      "Sim. Configuramos e gerenciamos o domínio, o endereço em que o seu site abre. Se você já tem um domínio, usamos ele no seu projeto.",
  },
  {
    id: "hospedagem",
    question: "A hospedagem está incluída?",
    answer:
      "Sim. Todo projeto fechado com a Ramos inclui hospedagem gratuita por 12 meses. Configuramos o ambiente em que o seu site fica no ar.",
  },
  {
    id: "suporte",
    question: "Como funciona o suporte depois da entrega?",
    answer:
      "O suporte existe só com a assinatura mensal. Com ela, você tem suporte sempre que precisar. Sem ela, você recebe o projeto contratado funcionando, mas sem suporte depois da entrega.",
  },
  {
    id: "manutencao",
    question: "Qual a diferença entre manutenção e nova funcionalidade?",
    answer:
      "A manutenção cobre ajustes e atualizações no que já está no ar. Nova funcionalidade é algo fora do que foi pedido na reunião: ela é avaliada caso a caso e pode ou não ser cobrada.",
  },
  {
    id: "testes",
    question: "Vocês testam o projeto?",
    answer:
      "Sim. Os testes acontecem antes da publicação. O projeto só é finalizado e entregue depois de todos os testes necessários, funcionando como deve.",
  },
  {
    id: "redes-sociais",
    question: "O que entra no gerenciamento de redes sociais?",
    answer:
      "Hoje trabalhamos com o Instagram. Criamos as imagens dos posts, editamos o vídeo quando o post pede, publicamos, agendamos e cuidamos do perfil, inclusive da biografia. Você também pode contratar um pacote de postagens.",
  },
  {
    id: "conteudo",
    question: "Preciso fornecer os textos e as imagens?",
    answer:
      "Não. A Ramos prepara os textos e as imagens do projeto a partir do que você informa na reunião sobre o seu negócio. Não fazemos sessão de fotos nem vamos até o local.",
  },
  {
    id: "personalizado",
    question: "E se o que eu preciso não estiver na lista de serviços?",
    answer:
      "Desenvolvemos soluções digitais personalizadas para necessidades que não cabem em uma categoria pronta. Descreva o que precisa acontecer e avaliamos juntos o caminho.",
  },
  {
    id: "comunicacao",
    question: "Com quem eu falo durante o projeto?",
    answer: `Com ${founderNames}, fundadores e desenvolvedores da ${company.name}.`,
  },
  {
    id: "evolucao",
    question: "Consigo evoluir o projeto depois?",
    answer:
      "Sim. Os projetos são construídos para receber novas seções, páginas ou funcionalidades, que são avaliadas caso a caso.",
  },
] as const;
