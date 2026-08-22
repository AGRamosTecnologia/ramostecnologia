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
  useState,
  type ReactNode,
} from "react";

import { ProjectFormModal } from "@/components/form/project-form-modal";
import { ProjectModal } from "@/components/sections/portfolio/project-modal";
import { ServiceModal } from "@/components/sections/services/service-modal";
import type { ProjectAssetKey } from "@/config/assets";
import type { ServiceId } from "@/content/services";

type ContactContextValue = {
  /** Abre o formulario, opcionalmente com um serviço ja selecionado. */
  openForm: (service?: ServiceId) => void;
  /** Abre o detalhe de um serviço. */
  openService: (id: ServiceId) => void;
  /** Abre o detalhe de um projeto. */
  openProject: (id: ProjectAssetKey) => void;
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

  const openForm = useCallback((service?: ServiceId) => {
    // Fecha os detalhes antes de abrir o formulario: dois dialogs empilhados
    // dividiriam o foco e confundiriam a leitura por tecnologia assistiva.
    setServiceId(null);
    setProjectId(null);
    setFormService(service);
    setFormSession((session) => session + 1);
    setFormOpen(true);
  }, []);

  const openService = useCallback((id: ServiceId) => setServiceId(id), []);
  const openProject = useCallback((id: ProjectAssetKey) => setProjectId(id), []);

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
      />
      <ServiceModal serviceId={serviceId} onClose={() => setServiceId(null)} />
      <ProjectModal projectId={projectId} onClose={() => setProjectId(null)} />
    </ContactContext.Provider>
  );
}
