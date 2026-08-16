"use client";

/**
 * Cena WebGL do Hero — sistema procedural de partículas.
 *
 * Carregado por `next/dynamic` com `ssr: false`, portanto nada aqui executa no
 * servidor e o Three.js fica fora do bundle inicial.
 *
 * CONTRATO DE PROGRESSO
 * Esta cena não cria nenhum gatilho de scroll próprio e não importa GSAP. Ela
 * apenas lê `progressRef`, escrito pela timeline já existente do Hero. Existe
 * um único controlador de pin e scroll na seção — ver `hero.tsx`.
 *
 * ORÇAMENTO DE CPU POR FRAME
 * Nenhuma alocação dentro do loop: sem `new`, sem arrays, sem vetores. A troca
 * de segmento copia dois buffers e acontece no máximo seis vezes na narrativa
 * inteira, não por frame.
 *
 * LIMPEZA
 * O efeito retorna uma função que cancela o frame, remove todos os listeners,
 * desconecta os observers, executa `dispose()` em geometria, material e
 * renderer, força a perda de contexto e remove o canvas do DOM.
 */

import { useEffect, useRef } from "react";
import * as THREE from "three";

import { FRAGMENT_SHADER, VERTEX_SHADER } from "./shaders";
import { buildShapes, createColors, createParams, createSizes, resolveSegment } from "./shapes";

export type ProgressRef = { current: { value: number } };

type ParticleSceneProps = {
  progressRef: ProgressRef;
  /** Sinaliza que a cena assumiu, para o fundo estático recuar. */
  onReady?: () => void;
  /** Sinaliza falha para o fundo estático permanecer como está. */
  onFailure?: () => void;
};

/** Densidade por classe de dispositivo. Ajustada após medição, não a olho. */
function resolveQuality() {
  if (typeof window === "undefined") {
    return { count: 24000, dpr: 1.5, scale: 1 };
  }

  const width = window.innerWidth;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const cores = navigator.hardwareConcurrency ?? 4;

  // Celular / toque: densidade bem menor e DPR limitado — o custo de
  // fragmento cresce com o quadrado do pixel ratio.
  if (coarse || width < 768) {
    return { count: 15000, dpr: Math.min(window.devicePixelRatio, 1.5), scale: 1.15 };
  }

  // Notebook modesto: meio-termo.
  if (width < 1280 || cores <= 4) {
    return { count: 28000, dpr: Math.min(window.devicePixelRatio, 1.75), scale: 1.05 };
  }

  return { count: 40000, dpr: Math.min(window.devicePixelRatio, 2), scale: 1 };
}

export default function ParticleScene({ progressRef, onReady, onFailure }: ParticleSceneProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = host.current;
    if (!container) return;

    // --- Recursos que precisam ser liberados no unmount --------------------
    let renderer: THREE.WebGLRenderer | null = null;
    let geometry: THREE.BufferGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let points: THREE.Points | null = null;
    let scene: THREE.Scene | null = null;
    let frame = 0;
    let disposed = false;

    // Fora da viewport ou aba oculta: o loop para por completo.
    let visible = true;
    let inViewport = true;

    let observer: IntersectionObserver | null = null;
    let resizeObserver: ResizeObserver | null = null;

    try {
      const quality = resolveQuality();

      // --- Geometria ------------------------------------------------------
      const params = createParams(quality.count);
      const shapes = buildShapes(params);
      const colors = createColors(params);
      const sizes = createSizes(params);

      // Apenas ORIGEM e DESTINO vivem no buffer. Os outros cinco estados
      // permanecem em memória como Float32Array, prontos para serem copiados.
      const fromArray = new Float32Array(shapes[0]);
      const toArray = new Float32Array(shapes[1]);

      geometry = new THREE.BufferGeometry();
      const fromAttr = new THREE.BufferAttribute(fromArray, 3);
      const toAttr = new THREE.BufferAttribute(toArray, 3);
      fromAttr.setUsage(THREE.DynamicDrawUsage);
      toAttr.setUsage(THREE.DynamicDrawUsage);

      geometry.setAttribute("position", fromAttr); // exigido pelo frustum
      geometry.setAttribute("aFrom", fromAttr);
      geometry.setAttribute("aTo", toAttr);
      geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
      geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
      geometry.setAttribute("aSeed", new THREE.BufferAttribute(params.seed, 1));

      // O culling por frustum não faz sentido com posições calculadas no
      // shader: a esfera de contorno da CPU não corresponde ao que é desenhado.
      geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 24);

      // --- Material -------------------------------------------------------
      material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms: {
          uMorph: { value: 0 },
          uTime: { value: 0 },
          uPixelRatio: { value: quality.dpr },
          uScale: { value: quality.scale },
          uFade: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
      });

      // --- Cena e câmera --------------------------------------------------
      scene = new THREE.Scene();
      points = new THREE.Points(geometry, material);
      points.frustumCulled = false;
      scene.add(points);

      const camera = new THREE.PerspectiveCamera(
        46,
        container.clientWidth / Math.max(1, container.clientHeight),
        0.1,
        120,
      );
      camera.position.set(0, 0, 11);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
        failIfMajorPerformanceCaveat: false,
      });
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(quality.dpr);
      renderer.setSize(container.clientWidth, container.clientHeight, false);

      const canvas = renderer.domElement;
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";
      // Decorativo: nunca recebe ponteiro nem entra na árvore de acessibilidade.
      canvas.style.pointerEvents = "none";
      canvas.setAttribute("aria-hidden", "true");
      container.appendChild(canvas);

      // --- Perda de contexto ---------------------------------------------
      const onContextLost = (event: Event) => {
        event.preventDefault();
        cancelAnimationFrame(frame);
        frame = 0;
        // O fundo estático fica visível de novo: nada some da tela.
        onFailure?.();
      };
      canvas.addEventListener("webglcontextlost", onContextLost as EventListener);

      // --- Redimensionamento ---------------------------------------------
      // Só age quando as dimensões realmente mudam.
      let lastW = 0;
      let lastH = 0;

      const applySize = () => {
        if (!renderer || disposed) return;
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (w === lastW && h === lastH) return;
        if (w === 0 || h === 0) return;
        lastW = w;
        lastH = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      };

      applySize();
      resizeObserver = new ResizeObserver(applySize);
      resizeObserver.observe(container);

      // --- Pausa quando oculto ou fora de quadro --------------------------
      const onVisibility = () => {
        visible = !document.hidden;
        if (visible && inViewport) start();
      };
      document.addEventListener("visibilitychange", onVisibility);

      observer = new IntersectionObserver(
        (entries) => {
          inViewport = entries.some((entry) => entry.isIntersecting);
          if (visible && inViewport) start();
        },
        { rootMargin: "220px 0px" },
      );
      observer.observe(container);

      // --- Estado do morph, mutável e sem alocação ------------------------
      let currentSegment = -1;
      const clock = new THREE.Clock();

      /** Copia origem e destino do segmento. Chamado só ao cruzar fronteira. */
      const applySegment = (index: number) => {
        if (!geometry || index === currentSegment) return;
        currentSegment = index;
        fromArray.set(shapes[index]);
        toArray.set(shapes[Math.min(index + 1, shapes.length - 1)]);
        fromAttr.needsUpdate = true;
        toAttr.needsUpdate = true;
      };

      applySegment(0);

      let ready = false;

      const render = () => {
        if (disposed || !renderer || !material || !scene) return;

        // Pausa real: não agenda o próximo frame.
        if (!visible || !inViewport) {
          frame = 0;
          return;
        }

        const progress = progressRef.current.value;
        const { index, local } = resolveSegment(progress);
        applySegment(index);

        material.uniforms.uMorph.value = local;
        material.uniforms.uTime.value = clock.getElapsedTime();

        // Entrada suave da cena, para não haver flash na primeira pintura.
        const fade = material.uniforms.uFade.value as number;
        if (fade < 1) {
          material.uniforms.uFade.value = Math.min(1, fade + 0.03);
        }

        // Variação de profundidade mínima: a câmera permanece estável.
        camera.position.z = 11 - progress * 1.1;

        renderer.render(scene, camera);

        if (!ready) {
          ready = true;
          onReady?.();
        }

        frame = requestAnimationFrame(render);
      };

      function start() {
        if (disposed || frame !== 0) return;
        frame = requestAnimationFrame(render);
      }

      start();

      // --- Limpeza --------------------------------------------------------
      return () => {
        disposed = true;
        cancelAnimationFrame(frame);
        frame = 0;

        document.removeEventListener("visibilitychange", onVisibility);
        canvas.removeEventListener("webglcontextlost", onContextLost as EventListener);
        observer?.disconnect();
        resizeObserver?.disconnect();

        geometry?.dispose();
        material?.dispose();

        if (points && scene) scene.remove(points);

        renderer?.dispose();
        renderer?.forceContextLoss();

        // O canvas foi inserido imperativamente: precisa sair da mesma forma.
        if (canvas.parentNode === container) container.removeChild(canvas);

        renderer = null;
        geometry = null;
        material = null;
        points = null;
        scene = null;
        observer = null;
        resizeObserver = null;
      };
    } catch {
      // Falha ao criar renderer, shader ou contexto: o fundo estático continua.
      disposed = true;
      cancelAnimationFrame(frame);
      geometry?.dispose();
      material?.dispose();
      renderer?.dispose();
      onFailure?.();
      return;
    }
  }, [progressRef, onReady, onFailure]);

  return <div ref={host} className="absolute inset-0" aria-hidden />;
}
