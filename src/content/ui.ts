/**
 * Textos fixos da interface.
 *
 * Tudo o que um componente exibe ou entrega a tecnologia assistiva — eyebrows,
 * titulos e leads de secao, rotulos de botao, `aria-label`, mensagens do
 * formulario e da mensagem do WhatsApp — vive aqui, e nao dentro dos
 * componentes. Fatos (nome da empresa, fundadores, Instagram) NAO sao
 * repetidos: sao derivados de `site.ts`.
 *
 * Preparado para internacionalizacao: cada idioma e um dicionario com o mesmo
 * formato (`UiDictionary`) e `ui` aponta para o de `locale`. Hoje so existe
 * pt-BR. NAO ha seletor nem rota de idioma.
 *
 * Textos com variavel sao funcoes, para cada idioma poder reordenar a frase.
 */

import { company, founderNames, instagram, locale } from "@/content/site";
import type { ExternalOpenMode } from "@/lib/open-external";
import type { ScheduleId } from "@/lib/whatsapp";

const ptBR = {
  /** Textos globais de acessibilidade. */
  a11y: {
    skipToContent: "Pular para o conteúdo",
    closeDialog: "Fechar",
  },

  header: {
    navLabel: "Navegação principal",
    mobileNavLabel: "Navegação principal (celular)",
    /** CTA do header abaixo de 768px. */
    ctaShort: "Solicitar projeto",
    /** CTA do header a partir de 768px e CTA do menu mobile. */
    cta: "Solicitar um projeto",
    openMenu: "Abrir menu",
    closeMenu: "Fechar menu",
  },

  hero: {
    regionLabel: `Apresentação da ${company.name}`,
    cta: "Solicitar um projeto",
    scrollHint: "Conhecer nossos projetos",
    scrollCue: "Role para continuar",
  },

  transformation: {
    eyebrow: "O que muda",
    title: "O que trava o seu negócio e o que colocamos no lugar",
    lead: `Para cada dificuldade, a solução que a ${company.name} desenvolve.`,
    painLabel: "Hoje",
    solutionLabel: `Com a ${company.shortName}`,
  },

  positioning: {
    /** Nome acessivel da faixa (h2). Exibido discreto, como rotulo. */
    title: `Como a ${company.name} trabalha`,
  },

  services: {
    eyebrow: "Serviços",
    title: `O que a ${company.name} desenvolve`,
    counter: (position: number, total: number) => `${position} / ${total}`,
    /** Texto visivel do botao do card. O nome do servico vai em `detailsTarget`, so para
        leitor de tela: o nome acessivel fica "Ver detalhes de <servico>". */
    details: "Ver detalhes",
    detailsTarget: (name: string) => `de ${name}`,
  },

  serviceModal: {
    eyebrow: "Serviço",
    request: "Quero este serviço",
    back: "Voltar",
    includesTitle: "O que está incluído",
    bestForTitle: "Indicado para",
  },

  portfolio: {
    eyebrow: "Projetos",
    title: "Trabalhos já publicados",
    /** Linha de origem e categoria, acima do nome do projeto. */
    meta: (kind: string, category: string) => `${kind} · ${category}`,
    /** Texto alternativo da capa e da captura, montado a partir de `projects.ts`. */
    mediaAlt: (project: { name: string; category: string; field: string }) =>
      `${project.category} de ${project.name} — ${project.field}`,
    details: "Ver detalhes",
    visit: "Acessar projeto",
    /** Complemento so para leitor de tela, nos dois botoes do card: o nome
        acessivel fica "Ver detalhes de <projeto>" / "Acessar projeto de
        <projeto>", unico por projeto (como `services.detailsTarget`). */
    actionTarget: (name: string) => `de ${name}`,
    /** Nome acessivel do controle de pausa da capa em video (WCAG 2.2.2). O
        rotulo muda com o estado: diz o que o botao faz agora. */
    pauseCover: (name: string) => `Pausar o vídeo de ${name}`,
    playCover: (name: string) => `Reproduzir o vídeo de ${name}`,
  },

  projectModal: {
    visit: "Acessar projeto",
    requestSimilar: "Quero um projeto semelhante",
    fieldTitle: "Área de atuação",
    note: "O site está publicado e pode ser acessado diretamente pelo botão abaixo.",
  },

  process: {
    eyebrow: "Processo",
    title: "Como um projeto acontece",
    lead: "O prazo varia conforme o projeto. As etapas seguem esta ordem.",
  },

  company: {
    eyebrow: "A empresa",
    lead: `${company.shortDescription} ${company.coverage}.`,
  },

  founders: {
    eyebrow: "Quem desenvolve",
    title: "Fundadores e desenvolvedores",
    lead: "Você fala diretamente com quem escreve o código do seu projeto.",
  },

  support: {
    eyebrow: "Além do desenvolvimento",
    title: "Manutenção, hospedagem, domínio e suporte",
    lead: "Serviços complementares ao desenvolvimento do seu projeto.",
    termsTitle: "Condições",
  },

  faq: {
    eyebrow: "Perguntas frequentes",
    title: "Dúvidas sobre o projeto",
    lead: "Se a sua dúvida não estiver aqui, envie pelo formulário.",
  },

  footer: {
    servicesTitle: "Serviços",
    navTitle: "Navegar",
    contactTitle: "Contato",
    termsTitle: "Condições",
    copyright: (year: number) => `© ${year} ${company.name}`,
    credit: `Desenvolvido por ${founderNames}`,
  },

  whatsappFloat: {
    label: "Conversar pelo WhatsApp",
    /** Mensagem inicial do botao flutuante (vai codificada na URL). */
    message: `Olá! Vim pelo site da ${company.name} e gostaria de conversar sobre um projeto.`,
  },

  /** Mensagem montada pelo formulario e enviada ao WhatsApp. */
  whatsappMessage: {
    greeting: `Olá! Vim pelo site da ${company.name}.`,
    name: (value: string) => `Nome: ${value}`,
    business: (value: string) => `Empresa/negócio: ${value}`,
    service: (value: string) => `Serviço de interesse: ${value}`,
    location: (value: string) => `Cidade/estado: ${value}`,
    schedule: (value: string) => `Melhor horário para contato: ${value}`,
    descriptionTitle: "Sobre o projeto:",
  },

  form: {
    eyebrow: "Solicitar um projeto",
    title: "Conte o que a sua empresa precisa",
    intro: {
      withWhatsapp:
        "Preencha os campos abaixo. Montamos a mensagem para o WhatsApp, e você revisa antes de enviar.",
      withoutWhatsapp:
        "Preencha os campos abaixo. Montamos a mensagem para você copiar ou enviar pelo Direct do Instagram.",
    },
    /** Aviso antes dos campos quando o numero nao esta configurado. */
    unavailableNotice: {
      title: "O envio direto pelo WhatsApp ainda não está ativo.",
      /** Texto antes do link do perfil; o ponto final vem depois do link. */
      body: "Ao concluir, você poderá copiar a mensagem ou enviá-la pelo Direct do",
      profileLink: `Instagram ${instagram.handle}`,
    },
    optional: "(opcional)",
    selectPlaceholder: "Selecione uma opção",
    fields: {
      name: "Nome",
      business: "Empresa ou negócio",
      service: "Tipo de serviço",
      description: "O que você precisa",
      descriptionHint: "Descreva a dificuldade atual ou o que gostaria de construir.",
      schedule: "Melhor horário para contato",
      location: "Cidade e estado",
      consent:
        "Autorizo o uso destas informações exclusivamente para o contato comercial sobre este pedido.",
    },
    /** Rotulos do campo "melhor horário". Os `id`s vivem em `src/lib/whatsapp.ts`. */
    scheduleOptions: {
      manha: "Manhã",
      tarde: "Tarde",
      noite: "Noite",
      comercial: "Horário comercial",
      qualquer: "Qualquer horário",
    } satisfies Record<ScheduleId, string>,
    /** Mensagens dizem a causa e o proximo passo, nunca apenas "campo inválido". */
    errors: {
      name: "Informe o seu nome para sabermos como te chamar.",
      service:
        "Escolha o serviço mais próximo do que você precisa. Se não souber, selecione “Ainda não sei”.",
      description:
        "Descreva o que você precisa em pelo menos 20 caracteres. Quanto mais claro, mais direta será a resposta.",
      schedule: "Escolha um horário para sabermos quando falar com você.",
      consent: "Precisamos da sua autorização para usar estas informações no contato.",
    },
    actions: {
      sendWhatsapp: "Enviar pelo WhatsApp",
      prepareMessage: "Preparar mensagem",
      cancel: "Cancelar",
      openWhatsapp: "Abrir o WhatsApp",
      copyMessage: "Copiar mensagem",
      messageCopied: "Mensagem copiada",
      copyAndOpenDirect: "Copiar e abrir o Direct",
      backToEdit: "Voltar e editar",
    },
    ready: {
      title: "Mensagem pronta",
      previewLabel: "Prévia da mensagem",
      openDirectLink: `Abrir o Direct do Instagram ${instagram.handle}`,
      /** Estado da etapa 2 com numero. Afirma so o que o codigo sabe. */
      whatsappStatus: {
        "same-tab": {
          title: "Abrindo o WhatsApp com a sua mensagem.",
          body: "Se ele não abrir, toque em “Abrir o WhatsApp”.",
        },
        "new-tab": {
          title: "Abrimos uma nova aba para o WhatsApp.",
          body: "Se ela não carregar, use o botão “Abrir o WhatsApp”.",
        },
        blocked: {
          title: "O navegador impediu a abertura de uma nova aba.",
          body: "Use o botão “Abrir o WhatsApp” para continuar. A mensagem já vai preenchida.",
        },
      } satisfies Record<ExternalOpenMode, { title: string; body: string }>,
      /** Estado da etapa 2 sem numero configurado. */
      unavailable: {
        title: "O WhatsApp ainda não está disponível por aqui.",
        body: `Copie a mensagem e envie pelo Direct do Instagram ${instagram.handle}. O Direct abre sem texto: cole a mensagem na conversa.`,
      },
    },
    /** Regiao viva depois de copiar (e de abrir o Direct). */
    copyFeedback: {
      manualTouch:
        "Toque e segure no texto da mensagem, escolha Selecionar tudo e depois Copiar.",
      manualDesktop: "Selecione o texto da mensagem e copie com Ctrl+C (Cmd+C no Mac).",
      copied: "Mensagem copiada.",
      failed: (manual: string) => `Não foi possível copiar automaticamente. ${manual}`,
      pasteInDirect: (copy: string) => `${copy} Abra o Direct do Instagram e cole na conversa.`,
      directSkipped: (copy: string) =>
        `${copy} Depois, abra o Direct pelo link abaixo e cole na conversa.`,
      directSameTab: (copy: string) =>
        `${copy} Abrindo o Direct do Instagram: cole a mensagem na conversa.`,
      directNewTab: (copy: string) =>
        `${copy} Abrimos uma nova aba para o Direct do Instagram: cole a mensagem na conversa.`,
      directBlocked: (copy: string) =>
        `${copy} O navegador impediu a nova aba do Direct. Use o link abaixo.`,
    },
  },
};

export type UiDictionary = typeof ptBR;

const dictionaries: Record<typeof locale, UiDictionary> = {
  "pt-BR": ptBR,
};

/** Textos do idioma atual. */
export const ui: UiDictionary = dictionaries[locale];
