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

import { aspectPadding, isAssetReady, type AssetSlot, type MediaSlot } from "@/config/assets";

const FALLBACK_CLASS: Record<MediaSlot["fallback"], string> = {
  "deep-field": "rt-frame-deep-field",
  "project-frame": "rt-frame-project",
  "portrait-frame": "rt-frame-portrait",
};

type MediaFrameProps = (
  | {
      asset: AssetSlot;
      alt?: never;
    }
  | {
      /** Slot sem `alt` proprio (projetos): o texto vem do conteudo. */
      asset: MediaSlot;
      alt: string;
    }
) & {
  className?: string;
  /** Sobreposicao dentro do frame (rotulo, moldura de marca, conteudo). */
  children?: ReactNode;
  /** Prioridade de carregamento quando o asset real existir. */
  priority?: boolean;
  /**
   * `true` faz o frame preencher a altura do container em vez de derivar a
   * altura da proporcao.
   *
   * Usado onde a ALTURA e o limite (painel de projeto com teto em `dvh`).
   * A proporcao continua honrada: o container externo a aplica com
   * `aspect-ratio`, e a midia real usa `object-fit: cover`. Assim a troca
   * futura do placeholder pela captura nao altera a geometria da secao nem
   * os calculos do ScrollTrigger.
   */
  fill?: boolean;
};

export function MediaFrame({
  asset,
  alt,
  className,
  children,
  priority = false,
  fill = false,
}: MediaFrameProps) {
  const ready = isAssetReady(asset);
  const altText = alt ?? (asset as AssetSlot).alt;

  return (
    <div
      className={`rt-frame ${FALLBACK_CLASS[asset.fallback]} ${className ?? ""}`}
      /* Reserva a caixa antes de qualquer byte de midia chegar. No modo
         `fill`, quem reserva e o container externo. */
      style={fill ? undefined : { paddingBottom: aspectPadding(asset) }}
      data-asset-status={asset.status}
      data-asset-fill={fill ? "true" : undefined}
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
            alt={altText}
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
