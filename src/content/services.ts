/**
 * Servicos principais e complementares.
 *
 * `id` alimenta o campo "tipo de serviço" do formulario, entao permanece
 * estavel. Descricoes sao curtas, realistas e nao prometem prazo, valor,
 * resultado ou metrica.
 */

export type ServiceId =
  | "landing-pages"
  | "sites-institucionais"
  | "sistemas-web"
  | "aplicativos"
  | "bots-automacoes"
  | "solucoes-personalizadas"
  | "manutencao"
  | "hospedagem"
  | "dominio"
  | "suporte"
  | "outro";

export type Service = {
  readonly id: ServiceId;
  readonly name: string;
  /** Uma linha, exibida no card empilhado. */
  readonly summary: string;
  /** Dois a tres paragrafos curtos, exibidos no modal. */
  readonly detail: readonly string[];
  /** Entregas concretas. Nunca promessas de resultado. */
  readonly includes: readonly string[];
  /** Quando este servico costuma ser o caminho certo. */
  readonly bestFor: string;
};

/** Os seis servicos principais, na ordem da pilha de cards. */
export const services: readonly Service[] = [
  {
    id: "landing-pages",
    name: "Landing pages",
    summary: "Uma página focada em uma decisão: entender o serviço e entrar em contato.",
    detail: [
      "Uma landing page existe para conduzir o visitante a uma única ação. Tudo o que não ajuda nessa decisão sai da página.",
      "Estruturamos a sequência de leitura, o texto e os pontos de contato de acordo com o que o seu público precisa saber antes de decidir.",
    ],
    includes: [
      "Estrutura de conteúdo definida com você",
      "Design responsivo para celular, tablet e desktop",
      "Contato direto integrado ao WhatsApp",
    ],
    bestFor: "Divulgar um serviço específico e receber contatos qualificados.",
  },
  {
    id: "sites-institucionais",
    name: "Sites institucionais",
    summary: "A presença digital completa da sua empresa, organizada por seções.",
    detail: [
      "Um site institucional apresenta a empresa inteira: o que ela faz, como trabalha, quem está por trás e como falar com ela.",
      "É a referência para quem pesquisa o seu nome antes de contratar. Precisa transmitir o mesmo nível de cuidado que a sua empresa entrega na prática.",
    ],
    includes: [
      "Múltiplas seções ou páginas conforme o escopo",
      "Estrutura preparada para receber novos conteúdos",
      "Design responsivo e navegação clara",
    ],
    bestFor: "Empresas que precisam de uma presença digital completa e permanente.",
  },
  {
    id: "sistemas-web",
    name: "Sistemas web",
    summary: "Aplicações sob medida para a operação real do seu negócio.",
    detail: [
      "Quando planilhas, mensagens e anotações deixam de dar conta, um sistema web organiza a operação em um lugar só.",
      "Desenvolvemos de acordo com o seu processo, não com um modelo pronto que você teria de contornar.",
    ],
    includes: [
      "Funcionalidades definidas a partir do seu processo",
      "Acesso pelo navegador, sem instalação",
      "Estrutura preparada para crescer com o uso",
    ],
    bestFor: "Substituir controles manuais por um processo organizado.",
  },
  {
    id: "aplicativos",
    name: "Aplicativos",
    summary: "Aplicações pensadas para o uso no celular, do início ao fim.",
    detail: [
      "Um aplicativo faz sentido quando o uso é frequente, acontece em movimento ou precisa de recursos do próprio aparelho.",
      "Avaliamos junto com você se o aplicativo é realmente o caminho ou se um sistema web responsivo resolve melhor — e mais rápido.",
    ],
    includes: [
      "Escopo definido antes do desenvolvimento",
      "Interface pensada para a tela pequena",
      "Estrutura preparada para receber novas funções",
    ],
    bestFor: "Uso recorrente no celular, por clientes ou pela sua equipe.",
  },
  {
    id: "bots-automacoes",
    name: "Bots e automações",
    summary: "Tarefas repetitivas deixam de consumir o tempo da sua equipe.",
    detail: [
      "Respostas repetidas, cadastros manuais e transferências de informação entre ferramentas consomem horas que não voltam.",
      "Mapeamos o que se repete no seu dia e automatizamos o que puder ser automatizado com segurança.",
    ],
    includes: [
      "Mapeamento das tarefas que se repetem",
      "Automação do fluxo acordado",
      "Ajustes após o período de uso real",
    ],
    bestFor: "Reduzir trabalho manual e resposta repetida.",
  },
  {
    id: "solucoes-personalizadas",
    name: "Soluções digitais personalizadas",
    summary: "Quando o que você precisa não cabe em nenhuma categoria pronta.",
    detail: [
      "Nem toda necessidade tem nome. Às vezes o problema é específico do seu setor, do seu processo ou de uma combinação de ferramentas.",
      "Começamos pela conversa: entendemos o que precisa acontecer e desenhamos a solução a partir daí.",
    ],
    includes: [
      "Entendimento antes de qualquer proposta",
      "Escopo desenhado para o seu caso",
      "Desenvolvimento acompanhado de perto",
    ],
    bestFor: "Necessidades específicas que soluções prontas não atendem.",
  },
] as const;

/**
 * Servicos complementares. Diferenciados explicitamente entre si — correcao,
 * manutencao, nova funcionalidade e suporte mensal nao sao a mesma coisa.
 */
export const supportServices = [
  {
    id: "manutencao" as const,
    name: "Manutenção",
    summary: "Ajustes, atualizações e correções no que já está publicado.",
    detail:
      "Manutenção mantém o que existe funcionando e atualizado. É diferente de uma nova funcionalidade, que amplia o escopo e é orçada separadamente.",
  },
  {
    id: "hospedagem" as const,
    name: "Hospedagem",
    summary: "Seu projeto no ar, com o ambiente configurado e acompanhado.",
    detail:
      "Cuidamos da configuração do ambiente e do que é necessário para o projeto permanecer acessível.",
  },
  {
    id: "dominio" as const,
    name: "Domínio",
    summary: "Configuração e gerenciamento do endereço do seu site.",
    detail:
      "Configuramos e gerenciamos o domínio, incluindo os apontamentos necessários para o projeto responder no endereço correto.",
  },
  {
    id: "suporte" as const,
    name: "Suporte continuado",
    summary: "Acompanhamento contínuo mediante assinatura mensal.",
    detail:
      "O suporte continuado é condicionado à assinatura mensal. Sem assinatura ativa, atendimentos são tratados como demanda avulsa e orçados caso a caso.",
  },
] as const;

/** Distincao explicita entre os tipos de atendimento pos-entrega. */
export const supportDistinctions = [
  {
    id: "correcao",
    term: "Correção",
    definition:
      "Algo que foi entregue não está funcionando como combinado. É tratado como correção do escopo original.",
  },
  {
    id: "manutencao",
    term: "Manutenção",
    definition:
      "Atualizações e ajustes no que já existe, para manter o projeto atual e funcionando.",
  },
  {
    id: "funcionalidade",
    term: "Nova funcionalidade",
    definition:
      "Algo que não estava no escopo entregue. Amplia o projeto e é orçado separadamente.",
  },
  {
    id: "suporte",
    term: "Suporte mensal",
    definition: "Acompanhamento contínuo, condicionado à assinatura mensal ativa.",
  },
] as const;

/** Opcoes do campo "tipo de serviço" no formulario. */
export const serviceOptions: readonly { id: ServiceId; label: string }[] = [
  ...services.map((service) => ({ id: service.id, label: service.name })),
  ...supportServices.map((service) => ({ id: service.id, label: service.name })),
  { id: "outro", label: "Ainda não sei / outro assunto" },
];

export function findService(id: ServiceId): Service | undefined {
  return services.find((service) => service.id === id);
}

export function serviceLabel(id: ServiceId): string {
  return serviceOptions.find((option) => option.id === id)?.label ?? "Outro assunto";
}
