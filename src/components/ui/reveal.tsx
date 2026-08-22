"use client";

/**
 * Revelacao de entrada por IntersectionObserver.
 *
 * Deliberadamente NAO usa GSAP: e uma entrada local e simples, e o CSS resolve
 * mais barato. GSAP fica reservado para as cenas orquestradas.
 *
 * Enhancement progressivo: o conteudo e visivel por padrao. O atributo
 * `data-motion-ready` so e aplicado depois que o observer existe — se o JS
 * falhar, nada some.
 *
 * `children` pode ser renderizado no servidor; apenas este wrapper e client.
 */

import { useEffect, useRef, type ElementType, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  /** Elemento renderizado. Preserva a semantica correta da secao. */
  as?: ElementType;
  className?: string;
  /** Atraso escalonado entre filhos irmaos, em ms. */
  delay?: number;
  /** Fracao visivel para disparar. */
  threshold?: number;
};

export function Reveal({
  children,
  as: Tag = "div",
  className,
  delay = 0,
  threshold = 0.18,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // Movimento reduzido: nada a observar, conteudo ja esta visivel.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = node.closest("[data-reveal-root]");
    root?.setAttribute("data-motion-ready", "true");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      {
        threshold,
        // Encolhe a base da area de observacao: o elemento so e considerado
        // visivel depois de entrar de fato na area de leitura, e nao no
        // instante em que encosta na borda inferior. Sem isso, titulos
        // comecavam a animar ainda cortados pelo rodape da viewport.
        rootMargin: "0px 0px -12% 0px",
      },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [threshold]);

  return (
    <Tag
      ref={ref}
      data-reveal=""
      className={className}
      style={delay ? ({ "--reveal-delay": `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}

/**
 * Raiz de um grupo de reveals. Marcar a raiz (e nao cada filho) evita que o
 * conteudo fique oculto quando o JavaScript nao executa.
 */
export function RevealRoot({
  children,
  as: Tag = "div",
  className,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
}) {
  return (
    <Tag data-reveal-root="" className={className}>
      {children}
    </Tag>
  );
}
