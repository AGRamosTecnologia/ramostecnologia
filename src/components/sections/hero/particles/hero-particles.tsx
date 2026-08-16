"use client";

/**
 * Fronteira de carregamento da cena WebGL.
 *
 * Responsabilidades, todas de decisão — nenhuma de renderização 3D:
 *  - decidir se a cena PODE ser montada (WebGL, movimento reduzido);
 *  - carregar o Three.js sob demanda, fora do bundle inicial;
 *  - manter o fundo estático visível até (e se) a cena assumir;
 *  - voltar ao fundo estático em qualquer falha.
 *
 * O componente é pequeno de propósito: o custo do Three.js só é pago quando
 * a cena realmente vai existir.
 */

import dynamic from "next/dynamic";
import { useCallback, useRef, useState, useSyncExternalStore } from "react";

import type { ProgressRef } from "./particle-scene";

const ParticleScene = dynamic(() => import("./particle-scene"), {
  ssr: false,
  // Sem loading: o fundo estático já está pintado atrás e serve de poster.
  loading: () => null,
});

/** Detecção de WebGL sem manter o contexto de teste vivo. */
function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ??
      canvas.getContext("webgl") ??
      canvas.getContext("experimental-webgl");
    if (!gl) return false;

    // Libera imediatamente: um contexto de teste esquecido consome um slot.
    const lose = (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context");
    lose?.loseContext();
    return true;
  } catch {
    return false;
  }
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Cache do teste de capacidade. Criar um canvas de teste a cada leitura seria
 * caro, e `getSnapshot` precisa ser barato e estável.
 */
let capabilityCache: boolean | null = null;

function getCapability(): boolean {
  if (capabilityCache === null) {
    // Movimento reduzido: a cena contínua NÃO é inicializada. O Hero já está
    // em fluxo normal e o fundo estático representa o estado final.
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    capabilityCache = !reduced && hasWebGL();
  }
  return capabilityCache;
}

/** No servidor a cena nunca existe — o fundo estático é o primeiro paint. */
function getServerCapability(): boolean {
  return false;
}

/** Reage à troca de preferência de movimento em tempo real. */
function subscribeCapability(onChange: () => void): () => void {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  const handler = () => {
    capabilityCache = null;
    onChange();
  };
  query.addEventListener("change", handler);
  return () => query.removeEventListener("change", handler);
}

type HeroParticlesProps = {
  progressRef: ProgressRef;
};

export function HeroParticles({ progressRef }: HeroParticlesProps) {
  // `useSyncExternalStore` resolve a capacidade sem `setState` dentro de
  // efeito e sem divergência de hidratação: o servidor entrega `false` e o
  // cliente reavalia depois da hidratação, que é o comportamento previsto.
  const canMount = useSyncExternalStore(
    subscribeCapability,
    getCapability,
    getServerCapability,
  );

  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const readyRef = useRef(false);

  const handleReady = useCallback(() => {
    if (readyRef.current) return;
    readyRef.current = true;
    setReady(true);
  }, []);

  const handleFailure = useCallback(() => {
    readyRef.current = false;
    setReady(false);
    setFailed(true);
  }, []);

  if (!canMount || failed) return null;

  return (
    <div
      className="absolute inset-0"
      // Decorativo em todos os sentidos: sem ponteiro, fora da acessibilidade.
      style={{ pointerEvents: "none" }}
      aria-hidden
      data-particles-state={ready ? "ready" : "loading"}
    >
      <ParticleScene
        progressRef={progressRef}
        onReady={handleReady}
        onFailure={handleFailure}
      />
    </div>
  );
}
