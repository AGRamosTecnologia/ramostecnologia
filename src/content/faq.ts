/**
 * FAQ.
 *
 * Nenhuma resposta inventa condicao comercial. Onde a informacao real ainda
 * nao existe (valores, prazos fixos, planos), a resposta diz honestamente que
 * depende do projeto e encaminha para a conversa.
 */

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
      "Sim. O atendimento é feito em todo o Brasil, de forma remota. A conversa, o acompanhamento do projeto e a entrega acontecem à distância, sem necessidade de reunião presencial.",
  },
  {
    id: "orcamento",
    question: "Como funciona o orçamento?",
    answer:
      "O orçamento é feito depois de entendermos o que você precisa. Cada projeto tem escopo próprio, então não trabalhamos com tabela fixa. Envie sua necessidade pelo formulário e retornamos com uma proposta específica para o seu caso.",
  },
  {
    id: "prazo",
    question: "Qual é o prazo de entrega?",
    answer:
      "O prazo é variável conforme o projeto. Ele depende do escopo definido no planejamento e do tempo de retorno do conteúdo e das aprovações. Informamos o prazo estimado junto com a proposta, não antes.",
  },
  {
    id: "pagamento",
    question: "Quais formas de pagamento vocês aceitam?",
    answer:
      "Aceitamos Pix e cartão. As condições específicas de cada projeto são combinadas junto com a proposta.",
  },
  {
    id: "dominio",
    question: "Vocês cuidam do domínio?",
    answer:
      "Sim. Fazemos a configuração e o gerenciamento do domínio, incluindo os apontamentos necessários para o projeto responder no endereço correto. Se você já tem um domínio, trabalhamos com ele.",
  },
  {
    id: "hospedagem",
    question: "A hospedagem está incluída?",
    answer:
      "A hospedagem é um serviço complementar. Cuidamos da configuração do ambiente e do que é necessário para o projeto permanecer acessível. As condições são definidas junto com a proposta do projeto.",
  },
  {
    id: "suporte",
    question: "Como funciona o suporte depois da entrega?",
    answer:
      "O suporte continuado é condicionado à assinatura mensal. Com a assinatura ativa, o acompanhamento segue após a publicação. Sem assinatura, atendimentos são tratados como demanda avulsa e orçados caso a caso.",
  },
  {
    id: "manutencao",
    question: "Qual a diferença entre manutenção e nova funcionalidade?",
    answer:
      "Manutenção mantém o que já existe funcionando e atualizado. Nova funcionalidade é algo que não estava no escopo entregue: amplia o projeto e por isso é orçada separadamente. Correção, por sua vez, é quando algo entregue não está funcionando como combinado — e isso é tratado dentro do escopo original.",
  },
  {
    id: "conteudo",
    question: "Preciso fornecer os textos e as imagens?",
    answer:
      "O conteúdo específico do seu negócio vem de você: textos institucionais, fotos e informações de serviço. Nós organizamos esse material dentro da estrutura do projeto e orientamos sobre formatos e proporções. Quando algo ainda não existe, trabalhamos com conteúdo provisório claramente identificado até o material real chegar.",
  },
  {
    id: "personalizado",
    question: "E se o que eu preciso não estiver na lista de serviços?",
    answer:
      "Isso é comum. Desenvolvemos soluções digitais personalizadas justamente para necessidades que não cabem em uma categoria pronta. Descreva o que precisa acontecer e avaliamos juntos qual é o melhor caminho — inclusive se o melhor caminho for mais simples do que você imaginava.",
  },
  {
    id: "comunicacao",
    question: "Com quem eu falo durante o projeto?",
    answer:
      "Diretamente com Ana Luz e Paulo Luz, que são as fundadoras e desenvolvedoras do projeto. Não há camada intermediária entre a sua necessidade e quem escreve o código.",
  },
  {
    id: "evolucao",
    question: "Consigo evoluir o projeto depois?",
    answer:
      "Sim. As soluções são construídas com estrutura preparada para receber novas seções, páginas ou funcionalidades. A ampliação é orçada como nova funcionalidade, a partir do que já está publicado.",
  },
] as const;
