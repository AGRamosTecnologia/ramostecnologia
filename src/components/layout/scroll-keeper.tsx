"use client";

/**
 * Guardiao da posicao de rolagem. Nao renderiza nada.
 *
 * As cenas (Hero, pilha de Serviços, Portfolio) mudam a altura do documento
 * quando montam e quando trocam de modo, e o ScrollTrigger mede e devolve a
 * rolagem nos seus `refresh`. Tres situacoes perdiam o lugar do visitante:
 *
 * 1. CARGA COM ANCORA (`/#servicos`, `/#projetos`). O navegador rola ate a
 *    ancora no parse, antes de as cenas montarem; as cenas mudam as alturas
 *    acima dela e a posicao final dependia do tempo de carga. Aqui o destino
 *    do `location.hash` e reaplicado depois de cada `refresh` do ScrollTrigger
 *    ate a pagina assentar (fontes e `load`), respeitando o `scroll-padding`
 *    do `html` e o `scroll-margin` do alvo.
 *
 * 2. RESIZE OU GIRO QUE CRUZA 1024 PX. O `gsap.matchMedia()` desfaz o modo
 *    anterior e monta o novo; nesse meio o documento passava por alturas em
 *    que a rolagem ia para o topo. Guardamos, com a pagina parada (fim de
 *    rolagem, fim de `refresh`), a secao que esta sob o header e a fracao
 *    percorrida dela; o primeiro `resize` congela essa medida e, no `refresh`
 *    seguinte, se o modo mudou, a rolagem volta a mesma fracao da mesma
 *    secao, ja no modo novo.
 *
 * 3. RECARREGAR OU VOLTAR SEM BFCACHE. O ScrollTrigger liga
 *    `history.scrollRestoration = "manual"` na primeira vez que escreve a
 *    rolagem, e o navegador deixava de restaurar: a posicao voltava ou nao,
 *    conforme o ScrollTrigger tivesse escrito antes. A posicao (secao +
 *    fracao) e guardada no `pagehide` e restaurada depois dos `refresh`, do
 *    mesmo jeito que a ancora. Em recarga e volta, a posicao salva tem
 *    prioridade sobre a ancora (semantica da restauracao do historico); na
 *    navegacao nova, so a ancora decide.
 *
 * A reaplicacao nunca desfaz uma navegacao do visitante. Ela termina com
 * qualquer gesto (roda, toque, tecla, ponteiro, clique), com `hashchange` e
 * `popstate`, quando o fragmento ja nao e o da carga e quando a rolagem se
 * afasta do que o proprio keeper deixou sem que o destino tenha andado.
 * Nenhum listener de `scroll`; nada por quadro.
 */

import { useEffect } from "react";

import { ScrollTrigger, SHORT_LANDSCAPE } from "@/lib/gsap";

/**
 * Condicoes em que as cenas trocam de modo: a largura de `MEDIA.desktop`
 * (sem a preferencia de movimento) e o celular deitado (Hero e pilha em
 * `flow`).
 */
const MODE_QUERIES = ["(min-width: 1024px)", SHORT_LANDSCAPE];
/**
 * Deslocamento da rolagem, entre duas reaplicacoes, a partir do qual ela nao
 * e mais do keeper (com o destino parado). Acima dos ajustes de subpixel e de
 * arredondamento; abaixo de qualquer rolagem intencional.
 */
const DRIFT_PX = 48;
/** Quanto tempo, depois de `load` e das fontes, a pagina ainda pode mudar. */
const SETTLE_MS = 1500;
/** Teto absoluto da reaplicacao, para nunca brigar com o visitante. */
const MAX_SETTLE_MS = 12000;
const STORAGE_KEY = "rt-scroll-position";

type Anchor = {
  /** Indice do filho de `<main>` sob a linha do header. */
  index: number;
  /** Fracao percorrida desse filho (0 = topo dele na linha do header). */
  fraction: number;
};

/** Linha de leitura: o `scroll-padding-top` do `html` (header + folga). */
function readingLine(): number {
  return parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
}

/** Filhos de `<main>`: secoes, ou o `pin-spacer` que envolve a secao fixada. */
function blocks(): HTMLElement[] {
  const main = document.getElementById("conteudo");
  return main
    ? Array.from(main.children).filter((el): el is HTMLElement => el instanceof HTMLElement)
    : [];
}

function captureAnchor(): Anchor | null {
  const line = readingLine();
  const list = blocks();
  for (let index = 0; index < list.length; index += 1) {
    const rect = list[index].getBoundingClientRect();
    if (rect.height > 0 && rect.top <= line && rect.bottom > line) {
      return { index, fraction: (line - rect.top) / rect.height };
    }
  }
  return null;
}

function anchorTop(anchor: Anchor): number | null {
  const block = blocks()[anchor.index];
  if (!block) return null;
  const rect = block.getBoundingClientRect();
  return Math.round(rect.top + window.scrollY + anchor.fraction * rect.height - readingLine());
}

/** Topo de rolagem que poe o alvo da ancora na linha de leitura. */
function hashTop(id: string): number | null {
  const target = document.getElementById(id);
  if (!target) return null;
  // Secao fixada pelo ScrollTrigger: o topo e o do `pin-spacer`, que segue
  // no fluxo (a propria secao pode estar `fixed`).
  const parent = target.parentElement;
  const box = parent?.classList.contains("pin-spacer") ? parent : target;
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  return Math.round(box.getBoundingClientRect().top + window.scrollY - readingLine() - margin);
}

function jumpTo(top: number | null) {
  if (top === null) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const clamped = Math.max(0, Math.min(top, max));
  if (Math.abs(window.scrollY - clamped) < 2) return;
  window.scrollTo({ top: clamped, behavior: "instant" });
  ScrollTrigger.update();
}

function decodeHash(): string | null {
  const raw = window.location.hash.slice(1);
  if (!raw) return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function navigationEntry(): PerformanceNavigationTiming | undefined {
  return performance.getEntriesByType("navigation")[0] as
    PerformanceNavigationTiming | undefined;
}

/**
 * Fragmento com que o documento foi carregado. O `name` da entrada de
 * navegacao guarda a URL da carga, com o `#`, e nao muda depois; o
 * `location.hash` muda se o visitante usou um link antes da hidratacao.
 */
function loadedHash(entry: PerformanceNavigationTiming | undefined): string {
  if (!entry) return window.location.hash;
  try {
    return new URL(entry.name).hash;
  } catch {
    return window.location.hash;
  }
}

function readSaved(): Anchor | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null") as
      (Anchor & { path: string }) | null;
    if (!saved || saved.path !== window.location.pathname) return null;
    if (!Number.isInteger(saved.index) || !Number.isFinite(saved.fraction)) return null;
    return { index: saved.index, fraction: saved.fraction };
  } catch {
    return null;
  }
}

export function ScrollKeeper() {
  useEffect(() => {
    // A troca de modo das cenas segue a GEOMETRIA da janela: 1024 px de
    // largura e o celular deitado. Sob movimento reduzido as cenas nao trocam
    // de modo, mas o layout muda de coluna em 1024 px do mesmo jeito: a
    // preferencia de movimento fica de fora das condicoes.
    const modeQueries = MODE_QUERIES.map((query) => window.matchMedia(query));
    const modeKey = () => modeQueries.map((query) => (query.matches ? "1" : "0")).join("");
    const cleanups: (() => void)[] = [];

    // ----------------------------------------------------------------
    // 1 e 3. Destino da carga.
    // ----------------------------------------------------------------
    // Recarregar e voltar: a posicao salva vence o fragmento, como na
    // restauracao nativa do historico (o `#` na URL pode ser de um clique no
    // menu bem antes de o visitante rolar para outro lugar). Navegacao nova:
    // so o fragmento decide.
    const entry = navigationEntry();
    const type = entry?.type ?? "navigate";
    const initialHash = window.location.hash;
    // O visitante ja usou um link antes da hidratacao: o navegador levou a
    // rolagem ate la e nada aqui pode desfazer isso.
    const navigatedEarly = initialHash !== loadedHash(entry);
    const hashId = navigatedEarly ? null : decodeHash();
    const saved =
      !navigatedEarly && (type === "reload" || type === "back_forward") ? readSaved() : null;
    const destination = saved ? () => anchorTop(saved) : hashId ? () => hashTop(hashId) : null;

    if (destination) {
      // `click` em captura cobre o link ativado antes da hidratacao (o
      // `pointerdown` chegou antes deste efeito) e a ativacao por leitor de
      // tela, que nao gera ponteiro nem tecla na pagina.
      const inputs = ["wheel", "touchstart", "keydown", "pointerdown", "click"] as const;
      const navigations = ["hashchange", "popstate"] as const;
      let active = true;
      let settleTimer = 0;
      let maxTimer = 0;
      /** Rolagem e destino da ultima reaplicacao (o que o keeper deixou). */
      let lastY: number | null = null;
      let lastTop: number | null = null;
      /**
       * Rolagem no INICIO do `refresh` do ScrollTrigger. Dentro do `refresh`
       * ele leva a rolagem a 0 para medir e depois a devolve, as vezes em
       * outro ponto (os espacadores dos pins mudam de altura): essa escrita e
       * do layout, nao do visitante, e a deriva se mede antes dela.
       */
      let refreshStartY: number | null = null;
      /**
       * Com `#` na URL o navegador faz a PROPRIA rolagem ate o fragmento logo
       * depois do `load`, animada (`scroll-behavior: smooth` no `html`). Ela
       * segue no compositor mesmo depois de um salto instantaneo daqui e
       * termina longe do destino (medido: 1440 `#servicos` parava em
       * y 7400-8600, destino 4804). Nao e o visitante: a regra de deriva so
       * vale depois que essa rolagem termina (`scrollend`), e nesse fim o
       * destino e reaplicado.
       */
      let driftArmed = !window.location.hash;
      const stop = () => {
        if (!active) return;
        active = false;
        window.clearTimeout(settleTimer);
        window.clearTimeout(maxTimer);
        window.removeEventListener("scrollend", onScrollEndNative);
        ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
        ScrollTrigger.removeEventListener("refresh", onRefresh);
        inputs.forEach((name) => window.removeEventListener(name, stop, true));
        navigations.forEach((name) => window.removeEventListener(name, stop));
      };
      const apply = (observedY = window.scrollY) => {
        if (!active) return;
        // O destino da carga deixou de ser o do visitante.
        if (window.location.hash !== initialHash) {
          stop();
          return;
        }
        const top = destination();
        // A rolagem andou desde a ultima reaplicacao sem que o destino
        // andasse junto: foi o visitante (barra de rolagem, rolagem por
        // programa, tecnologia assistiva), nao o layout. Quando o layout
        // muda acima do alvo, o destino e a rolagem andam juntos (ancoragem
        // de rolagem) ou so o destino anda.
        if (driftArmed && lastY !== null && lastTop !== null && top !== null) {
          const drift = Math.abs(observedY - lastY);
          if (drift > DRIFT_PX && Math.abs(top - lastTop) < drift / 2) {
            stop();
            return;
          }
        }
        jumpTo(top);
        lastY = window.scrollY;
        lastTop = top;
      };
      const onScrollEndNative = () => {
        if (driftArmed) return;
        driftArmed = true;
        lastY = null;
        apply();
      };
      const onRefreshInit = () => {
        refreshStartY = window.scrollY;
      };
      const onRefresh = () => {
        const observedY = refreshStartY ?? window.scrollY;
        refreshStartY = null;
        apply(observedY);
      };
      // A pagina assenta depois de `load` e das fontes (os dois disparam
      // `refresh`); a reaplicacao continua por mais `SETTLE_MS`.
      const settle = () => {
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(stop, SETTLE_MS);
      };
      const loaded =
        document.readyState === "complete"
          ? Promise.resolve()
          : new Promise<void>((resolve) =>
              window.addEventListener("load", () => resolve(), { once: true }),
            );
      const fontsReady =
        "fonts" in document ? document.fonts.ready.then(() => undefined) : Promise.resolve();
      void Promise.all([loaded, fontsReady]).then(() => {
        if (!active) return;
        apply();
        settle();
      });
      maxTimer = window.setTimeout(stop, MAX_SETTLE_MS);
      inputs.forEach((name) =>
        window.addEventListener(name, stop, { capture: true, passive: true }),
      );
      navigations.forEach((name) => window.addEventListener(name, stop));
      if (!driftArmed) window.addEventListener("scrollend", onScrollEndNative);
      ScrollTrigger.addEventListener("refreshInit", onRefreshInit);
      ScrollTrigger.addEventListener("refresh", onRefresh);
      requestAnimationFrame(() => apply());
      cleanups.push(stop);
    }

    // ----------------------------------------------------------------
    // 2. Troca de modo (1024 px, celular deitado): mesma secao, mesma fracao.
    // ----------------------------------------------------------------
    let lastMode = modeKey();
    /**
     * Ultima posicao medida com a pagina parada (fim de rolagem e fim de
     * `refresh`). No proprio `resize` a largura nova ja vale para o CSS, mas
     * as cenas ainda estao no modo anterior: medir ali dava uma fracao de um
     * layout hibrido.
     */
    let lastAnchor: Anchor | null = captureAnchor();
    let pending: (Anchor & { fromMode: string }) | null = null;
    let lastWidth = window.innerWidth;

    const onScrollEnd = () => {
      lastAnchor = captureAnchor();
    };
    const onResize = () => {
      // Um `resize` so de altura (barra do navegador no celular e no tablet)
      // nao tem `refresh` do ScrollTrigger (`ignoreMobileResize`), e uma
      // ancora guardada ali ficaria velha ate o proximo giro. So conta se a
      // largura mudou ou se a propria altura trocou o modo.
      const width = window.innerWidth;
      if (width === lastWidth && modeKey() === lastMode) return;
      lastWidth = width;
      // So o primeiro `resize` de uma rajada: ele ainda ve o modo anterior.
      if (pending || !lastAnchor) return;
      pending = { ...lastAnchor, fromMode: lastMode };
    };
    const onRefresh = () => {
      const nowMode = modeKey();
      if (pending && pending.fromMode !== nowMode) jumpTo(anchorTop(pending));
      pending = null;
      lastMode = nowMode;
      lastAnchor = captureAnchor();
    };
    window.addEventListener("resize", onResize, { passive: true });
    ScrollTrigger.addEventListener("scrollEnd", onScrollEnd);
    ScrollTrigger.addEventListener("refresh", onRefresh);
    cleanups.push(() => {
      window.removeEventListener("resize", onResize);
      ScrollTrigger.removeEventListener("scrollEnd", onScrollEnd);
      ScrollTrigger.removeEventListener("refresh", onRefresh);
    });

    // ----------------------------------------------------------------
    // 3. Guarda a posicao ao sair (recarga, navegacao sem bfcache).
    // ----------------------------------------------------------------
    const onPageHide = () => {
      const anchor = captureAnchor();
      try {
        if (anchor) {
          sessionStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ ...anchor, path: window.location.pathname }),
          );
        } else {
          sessionStorage.removeItem(STORAGE_KEY);
        }
      } catch {
        /* Armazenamento indisponivel (modo privado): sem restauracao. */
      }
    };
    window.addEventListener("pagehide", onPageHide);
    cleanups.push(() => window.removeEventListener("pagehide", onPageHide));

    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return null;
}
