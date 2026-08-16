/**
 * Geradores determinísticos das sete distribuições de partículas do Hero.
 *
 * PRINCÍPIO CENTRAL — "a mesma matéria".
 *
 * Toda partícula `i` recebe UMA vez um conjunto de parâmetros próprios
 * (`ParticleParams`): azimute, altura normalizada, raio, semente. Cada um dos
 * sete geradores consome exatamente esses mesmos parâmetros para calcular a
 * posição de `i` na sua forma.
 *
 * Consequência: a partícula `i` não é reposicionada ao acaso a cada forma —
 * ela ocupa a posição correspondente em todas elas. O morph entre dois estados
 * é a interpolação de uma matéria contínua, não a troca de dois sistemas.
 *
 * Nada aqui usa `Math.random()`. Todo valor vem de um gerador com semente fixa,
 * então o resultado é idêntico entre recargas, remounts e React Strict Mode.
 */

/** PRNG determinístico (mulberry32). Mesma semente, mesma sequência. */
export function createRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Parâmetros fixos de cada partícula, compartilhados por todas as formas. */
export type ParticleParams = {
  /** Índice normalizado 0..1, na ordem do buffer. */
  readonly t: Float32Array;
  /** Azimute em radianos, distribuído pelo ângulo áureo. */
  readonly azimuth: Float32Array;
  /** Altura normalizada -1..1 (distribuição de esfera uniforme). */
  readonly height: Float32Array;
  /** Raio relativo 0..1, com concentração para o interior. */
  readonly radius: Float32Array;
  /** Ruído por partícula, -1..1, para quebrar regularidade. */
  readonly jitter: Float32Array;
  /** Semente 0..1 usada pelo shader no movimento ambiente. */
  readonly seed: Float32Array;
};

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/**
 * Cria os parâmetros de todas as partículas. Chamado UMA vez.
 * `count` define o índice lógico: a partícula `i` é a mesma em toda a narrativa.
 */
export function createParams(count: number, seed = 20260815): ParticleParams {
  const random = createRandom(seed);

  const t = new Float32Array(count);
  const azimuth = new Float32Array(count);
  const height = new Float32Array(count);
  const radius = new Float32Array(count);
  const jitter = new Float32Array(count);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    t[i] = count > 1 ? i / (count - 1) : 0;
    azimuth[i] = i * GOLDEN_ANGLE;
    // Distribuição uniforme em esfera: y = 1 - 2i/n evita acúmulo nos polos.
    height[i] = 1 - (2 * i) / Math.max(1, count - 1);
    // `cbrt` concentra levemente para o interior, dando volume em vez de casca.
    radius[i] = Math.cbrt(random());
    jitter[i] = random() * 2 - 1;
    seeds[i] = random();
  }

  return { t, azimuth, height, radius, jitter, seed: seeds };
}

/** Escala geral da cena, em unidades de mundo. */
const SCALE = 3.2;

type Generator = (p: ParticleParams, out: Float32Array) => void;

/**
 * 1 — GLOBO CÓSMICO.
 * Nuvem esférica com densidade irregular. Abstrata: sem continentes, sem
 * aparência de planeta. A variação radial cria profundidade de nebulosa.
 */
export const generateGlobe: Generator = (p, out) => {
  const n = p.t.length;
  for (let i = 0; i < n; i++) {
    const y = p.height[i];
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const a = p.azimuth[i];
    // Casca predominante com alguma matéria interna.
    const r = SCALE * (0.72 + 0.28 * p.radius[i]) * (1 + 0.05 * p.jitter[i]);

    out[i * 3] = Math.cos(a) * ring * r;
    out[i * 3 + 1] = y * r;
    out[i * 3 + 2] = Math.sin(a) * ring * r;
  }
};

/**
 * 2 — COMPRESSÃO.
 * O mesmo globo achatado no eixo Y e alargado em XZ. A matéria é empurrada,
 * não substituída — a leitura é de compressão física.
 */
export const generateCompression: Generator = (p, out) => {
  const n = p.t.length;
  for (let i = 0; i < n; i++) {
    const y = p.height[i];
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const a = p.azimuth[i];
    const r = SCALE * (0.72 + 0.28 * p.radius[i]) * (1 + 0.05 * p.jitter[i]);

    out[i * 3] = Math.cos(a) * ring * r * 1.34;
    out[i * 3 + 1] = y * r * 0.34;
    out[i * 3 + 2] = Math.sin(a) * ring * r * 1.34;
  }
};

/**
 * 3 — AMPULHETA.
 * Perfil de raio que estrangula no centro e abre nas extremidades.
 * A altura passa a ser o eixo condutor da forma.
 */
export const generateHourglass: Generator = (p, out) => {
  const n = p.t.length;
  for (let i = 0; i < n; i++) {
    const y = p.height[i];
    const a = p.azimuth[i];
    // Estrangulamento: raio mínimo em y=0, máximo em |y|=1.
    const waist = 0.16 + 1.02 * y * y;
    const r = SCALE * waist * (0.35 + 0.65 * p.radius[i]) * (1 + 0.06 * p.jitter[i]);

    out[i * 3] = Math.cos(a) * r;
    out[i * 3 + 1] = y * SCALE * 1.12;
    out[i * 3 + 2] = Math.sin(a) * r;
  }
};

/**
 * 4 — TORÇÃO.
 * A ampulheta com rotação proporcional à altura. O cisalhamento é contínuo,
 * então a silhueta permanece reconhecível enquanto se retorce.
 */
export const generateTwist: Generator = (p, out) => {
  const n = p.t.length;
  const TURNS = 2.6;
  for (let i = 0; i < n; i++) {
    const y = p.height[i];
    const a = p.azimuth[i] + y * TURNS * Math.PI;
    const waist = 0.16 + 1.02 * y * y;
    const r = SCALE * waist * (0.35 + 0.65 * p.radius[i]) * (1 + 0.06 * p.jitter[i]);

    out[i * 3] = Math.cos(a) * r;
    out[i * 3 + 1] = y * SCALE * 1.12;
    out[i * 3 + 2] = Math.sin(a) * r;
  }
};

/**
 * 5 — COLUNA / FLUXO VERTICAL.
 * O estrangulamento se propaga por toda a altura: a ampulheta torcida vira um
 * fluxo estreito e alto, com leve rotação residual herdada da torção.
 */
export const generateColumn: Generator = (p, out) => {
  const n = p.t.length;
  for (let i = 0; i < n; i++) {
    const y = p.height[i];
    const a = p.azimuth[i] + y * 1.1 * Math.PI;
    const r = SCALE * 0.2 * (0.3 + 0.7 * p.radius[i]) * (1 + 0.18 * p.jitter[i]);

    out[i * 3] = Math.cos(a) * r;
    out[i * 3 + 1] = y * SCALE * 1.55;
    out[i * 3 + 2] = Math.sin(a) * r;
  }
};

/**
 * 6 — ABERTURA LATERAL.
 * A coluna se abre: o raio cresce com a distância ao centro e a altura colapsa.
 * É o estágio intermediário que prepara a leitura horizontal.
 */
export const generateOpening: Generator = (p, out) => {
  const n = p.t.length;
  for (let i = 0; i < n; i++) {
    const y = p.height[i];
    const a = p.azimuth[i] + y * 0.5 * Math.PI;
    // Abertura em leque: quanto mais longe do centro vertical, mais largo.
    const spread = 0.28 + 1.5 * Math.abs(y);
    const r = SCALE * spread * (0.4 + 0.6 * p.radius[i]) * (1 + 0.1 * p.jitter[i]);

    out[i * 3] = Math.cos(a) * r;
    out[i * 3 + 1] = y * SCALE * 0.42;
    out[i * 3 + 2] = Math.sin(a) * r * 0.55;
  }
};

/**
 * 7 — PAISAGEM GALÁCTICA.
 * Disco espiral achatado e largo, com braços definidos por rotação
 * proporcional ao raio. Espessura pequena em Y produz a leitura de paisagem.
 */
export const generateGalaxyLandscape: Generator = (p, out) => {
  const n = p.t.length;
  const ARMS = 3;
  const SPIN = 2.35;

  for (let i = 0; i < n; i++) {
    // Raio com concentração central (núcleo mais denso que as bordas).
    const rn = Math.pow(p.radius[i], 0.62);
    const r = SCALE * (0.12 + 1.75 * rn);

    // Braço espiral: o ângulo do braço mais o giro proporcional ao raio.
    const arm = (i % ARMS) * ((Math.PI * 2) / ARMS);
    const a = arm + rn * SPIN * Math.PI + p.jitter[i] * 0.34;

    // Dispersão maior nas bordas — o braço "abre" conforme se afasta.
    const scatter = 0.06 + 0.3 * rn;

    out[i * 3] = Math.cos(a) * r + p.jitter[i] * scatter * SCALE * 0.5;
    // Disco fino: a espessura cai com o raio, engrossando só no núcleo.
    out[i * 3 + 1] =
      p.height[i] * SCALE * (0.16 - 0.1 * rn) + p.jitter[i] * scatter * 0.22 * SCALE;
    out[i * 3 + 2] = Math.sin(a) * r * 0.68 + p.jitter[i] * scatter * SCALE * 0.34;
  }
};

/** Os sete estados, na ordem narrativa. */
export const GENERATORS: readonly Generator[] = [
  generateGlobe,
  generateCompression,
  generateHourglass,
  generateTwist,
  generateColumn,
  generateOpening,
  generateGalaxyLandscape,
];

/**
 * Pontos de progresso de cada estado, conforme a direção da narrativa.
 * `0` globo → `1` paisagem galáctica.
 */
export const CHECKPOINTS: readonly number[] = [0.0, 0.16, 0.32, 0.48, 0.64, 0.82, 1.0];

/** Pré-calcula as sete distribuições. Executado UMA vez por montagem. */
export function buildShapes(params: ParticleParams): Float32Array[] {
  const count = params.t.length;
  return GENERATORS.map((generate) => {
    const buffer = new Float32Array(count * 3);
    generate(params, buffer);
    return buffer;
  });
}

/**
 * Converte o progresso global (0..1) no segmento atual e no progresso local
 * dentro dele. É o que permite manter apenas origem e destino no buffer.
 */
export function resolveSegment(progress: number): { index: number; local: number } {
  const p = Math.min(1, Math.max(0, progress));
  const last = CHECKPOINTS.length - 2;

  for (let i = 0; i <= last; i++) {
    const start = CHECKPOINTS[i];
    const end = CHECKPOINTS[i + 1];
    if (p <= end || i === last) {
      const span = end - start;
      return { index: i, local: span > 0 ? Math.min(1, Math.max(0, (p - start) / span)) : 0 };
    }
  }

  return { index: 0, local: 0 };
}

/**
 * Paleta por partícula, atribuída UMA vez por índice.
 *
 * Como a cor é um atributo estático indexado pela partícula e apenas a posição
 * é interpolada, uma partícula dourada continua dourada em todos os sete
 * estados. Nenhuma cor é recalculada durante o morph.
 */
export function createColors(params: ParticleParams, seed = 71713): Float32Array {
  const count = params.t.length;
  const colors = new Float32Array(count * 3);
  const random = createRandom(seed);

  // Azul elétrico, azul profundo, índigo e violeta — sem neon saturado.
  const COOL: [number, number, number][] = [
    [0.18, 0.48, 1.0], // azul elétrico
    [0.1, 0.28, 0.78], // azul profundo
    [0.29, 0.24, 0.78], // índigo
    [0.45, 0.29, 0.8], // violeta
    [0.55, 0.72, 1.0], // azul claro (realce)
  ];
  // Dourado e cobre, presença mínima.
  const WARM: [number, number, number][] = [
    [0.93, 0.74, 0.33], // dourado
    [0.85, 0.55, 0.28], // cobre
  ];

  for (let i = 0; i < count; i++) {
    const roll = random();
    // ~12% de partículas quentes, dentro da faixa pedida de 10-15%.
    const warm = roll < 0.12;
    const palette = warm ? WARM : COOL;
    const pick = palette[Math.floor(random() * palette.length) % palette.length];

    // Variação de brilho por partícula, mantendo a mesma matiz.
    const lift = 0.82 + random() * 0.36;
    colors[i * 3] = Math.min(1, pick[0] * lift);
    colors[i * 3 + 1] = Math.min(1, pick[1] * lift);
    colors[i * 3 + 2] = Math.min(1, pick[2] * lift);
  }

  return colors;
}

/** Tamanho individual, determinístico. Poucas partículas maiores criam relevo. */
export function createSizes(params: ParticleParams, seed = 40961): Float32Array {
  const count = params.t.length;
  const sizes = new Float32Array(count);
  const random = createRandom(seed);

  for (let i = 0; i < count; i++) {
    const r = random();
    // Cauda curta de partículas maiores; a maioria permanece discreta.
    sizes[i] = r > 0.985 ? 2.6 + random() * 1.4 : 0.7 + r * 1.05;
  }

  return sizes;
}
