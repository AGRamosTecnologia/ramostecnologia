"use client";

/**
 * Estado compartilhado dos modais (formulario, serviço, projeto).
 *
 * Existe para que qualquer CTA da pagina abra o formulario ja com o serviço
 * correto pre-selecionado, sem que cada secao carregue o formulario inteiro.
 *
 * Os modais sao montados uma unica vez, aqui. As secoes so disparam a acao.
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { ProjectFormModal } from "@/components/form/project-form-modal";
import { ProjectModal } from "@/components/sections/portfolio/project-modal";
import { ServiceModal } from "@/components/sections/services/service-modal";
import type { ProjectAssetKey } from "@/config/assets";
import type { ServiceId } from "@/content/services";

type OpenFormOptions = {
  /**
   * Elemento que disparou a abertura (normalmente `event.currentTarget`).
   * Necessario porque o Safari/iOS nao foca `<button>` no clique: sem isto o
   * gatilho capturado seria o `<body>` e o foco se perderia ao fechar. Para o
   * CTA do menu mobile, e o botao que abre o menu.
   */
  returnFocus?: HTMLElement | null;
};

type ContactContextValue = {
  /** Abre o formulario, opcionalmente com um serviço ja selecionado. */
  openForm: (service?: ServiceId, options?: OpenFormOptions) => void;
  /** Abre o detalhe de um serviço. `trigger` = `event.currentTarget`. */
  openService: (id: ServiceId, trigger?: HTMLElement | null) => void;
  /** Abre o detalhe de um projeto. `trigger` = `event.currentTarget`. */
  openProject: (id: ProjectAssetKey, trigger?: HTMLElement | null) => void;
};

const ContactContext = createContext<ContactContextValue | null>(null);

export function useContact(): ContactContextValue {
  const context = useContext(ContactContext);
  if (!context) {
    throw new Error("useContact precisa estar dentro de <ContactProvider>.");
  }
  return context;
}

export function ContactProvider({ children }: { children: ReactNode }) {
  const [formOpen, setFormOpen] = useState(false);
  const [formService, setFormService] = useState<ServiceId | undefined>();
  /** Muda a cada abertura: remonta o formulario com estado limpo, sem efeito de reset. */
  const [formSession, setFormSession] = useState(0);
  const [serviceId, setServiceId] = useState<ServiceId | null>(null);
  const [projectId, setProjectId] = useState<ProjectAssetKey | null>(null);

  /**
   * Gatilho do detalhe (o card do serviço ou do projeto). Quando o formulario
   * nasce de dentro do detalhe, o botao que o abriu desmonta junto com o
   * detalhe — o foco volta para este card, o inicio da cadeia.
   */
  const detailTriggerRef = useRef<HTMLElement | null>(null);
  /** Ha um detalhe aberto agora? Decide se o formulario herda o card. */
  const detailOpenRef = useRef(false);
  /** Alvo de retorno do foco do formulario aberto agora. */
  const formReturnRef = useRef<HTMLElement | null>(null);

  const openForm = useCallback((service?: ServiceId, options?: OpenFormOptions) => {
    formReturnRef.current =
      (detailOpenRef.current ? detailTriggerRef.current : null) ?? options?.returnFocus ?? null;
    detailOpenRef.current = false;

    // Fecha os detalhes antes de abrir o formulario: dois dialogs empilhados
    // dividiriam o foco e confundiriam a leitura por tecnologia assistiva.
    setServiceId(null);
    setProjectId(null);
    setFormService(service);
    setFormSession((session) => session + 1);
    setFormOpen(true);
  }, []);

  const openService = useCallback((id: ServiceId, trigger?: HTMLElement | null) => {
    detailTriggerRef.current = trigger ?? null;
    detailOpenRef.current = true;
    setServiceId(id);
  }, []);

  const openProject = useCallback((id: ProjectAssetKey, trigger?: HTMLElement | null) => {
    detailTriggerRef.current = trigger ?? null;
    detailOpenRef.current = true;
    setProjectId(id);
  }, []);

  const getFormReturn = useCallback(() => formReturnRef.current, []);
  const getDetailReturn = useCallback(() => detailTriggerRef.current, []);

  const value = useMemo(
    () => ({ openForm, openService, openProject }),
    [openForm, openService, openProject],
  );

  return (
    <ContactContext.Provider value={value}>
      {children}

      <ProjectFormModal
        key={formSession}
        open={formOpen}
        onClose={() => setFormOpen(false)}
        initialService={formService}
        returnFocus={getFormReturn}
      />
      <ServiceModal
        serviceId={serviceId}
        returnFocus={getDetailReturn}
        onClose={() => {
          detailOpenRef.current = false;
          setServiceId(null);
        }}
      />
      <ProjectModal
        projectId={projectId}
        returnFocus={getDetailReturn}
        onClose={() => {
          detailOpenRef.current = false;
          setProjectId(null);
        }}
      />
    </ContactContext.Provider>
  );
}
