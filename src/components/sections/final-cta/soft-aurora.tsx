"use client";

/**
 * SoftAurora — React Bits (https://reactbits.dev/backgrounds/soft-aurora)
 *
 * Fundo decorativo em WebGL via `ogl`. O SHADER E O ORIGINAL, verbatim; o que
 * foi adaptado e o ciclo de vida, para o componente se comportar bem dentro
 * desta pagina:
 *
 *  - DPR limitado (1.5 no desktop, 1 no toque) — o custo de fragmento cresce
 *    com o quadrado do pixel ratio e este shader e pesado por pixel;
 *  - `IntersectionObserver` pausa o `requestAnimationFrame` quando a secao sai
 *    de quadro, e o retoma sem recriar o renderer;
 *  - `visibilitychange` pausa com a aba oculta;
 *  - `ResizeObserver` no container, em vez de escutar `resize` global;
 *  - `prefers-reduced-motion`: um unico quadro estatico, sem RAF;
 *  - falha de WebGL avisa o pai e nao deixa nada quebrado na tela;
 *  - limpeza completa, segura sob React Strict Mode.
 *
 * A cena e puramente decorativa: `aria-hidden` e `pointer-events: none` vivem
 * no wrapper em `final-cta.tsx`, entao o canvas nunca rouba clique do CTA.
 *
 * ESCOPO: usado somente na chamada final. Nao existe WebGL em nenhuma outra
 * secao do site.
 */

import { Mesh, Program, Renderer, Triangle } from "ogl";
import { useEffect, useRef } from "react";

export type SoftAuroraProps = {
  speed?: number;
  scale?: number;
  brightness?: number;
  color1?: string;
  color2?: string;
  noiseFrequency?: number;
  noiseAmplitude?: number;
  bandHeight?: number;
  bandSpread?: number;
  octaveDecay?: number;
  layerOffset?: number;
  colorSpeed?: number;
  enableMouseInteraction?: boolean;
  mouseInfluence?: number;
  /** Chamado se o WebGL nao inicializar ou o contexto for perdido. */
  onFailure?: () => void;
};

/**
 * Conversor de cor endurecido.
 *
 * O `hexToVec3` original do React Bits faz `parseInt` cego em fatias da
 * string. Qualquer coisa que nao seja hexadecimal literal — `var(--x)`,
 * `hsl(...)`, `rgb(...)`, `oklch(...)` — vira `NaN` e o shader inteiro sai
 * preto, sem erro no console. Aqui a entrada e validada e o resultado e
 * garantidamente finito no intervalo [0, 1]; se nao for hexadecimal, cai num
 * valor seguro em vez de contaminar os uniforms.
 */
const AURORA_FALLBACK_RGB: [number, number, number] = [0.15, 0.39, 0.92];

function hexToVec3(hex: string): [number, number, number] {
  if (typeof hex !== "string") return AURORA_FALLBACK_RGB;

  let h = hex.trim().replace(/^#/, "");
  // Forma curta (#abc) expandida para a longa (#aabbcc).
  if (/^[0-9a-fA-F]{3}$/.test(h)) {
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  }
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return AURORA_FALLBACK_RGB;

  const canal = (inicio: number) => {
    const v = parseInt(h.slice(inicio, inicio + 2), 16) / 255;
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  };

  return [canal(0), canal(2), canal(4)];
}

const vertexShader = `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0, 1);
}
`;

const fragmentShader = `
precision highp float;

uniform float uTime;
uniform vec3 uResolution;
uniform float uSpeed;
uniform float uScale;
uniform float uBrightness;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform float uNoiseFreq;
uniform float uNoiseAmp;
uniform float uBandHeight;
uniform float uBandSpread;
uniform float uOctaveDecay;
uniform float uLayerOffset;
uniform float uColorSpeed;
uniform vec2 uMouse;
uniform float uMouseInfluence;
uniform bool uEnableMouse;

#define TAU 6.28318

vec3 gradientHash(vec3 p) {
  p = vec3(
    dot(p, vec3(127.1, 311.7, 234.6)),
    dot(p, vec3(269.5, 183.3, 198.3)),
    dot(p, vec3(169.5, 283.3, 156.9))
  );
  vec3 h = fract(sin(p) * 43758.5453123);
  float phi = acos(2.0 * h.x - 1.0);
  float theta = TAU * h.y;
  return vec3(cos(theta) * sin(phi), sin(theta) * cos(phi), cos(phi));
}

float quinticSmooth(float t) {
  float t2 = t * t;
  float t3 = t * t2;
  return 6.0 * t3 * t2 - 15.0 * t2 * t2 + 10.0 * t3;
}

vec3 cosineGradient(float t, vec3 a, vec3 b, vec3 c, vec3 d) {
  return a + b * cos(TAU * (c * t + d));
}

float perlin3D(float amplitude, float frequency, float px, float py, float pz) {
  float x = px * frequency;
  float y = py * frequency;

  float fx = floor(x); float fy = floor(y); float fz = floor(pz);
  float cx = ceil(x);  float cy = ceil(y);  float cz = ceil(pz);

  vec3 g000 = gradientHash(vec3(fx, fy, fz));
  vec3 g100 = gradientHash(vec3(cx, fy, fz));
  vec3 g010 = gradientHash(vec3(fx, cy, fz));
  vec3 g110 = gradientHash(vec3(cx, cy, fz));
  vec3 g001 = gradientHash(vec3(fx, fy, cz));
  vec3 g101 = gradientHash(vec3(cx, fy, cz));
  vec3 g011 = gradientHash(vec3(fx, cy, cz));
  vec3 g111 = gradientHash(vec3(cx, cy, cz));

  float d000 = dot(g000, vec3(x - fx, y - fy, pz - fz));
  float d100 = dot(g100, vec3(x - cx, y - fy, pz - fz));
  float d010 = dot(g010, vec3(x - fx, y - cy, pz - fz));
  float d110 = dot(g110, vec3(x - cx, y - cy, pz - fz));
  float d001 = dot(g001, vec3(x - fx, y - fy, pz - cz));
  float d101 = dot(g101, vec3(x - cx, y - fy, pz - cz));
  float d011 = dot(g011, vec3(x - fx, y - cy, pz - cz));
  float d111 = dot(g111, vec3(x - cx, y - cy, pz - cz));

  float sx = quinticSmooth(x - fx);
  float sy = quinticSmooth(y - fy);
  float sz = quinticSmooth(pz - fz);

  float lx00 = mix(d000, d100, sx);
  float lx10 = mix(d010, d110, sx);
  float lx01 = mix(d001, d101, sx);
  float lx11 = mix(d011, d111, sx);

  float ly0 = mix(lx00, lx10, sy);
  float ly1 = mix(lx01, lx11, sy);

  return amplitude * mix(ly0, ly1, sz);
}

float auroraGlow(float t, vec2 shift) {
  vec2 uv = gl_FragCoord.xy / uResolution.y;
  uv += shift;

  float noiseVal = 0.0;
  float freq = uNoiseFreq;
  float amp = uNoiseAmp;
  vec2 samplePos = uv * uScale;

  for (float i = 0.0; i < 3.0; i += 1.0) {
    noiseVal += perlin3D(amp, freq, samplePos.x, samplePos.y, t);
    amp *= uOctaveDecay;
    freq *= 2.0;
  }

  float yBand = uv.y * 10.0 - uBandHeight * 10.0;
  return 0.3 * max(exp(uBandSpread * (1.0 - 1.1 * abs(noiseVal + yBand))), 0.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  float t = uSpeed * 0.4 * uTime;

  vec2 shift = vec2(0.0);
  if (uEnableMouse) {
    shift = (uMouse - 0.5) * uMouseInfluence;
  }

  vec3 col = vec3(0.0);
  // Fase IGUAL nos tres canais em cada camada.
  //
  // O original usa fase por canal — vec3(0.3, 0.20, 0.20) e
  // vec3(2.0, 1.0, 0.0) / vec3(0.5, 0.20, 0.25). Isso faz cada camada varrer
  // o espectro: com o color1 quase branco do React Bits vira o brilho natural
  // da aurora, mas com um azul saturado produzia carmim de um lado e
  // verde-agua do outro, e o dourado nunca aparecia.
  //
  // Com fase escalar o gradiente vira modulacao de INTENSIDADE: cada camada
  // mantem exatamente a propria cor. Ruido, banda, amplitude e movimento
  // seguem identicos ao original — so a deriva de matiz foi removida.
  col += 0.99 * auroraGlow(t, shift) * cosineGradient(uv.x + uTime * uSpeed * 0.2 * uColorSpeed, vec3(0.5), vec3(0.5), vec3(1.0), vec3(0.20)) * uColor1;
  col += 0.99 * auroraGlow(t + uLayerOffset, shift) * cosineGradient(uv.x + uTime * uSpeed * 0.1 * uColorSpeed, vec3(0.5), vec3(0.5), vec3(1.0), vec3(0.55)) * uColor2;

  col *= uBrightness;
  float alpha = clamp(length(col), 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}
`;

/**
 * Sonda de WebGL feita ANTES de instanciar o Renderer.
 *
 * Sem ela, o `ogl` registra "unable to create webgl context" no console antes
 * de lancar — o fallback funcionava, mas sujava o console do visitante. Aqui a
 * ausencia de WebGL e detectada em silencio e o contexto de teste e liberado
 * na hora, para nao ocupar um dos poucos slots do navegador.
 */
function hasWebGL(): boolean {
  try {
    const probe = document.createElement("canvas");
    const gl =
      probe.getContext("webgl2") ??
      probe.getContext("webgl") ??
      probe.getContext("experimental-webgl");
    if (!gl) return false;
    (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Teto de pixel ratio. O shader e caro por pixel: DPR livre custa caro. */
function resolveDpr(): number {
  const raw = window.devicePixelRatio || 1;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  return Math.min(raw, coarse || window.innerWidth < 768 ? 1 : 1.5);
}

export default function SoftAurora({
  speed = 0.6,
  scale = 1.5,
  brightness = 1.0,
  color1 = "#f7f7f7",
  color2 = "#e100ff",
  noiseFrequency = 2.5,
  noiseAmplitude = 1.0,
  bandHeight = 0.5,
  bandSpread = 1.0,
  octaveDecay = 0.1,
  layerOffset = 0,
  colorSpeed = 1.0,
  enableMouseInteraction = true,
  mouseInfluence = 0.25,
  onFailure,
}: SoftAuroraProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  /** Em ref para nao entrar nas dependencias e recriar o renderer a toa. */
  const onFailureRef = useRef(onFailure);

  // Sincroniza o callback fora do render, sem recriar a cena.
  useEffect(() => {
    onFailureRef.current = onFailure;
  }, [onFailure]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!hasWebGL()) {
      onFailureRef.current?.();
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: Renderer | null = null;
    let program: Program | null = null;
    let mesh: Mesh | null = null;
    let canvas: HTMLCanvasElement | null = null;
    let frameId = 0;
    let disposed = false;
    let running = false;

    /** Tempo do shader acumulado so enquanto a cena roda: retomar nao salta. */
    let elapsed = 0;
    let lastStamp = 0;

    let inViewport = false;
    let pageVisible = document.visibilityState === "visible";

    let intersectionObserver: IntersectionObserver | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const currentMouse: [number, number] = [0.5, 0.5];
    const targetMouse: [number, number] = [0.5, 0.5];

    try {
      renderer = new Renderer({
        alpha: true,
        premultipliedAlpha: false,
        antialias: false,
        dpr: resolveDpr(),
        powerPreference: "low-power",
      });

      const gl = renderer.gl;
      gl.clearColor(0, 0, 0, 0);
      canvas = gl.canvas as HTMLCanvasElement;

      const geometry = new Triangle(gl);
      program = new Program(gl, {
        vertex: vertexShader,
        fragment: fragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uResolution: {
            value: [gl.canvas.width, gl.canvas.height, gl.canvas.width / gl.canvas.height],
          },
          uSpeed: { value: speed },
          uScale: { value: scale },
          uBrightness: { value: brightness },
          uColor1: { value: hexToVec3(color1) },
          uColor2: { value: hexToVec3(color2) },
          uNoiseFreq: { value: noiseFrequency },
          uNoiseAmp: { value: noiseAmplitude },
          uBandHeight: { value: bandHeight },
          uBandSpread: { value: bandSpread },
          uOctaveDecay: { value: octaveDecay },
          uLayerOffset: { value: layerOffset },
          uColorSpeed: { value: colorSpeed },
          uMouse: { value: new Float32Array([0.5, 0.5]) },
          uMouseInfluence: { value: mouseInfluence },
          uEnableMouse: { value: enableMouseInteraction },
        },
      });

      mesh = new Mesh(gl, { geometry, program });

      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";
      canvas.setAttribute("aria-hidden", "true");
      container.appendChild(canvas);

      const renderOnce = () => {
        if (disposed || !renderer || !mesh || !program || !temMedidaValida) return;
        program.uniforms.uTime.value = elapsed;
        program.uniforms.uMouse.value[0] = currentMouse[0];
        program.uniforms.uMouse.value[1] = currentMouse[1];
        renderer.render({ scene: mesh });
      };

      // ---- dimensionamento: age so quando as medidas mudam de verdade -----
      let lastWidth = 0;
      let lastHeight = 0;
      /** So renderiza depois que o container tiver caixa de verdade. */
      let temMedidaValida = false;

      const applySize = () => {
        if (disposed || !renderer || !program) return;
        const width = container.offsetWidth;
        const height = container.offsetHeight;
        // Medida invalida (container ainda sem caixa): NAO desiste. O
        // ResizeObserver segue ligado e chama de novo quando houver altura
        // real — desistir aqui deixava um canvas de tamanho zero para sempre.
        if (!width || !height) {
          temMedidaValida = false;
          return;
        }
        temMedidaValida = true;
        if (width === lastWidth && height === lastHeight) return;
        lastWidth = width;
        lastHeight = height;
        renderer.setSize(width, height);
        const c = renderer.gl.canvas;
        program.uniforms.uResolution.value = [c.width, c.height, c.width / c.height];
        // Fora do laco (pausado ou movimento reduzido), repinta o quadro.
        if (!running) renderOnce();
      };

      // ---- laco de animacao, pausavel -------------------------------------
      const tick = (stamp: number) => {
        if (disposed) return;
        const delta = lastStamp ? (stamp - lastStamp) / 1000 : 0;
        lastStamp = stamp;
        // Limita o passo: voltar de uma pausa longa nao provoca salto.
        elapsed += Math.min(delta, 0.05);

        if (enableMouseInteraction) {
          currentMouse[0] += 0.05 * (targetMouse[0] - currentMouse[0]);
          currentMouse[1] += 0.05 * (targetMouse[1] - currentMouse[1]);
        }

        renderOnce();
        frameId = requestAnimationFrame(tick);
      };

      const start = () => {
        if (disposed || running || reduceMotion) return;
        if (!inViewport || !pageVisible) return;
        running = true;
        lastStamp = 0;
        frameId = requestAnimationFrame(tick);
      };

      const stop = () => {
        if (!running) return;
        running = false;
        cancelAnimationFrame(frameId);
        frameId = 0;
      };

      applySize();

      resizeObserver = new ResizeObserver(applySize);
      resizeObserver.observe(container);

      // ---- pausa fora de quadro -------------------------------------------
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          inViewport = entries.some((entry) => entry.isIntersecting);
          if (inViewport) {
            // Movimento reduzido nunca inicia o laco; so garante um quadro.
            if (reduceMotion) renderOnce();
            else start();
          } else {
            stop();
          }
        },
        // Aquece um pouco antes de entrar, para nao mostrar quadro frio.
        { rootMargin: "200px 0px" },
      );
      intersectionObserver.observe(container);

      const onVisibility = () => {
        pageVisible = document.visibilityState === "visible";
        if (pageVisible) start();
        else stop();
      };
      document.addEventListener("visibilitychange", onVisibility);

      // ---- ponteiro (desligado nesta integracao) ---------------------------
      const onPointerMove = (event: MouseEvent) => {
        const target = canvas;
        if (!target) return;
        const rect = target.getBoundingClientRect();
        targetMouse[0] = (event.clientX - rect.left) / rect.width;
        targetMouse[1] = 1 - (event.clientY - rect.top) / rect.height;
      };

      const onPointerLeave = () => {
        targetMouse[0] = 0.5;
        targetMouse[1] = 0.5;
      };

      const activeCanvas = canvas;

      if (enableMouseInteraction) {
        activeCanvas.addEventListener("mousemove", onPointerMove);
        activeCanvas.addEventListener("mouseleave", onPointerLeave);
      }

      // ---- perda de contexto ----------------------------------------------
      const onContextLost = (event: Event) => {
        event.preventDefault();
        stop();
        onFailureRef.current?.();
      };
      activeCanvas.addEventListener("webglcontextlost", onContextLost);

      // Movimento reduzido: um unico quadro, num ponto qualquer da animacao.
      if (reduceMotion) {
        elapsed = 12;
        renderOnce();
      }

      return () => {
        disposed = true;
        stop();
        document.removeEventListener("visibilitychange", onVisibility);
        activeCanvas.removeEventListener("webglcontextlost", onContextLost);
        if (enableMouseInteraction) {
          activeCanvas.removeEventListener("mousemove", onPointerMove);
          activeCanvas.removeEventListener("mouseleave", onPointerLeave);
        }
        intersectionObserver?.disconnect();
        resizeObserver?.disconnect();
        // O canvas foi inserido imperativamente: precisa sair do mesmo jeito.
        if (activeCanvas.parentNode === container) container.removeChild(activeCanvas);
        renderer?.gl.getExtension("WEBGL_lose_context")?.loseContext();
        renderer = null;
        program = null;
        mesh = null;
        canvas = null;
        intersectionObserver = null;
        resizeObserver = null;
      };
    } catch {
      // WebGL indisponivel, contexto recusado ou shader rejeitado: o fundo em
      // CSS da secao permanece e o visitante nao ve mensagem de erro alguma.
      disposed = true;
      cancelAnimationFrame(frameId);
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      if (canvas && canvas.parentNode === container) container.removeChild(canvas);
      onFailureRef.current?.();
      return;
    }
  }, [
    speed,
    scale,
    brightness,
    color1,
    color2,
    noiseFrequency,
    noiseAmplitude,
    bandHeight,
    bandSpread,
    octaveDecay,
    layerOffset,
    colorSpeed,
    enableMouseInteraction,
    mouseInfluence,
  ]);

  return <div ref={containerRef} className="rt-aurora-canvas" />;
}
