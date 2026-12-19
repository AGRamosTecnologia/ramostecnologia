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
import { ui } from "@/content/ui";
import { useLastPresent } from "@/lib/use-last-present";

type ProjectModalProps = {
  projectId: ProjectAssetKey | null;
  onClose: () => void;
  /** Alvo de foco ao fechar quando o gatilho nao recebeu foco (Safari/iOS). */
  returnFocus?: () => HTMLElement | null | undefined;
};

export function ProjectModal({ projectId, onClose, returnFocus }: ProjectModalProps) {
  const { openForm } = useContact();
  // O conteudo do ultimo projeto fica no painel durante a saida (titulo nunca
  // vazio com o dialogo ainda na arvore); `open` segue o id atual.
  const shownId = useLastPresent(projectId);
  const project = projects.find((item) => item.id === shownId);

  return (
    <Modal
      open={Boolean(projectId && project)}
      onClose={onClose}
      returnFocus={returnFocus}
      eyebrow={project ? ui.portfolio.meta(project.kind, project.category) : undefined}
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
              {ui.projectModal.visit}
              <ArrowUpRight size={16} />
            </a>
          ) : null}

          <button
            type="button"
            onClick={(event) =>
              project && openForm(project.service, { returnFocus: event.currentTarget })
            }
            className="rt-btn rt-btn-primary flex-1"
          >
            {ui.projectModal.requestSimilar}
            <ArrowRight size={18} />
          </button>
        </>
      }
    >
      {project ? (
        <div className="flex flex-col gap-6">
          {/* Espaco de midia com fallback. Ver docs/V2-ASSETS-PENDING.md §2.5-2.6. */}
          <MediaFrame
            asset={assets.projects[project.id]}
            alt={ui.portfolio.mediaAlt(project)}
          />

          <div>
            <p className="rt-eyebrow mb-2">{ui.projectModal.fieldTitle}</p>
            <p className="text-[var(--color-ink)]">{project.field}</p>
          </div>

          <p className="rt-prose">{project.description}</p>

          <p className="text-[length:var(--fs-sm)] text-[var(--color-ink-subtle)]">
            {ui.projectModal.note}
          </p>
        </div>
      ) : null}
    </Modal>
  );
}
