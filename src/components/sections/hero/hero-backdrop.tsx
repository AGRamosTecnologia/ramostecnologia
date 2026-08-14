/**
 * Composicao abstrata do Hero.
 *
 * Quatro camadas CSS com velocidades de parallax diferentes. NAO ha estrelas,
 * nao ha representacao literal de espaco e nao ha imagem — a composicao e a
 * cena real desta entrega, nao uma lacuna.
 *
 * `--scene-heat` (0 → 1) e escrita pela timeline do Hero e controla a virada:
 * a cena esquenta quando a Ramos entra. `--scene-light` controla a luz geral.
 *
 * PONTO FUTURO DE INTEGRACAO DE MIDIA: quando `assets.hero.poster`/`video`
 * ficarem `ready`, a camada de fundo entra AQUI, atras de tudo, e a composicao
 * passa a funcionar como sobreposicao de marca. A timeline nao muda.
 * Ver `docs/V2-ASSETS-PENDING.md`.
 */

export function HeroBackdrop() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      {/* Camada 1 — campo profundo. A mais lenta. */}
      <div
        data-hero-layer="field"
        data-parallax=""
        className="absolute inset-[-10%] will-change-transform"
        style={{
          background:
            "radial-gradient(70% 55% at 24% 26%, rgba(46,123,255,calc(0.10 + 0.26 * var(--scene-heat, 0))), transparent 64%)," +
            "radial-gradient(60% 50% at 80% 74%, rgba(46,123,255,calc(0.05 + 0.14 * var(--scene-heat, 0))), transparent 68%)," +
            "linear-gradient(165deg, #0b1224 0%, #05070f 78%)",
        }}
      />

      {/* Camada 2 — malha geometrica. Ordem, estrutura, engenharia. */}
      <div
        data-hero-layer="grid"
        data-parallax=""
        className="absolute inset-[-14%] will-change-transform"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.055) 1px, transparent 1px)," +
            "linear-gradient(90deg, rgba(255,255,255,0.055) 1px, transparent 1px)",
          backgroundSize: "clamp(44px, 6vw, 84px) clamp(44px, 6vw, 84px)",
          maskImage: "radial-gradient(130% 95% at 26% 8%, #000 12%, transparent 72%)",
          opacity: "calc(0.42 + 0.5 * var(--scene-heat, 0))",
        }}
      />

      {/* Camada 3 — feixe de luz. A mais rapida; conduz o olhar na virada. */}
      <div
        data-hero-layer="beam"
        data-parallax=""
        className="absolute inset-[-22%] will-change-transform"
        style={{
          background:
            "conic-gradient(from 205deg at 62% 42%, transparent 0deg, rgba(46,123,255,0.20) 26deg, transparent 62deg)," +
            "radial-gradient(38% 62% at 62% 40%, rgba(232,217,181,0.10), transparent 70%)",
          opacity: "calc(0.18 + 0.72 * var(--scene-heat, 0))",
          filter: "blur(2px)",
        }}
      />

      {/* Hairline dourada — o unico ouro desta secao. */}
      <div
        className="absolute top-[38%] left-0 h-px w-full"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(212,175,55,calc(0.06 + 0.28 * var(--scene-heat, 0))) 42%, transparent 78%)",
        }}
      />

      {/* Camada 4 — grao. Estatica: nao acompanha o parallax. */}
      <span className="rt-grain" />

      {/* Vinheta: mantem o contraste do texto durante toda a cena. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 88% at 50% 50%, transparent 34%, rgba(5,7,15,0.62) 100%)",
        }}
      />
    </div>
  );
}
