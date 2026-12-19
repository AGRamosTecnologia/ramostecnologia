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
  | "redes-sociais"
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

/** Os sete servicos principais, na ordem da pilha de cards. */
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
    bestFor: "Divulgar um serviço específico e receber pedidos de contato.",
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
    bestFor: "Empresas que precisam apresentar o negócio inteiro em um só lugar.",
  },
  {
    id: "sistemas-web",
    name: "Sistemas web",
    summary: "Aplicações sob medida para a operação real do seu negócio.",
    detail: [
      "Quando planilhas, mensagens e anotações deixam de dar conta, um sistema web organiza a operação em um lugar só.",
      "O sistema é desenvolvido a partir do jeito que a sua operação já funciona.",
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
      "Antes de começar, avaliamos com você se o aplicativo é o caminho ou se um sistema web que funcione bem no celular resolve o seu caso.",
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
    summary: "Automação das tarefas que a sua equipe repete todos os dias.",
    detail: [
      "Responder sempre as mesmas perguntas, digitar o mesmo cadastro duas vezes ou copiar dados de uma ferramenta para outra são tarefas que podem ser automatizadas.",
      "Mapeamos com você o que se repete no seu dia e automatizamos o que puder ser automatizado com segurança.",
    ],
    includes: [
      "Mapeamento das tarefas que se repetem",
      "Automação do fluxo combinado",
      "Testes antes da entrega",
    ],
    bestFor: "Reduzir trabalho manual e resposta repetida.",
  },
  {
    id: "solucoes-personalizadas",
    name: "Soluções digitais personalizadas",
    summary: "Quando o que você precisa não cabe em nenhuma categoria pronta.",
    detail: [
      "Às vezes o problema é específico do seu setor, do seu processo ou da combinação de ferramentas que você usa.",
      "Começamos por uma reunião para entender o que precisa acontecer. A solução é construída a partir do que você informar nela.",
    ],
    includes: [
      "Entendimento antes de qualquer proposta",
      "Escopo desenhado para o seu caso",
      "Solução construída para o seu processo",
    ],
    bestFor: "Necessidades específicas que soluções prontas não atendem.",
  },
  /*
   * Decisao D1 (2026-12-15). Escopo fechado pelo dono: criacao de posts e
   * artes, publicacao, agendamento e gestao do perfil. Nada alem disso — sem
   * anuncios pagos, metricas, seguidores ou resultados prometidos.
   * Informado pelo dono (2026-12-17): hoje so Instagram. Criacao de imagens,
   * edicao de video quando o post pede, gestao do perfil com edicao da
   * biografia; o cliente pode contratar um pacote de postagens. Sem
   * quantidade, valor ou plano. Nao prometa outras redes. A Ramos nao trabalha
   * com anuncios pagos: nao os mencione.
   */
  {
    id: "redes-sociais",
    name: "Gerenciamento de redes sociais",
    summary:
      "Criamos os posts, editamos vídeos quando o post pede e cuidamos do perfil da sua empresa no Instagram.",
    detail: [
      "Criamos as imagens e as artes dos posts e, quando o post pede, editamos o vídeo. Também cuidamos da publicação e do agendamento.",
      "Na gestão do perfil, editamos a biografia para deixar o perfil mais profissional. Se quiser, você pode contratar um pacote de postagens.",
    ],
    includes: [
      "Criação de imagens e edição de vídeo",
      "Publicação e agendamento",
      "Gestão do perfil e da biografia",
    ],
    bestFor: "Empresas que precisam de alguém cuidando do perfil no Instagram.",
  },
] as const;

/**
 * Servicos complementares. Diferenciados entre si: manutencao, nova
 * funcionalidade e suporte mensal nao sao a mesma coisa.
 *
 * Fatos (CLAUDE.md §3, decisao D8): o projeto e construido conforme o que o
 * cliente informa na reuniao e testado antes da publicacao. Funcionalidade
 * nova, fora do que foi pedido, pode ou nao ser cobrada (caso a caso). O
 * suporte continuado depende de assinatura mensal. Nada de correcao gratuita,
 * garantia, prazo, valor ou plano.
 *
 * Informado pelo dono (2026-12-17): hospedagem gratuita por 12 meses, sem
 * condicao, para todo cliente que fecha projeto (nao diga nada sobre o que
 * acontece depois dos 12 meses); se o cliente ja tem dominio, ele e usado no
 * projeto; sem assinatura mensal o projeto e entregue funcionando, mas sem
 * suporte; com ela, suporte sempre que precisar.
 *
 * `cta` e o rotulo do botao de cada linha, escrito por item (e nao montado
 * com o nome em caixa baixa em tempo de execucao): a regra de caixa e propria
 * de cada idioma e nao serve para a futura versao `en`.
 */
export const supportServices = [
  {
    id: "manutencao" as const,
    name: "Manutenção",
    cta: "Falar sobre manutenção",
    summary: "Ajustes e atualizações no que já está no ar.",
    detail: "A manutenção cuida do que já existe. Funcionalidades novas são avaliadas à parte.",
  },
  {
    id: "hospedagem" as const,
    name: "Hospedagem",
    cta: "Falar sobre hospedagem",
    summary:
      "Gratuita por 12 meses em todo projeto fechado. Configuramos o ambiente em que o seu site fica no ar.",
  },
  {
    id: "dominio" as const,
    name: "Domínio",
    cta: "Falar sobre domínio",
    summary:
      "Configuramos e gerenciamos o domínio, o endereço em que o seu site abre. Se você já tem um, usamos ele.",
  },
  {
    id: "suporte" as const,
    name: "Suporte continuado",
    cta: "Falar sobre suporte continuado",
    summary: "Suporte sempre que você precisar, depois da publicação.",
    detail:
      "Só com a assinatura mensal ativa. Sem ela, o projeto é entregue funcionando, mas sem suporte.",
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
