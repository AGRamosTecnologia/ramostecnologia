/**
 * Shaders do sistema de partículas do Hero.
 *
 * A interpolação entre estados acontece INTEIRAMENTE no vertex shader: a CPU
 * só troca os buffers de origem e destino quando o progresso cruza a fronteira
 * de um segmento. Nenhuma posição é recalculada por frame na CPU.
 */

export const VERTEX_SHADER = /* glsl */ `
precision highp float;

attribute vec3 aFrom;      // posição no estado de origem do segmento
attribute vec3 aTo;        // posição no estado de destino do segmento
attribute vec3 aColor;     // cor fixa da partícula (nunca muda no morph)
attribute float aSize;     // tamanho individual
attribute float aSeed;     // semente 0..1 para o movimento ambiente

uniform float uMorph;      // progresso local dentro do segmento, 0..1
uniform float uTime;       // segundos
uniform float uPixelRatio;
uniform float uScale;      // escala de tamanho por qualidade/densidade
uniform float uFade;       // opacidade global (entrada / saída da cena)

varying vec3 vColor;
varying float vAlpha;

void main() {
  // "smoothstep" remove a aceleração linear na troca de estados: a matéria
  // parte e chega em repouso, o que impede o "salto" nas fronteiras.
  float m = smoothstep(0.0, 1.0, uMorph);
  vec3 pos = mix(aFrom, aTo, m);

  // Movimento ambiente: respiração mínima, deliberadamente pequena para não
  // deformar a silhueta nem competir com o scroll.
  float phase = aSeed * 6.2831853;
  float breath = sin(uTime * 0.32 + phase) * 0.021;
  float sway = cos(uTime * 0.21 + phase * 1.7) * 0.017;
  pos += normalize(pos + 0.0001) * breath;
  pos.x += sway;
  pos.y += sin(uTime * 0.27 + phase * 0.6) * 0.012;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  // Atenuação por profundidade — partículas distantes ficam menores.
  float dist = max(0.001, -mvPosition.z);
  gl_PointSize = aSize * uScale * uPixelRatio * (9.0 / dist);

  vColor = aColor;

  // Partículas muito ao fundo perdem presença, criando profundidade sem névoa.
  float depthFade = smoothstep(26.0, 5.0, dist);
  vAlpha = uFade * mix(0.28, 1.0, depthFade);
}
`;

export const FRAGMENT_SHADER = /* glsl */ `
precision highp float;

varying vec3 vColor;
varying float vAlpha;

void main() {
  // Ponto circular com borda suave. O "discard" fora do circulo evita o
  // quadrado do point sprite e reduz overdraw do blending aditivo.
  vec2 uv = gl_PointCoord - 0.5;
  float d = dot(uv, uv);
  if (d > 0.25) discard;

  // Queda suave do centro para a borda: núcleo sólido, halo curto.
  float falloff = 1.0 - smoothstep(0.0, 0.25, d);
  float core = pow(falloff, 1.7);

  // O brilho vem da própria composição das partículas, não de post-processing.
  gl_FragColor = vec4(vColor * (0.55 + 0.75 * core), core * vAlpha);
}
`;
