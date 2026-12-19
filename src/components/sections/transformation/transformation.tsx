"use client";

/**
 * Dores e transformacao — padrao *Before-After Transformation*
 * (retornado por `ui-ux-pro-max --domain landing`).
 *
 * Cada linha troca de estado durante a rolagem: a dificuldade da e lugar a
 * solucao da Ramos. Substituicao visual, nao seis cards genericos em grade.
 * Sem contador, sem metrica, sem percentual.
 *
 * A informacao NUNCA depende do movimento nem da cor: os rotulos "Hoje" e
 * "Com a Ramos" sao texto real, e no modo `flow` os dois estados aparecem
 * lado a lado.
 *
 * SEQUENCIA GARANTIDA: cada linha comeca em "Hoje" e so se transforma quando
 * ela propria entra na area de leitura — ver o comentario do gatilho abaixo.
 *
 * Mapa de motion em `docs/V2-MOTION-MAP.md` §3.3.
 */

import { useLayoutEffect, useRef } from "react";

import { transformations } from "@/content/narrative";
import { ui } from "@/content/ui";
import { EASE, gsap, type MediaConditions, MEDIA } from "@/lib/gsap";

export function Transformation() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = root.current;
    if (!section) return;

    const mm = gsap.matchMedia(section);

    mm.add(MEDIA, (context) => {
      const { desktop, reduceMotion } = context.conditions as MediaConditions;

      // Reduced motion: os dois estados ficam visiveis lado a lado, rotulados.
      if (reduceMotion) {
        section.dataset.scene = "flow";
        return;
      }

      section.dataset.scene = "cinematic";

      const rows = gsap.utils.toArray<HTMLElement>("[data-transform-row]", section);
      if (rows.length === 0) return;

      const shift = desktop ? 12 : 6;

      // CADA LINHA TEM O PROPRIO GATILHO.
      //
      // A versao anterior usava UMA timeline ancorada na seção inteira
      // (`start: "top 62%"`). Como a seção é alta, o progresso já corria
      // enquanto apenas o cabeçalho estava visível: ao chegar nas linhas
      // 01–03 elas já apareciam transformadas e a narrativa se perdia.
      //
      // Com um gatilho por linha, é impossível consumir uma transformação
      // antes de chegar nela: a janela de scroll de cada linha começa
      // depois que a própria linha entra na área de leitura.
      const parts = rows.flatMap((row) => {
        const pain = row.querySelector<HTMLElement>("[data-transform-pain]");
        const solution = row.querySelector<HTMLElement>("[data-transform-solution]");
        return pain && solution ? [{ row, pain, solution }] : [];
      });

      // Estados iniciais explícitos e determinísticos — nada de `from()`
      // ambíguo que dependa do estilo já aplicado. UMA chamada por grupo de
      // alvos (Fase 5, r3): o GSAP lê os estilos de todos e só depois
      // escreve. Um `set` por linha intercalava leitura e escrita e cada
      // leitura forçava um recálculo de estilo na hidratação.
      gsap.set(
        parts.map(({ pain }) => pain),
        { autoAlpha: 1, x: 0 },
      );
      gsap.set(
        parts.map(({ solution }) => solution),
        { autoAlpha: 0, x: shift },
      );
      gsap.set(
        parts.map(({ row }) => row),
        { "--row-heat": 0 },
      );

      parts.forEach(({ row, pain, solution }) => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: row,
              // A linha entra em `start` já no estado "Hoje" e permanece
              // legível durante toda a subida até esse ponto — essa é a
              // pausa de leitura. Só então a troca começa.
              start: desktop ? "top 68%" : "top 80%",
              // Janela de 30% (desktop) / 34% (celular) da viewport. Com
              // `EASE.swap` (cubica, inclinacao maxima 3x), cada metade da
              // troca precisa de ~120 px de rolagem no desktop para a
              // opacidade ir de 0,9 a 0,1 em >= 45 px e nao saltar mais que
              // ~0,25 por quadro a 720 px/s.
              end: desktop ? "top 38%" : "top 46%",
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          })
          // Passagem SEQUENCIAL, nao simultanea: o estado "Hoje" sai por
          // completo antes de "Com a Ramos" entrar. Com as duas frases na
          // mesma celula do grid, um crossfade simultaneo deixava os dois
          // textos sobrepostos e ilegiveis no meio da transicao.
          // E uma TROCA bidirecional dentro de scrub: as duas metades usam
          // `EASE.swap` (MASTER §6, `--ease-inout`). Com a familia expo a
          // opacidade ia de 0,9 a 0,1 em ~20 px de rolagem e estalava; com
          // `expo.in` o "Hoje" ficava parado e sumia de uma vez no fim.
          .to(pain, { autoAlpha: 0, x: -shift, duration: 0.47, ease: EASE.swap }, 0)
          .to(solution, { autoAlpha: 1, x: 0, duration: 0.47, ease: EASE.swap }, 0.53)
          .to(row, { "--row-heat": 1, duration: 1, ease: "none" }, 0);
      });

      return () => {
        section.dataset.scene = "flow";
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      id="transformacao"
      data-scene="flow"
      className="rt-section rt-transform"
      aria-labelledby="transform-title"
    >
      <div className="rt-container">
        <header className="max-w-[46rem]">
          <p className="rt-eyebrow">{ui.transformation.eyebrow}</p>
          <div className="rt-rule-gold mt-4 mb-6" />
          <h2 id="transform-title" className="rt-section-title">
            {ui.transformation.title}
          </h2>
          <p className="rt-lead mt-5">{ui.transformation.lead}</p>
        </header>

        <ol className="rt-transform-list">
          {transformations.map((item, index) => (
            <li key={item.id} data-transform-row className="rt-transform-row">
              <span className="rt-transform-index" aria-hidden>
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="rt-transform-swap">
                <p data-transform-pain className="rt-transform-state rt-transform-pain">
                  <span className="rt-transform-label">{ui.transformation.painLabel}</span>
                  {item.pain}
                </p>

                <p data-transform-solution className="rt-transform-state rt-transform-solution">
                  <span className="rt-transform-label">{ui.transformation.solutionLabel}</span>
                  {item.solution}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
