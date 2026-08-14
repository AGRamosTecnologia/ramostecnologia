/**
 * Frame de midia com proporcao reservada.
 *
 * Enquanto o asset real nao existe (`status: "pending"`), renderiza a
 * composicao abstrata de marca — que e a direcao de arte corrente, nao uma
 * lacuna a espera de preenchimento.
 *
 * A proporcao vem de `src/config/assets.ts` e ja reserva o espaco, entao a
 * insercao futura do arquivo real nao provoca layout shift.
 *
 * Server Component: nao ha interatividade aqui.
 */

import type { ReactNode } from "react";

import { aspectPadding, isAssetReady, type AssetSlot } from "@/config/assets";

const FALLBACK_CLASS: Record<AssetSlot["fallback"], string> = {
  "deep-field": "rt-frame-deep-field",
  "project-frame": "rt-frame-project",
  "portrait-frame": "rt-frame-portrait",
};

type MediaFrameProps = {
  asset: AssetSlot;
  className?: string;
  /** Sobreposicao dentro do frame (rotulo, moldura de marca, conteudo). */
  children?: ReactNode;
  /** Prioridade de carregamento quando o asset real existir. */
  priority?: boolean;
};

export function MediaFrame({ asset, className, children, priority = false }: MediaFrameProps) {
  const ready = isAssetReady(asset);

  return (
    <div
      className={`rt-frame ${FALLBACK_CLASS[asset.fallback]} ${className ?? ""}`}
      /* Reserva a caixa antes de qualquer byte de midia chegar. */
      style={{ paddingBottom: aspectPadding(asset) }}
      data-asset-status={asset.status}
    >
      {/* <picture> com AVIF/WebP/JPG e a estrategia definida em
          docs/V2-ASSETS-PENDING.md: next/image nao expoe a negociacao de
          formato por <source>, e as dimensoes ja estao reservadas acima. */}
      {ready ? (
        <picture>
          <source srcSet={`${asset.path}.avif`} type="image/avif" />
          <source srcSet={`${asset.path}.webp`} type="image/webp" />
          <img
            src={`${asset.path}.jpg`}
            alt={asset.alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
      ) : null}

      <span className="rt-grain" aria-hidden />

      {children ? <div className="absolute inset-0">{children}</div> : null}
    </div>
  );
}
