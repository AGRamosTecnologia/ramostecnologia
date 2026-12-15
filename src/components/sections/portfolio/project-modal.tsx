"use client";

/**
 * Detalhe de um projeto.
 *
 * Sem estudo de caso, sem resultado, sem metrica, sem depoimento — apenas o
 * que o projeto e, mais os dois caminhos: acessar o site real ou pedir algo
 * semelhante.
 */

import { useContact } from "@/components/providers/contact-provider";
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons";
import { MediaFrame } from "@/components/ui/media-frame";
import { Modal } from "@/components/ui/modal";
import { assets, type ProjectAssetKey } from "@/config/assets";
import { projects } from "@/content/projects";

type ProjectModalProps = {
  projectId: ProjectAssetKey | null;
  onClose: () => void;
  /** Alvo de foco ao fechar quando o gatilho nao recebeu foco (Safari/iOS). */
  returnFocus?: () => HTMLElement | null | undefined;
};

export function ProjectModal({ projectId, onClose, returnFocus }: ProjectModalProps) {
  const { openForm } = useContact();
  const project = projects.find((item) => item.id === projectId);

  return (
    <Modal
      open={Boolean(project)}
      onClose={onClose}
      returnFocus={returnFocus}
      eyebrow={project ? `${project.kind} · ${project.category}` : undefined}
      title={project?.name ?? ""}
      footer={
        <>
          {project ? (
            <a
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="rt-btn rt-btn-secondary"
            >
              Acessar projeto
              <ArrowUpRight size={16} />
            </a>
          ) : null}

          <button
            type="button"
            onClick={(event) => openForm("landing-pages", { returnFocus: event.currentTarget })}
            className="rt-btn rt-btn-primary flex-1"
          >
            Quero um projeto semelhante
            <ArrowRight size={18} />
          </button>
        </>
      }
    >
      {project ? (
        <div className="flex flex-col gap-6">
          {/* Espaco de midia com fallback. Ver docs/V2-ASSETS-PENDING.md §2.5-2.6. */}
          <MediaFrame asset={assets.projects[project.id]} />

          <div>
            <p className="rt-eyebrow mb-2">Área de atuação</p>
            <p className="text-[var(--color-ink)]">{project.field}</p>
          </div>

          <p className="rt-prose">{project.description}</p>

          <p className="text-[0.875rem] text-[var(--color-ink-subtle)]">
            O site está publicado e pode ser acessado diretamente pelo botão abaixo.
          </p>
        </div>
      ) : null}
    </Modal>
  );
}
