/**
 * Composicao abstrata do Hero.
 *
 * Quatro camadas CSS com velocidades de parallax diferentes. NAO ha estrelas,
 * nao ha representacao literal de espaco e nao ha imagem — a composicao e a
 * PRIMEIRA pintura da secao e o fallback se o video faltar ou falhar.
 *
 * A virada (a cena esquenta quando a Ramos entra) e feita SO com `opacity`
 * nos nos que mudam, marcados com `data-hero-heat="<opacidade final>"`. A
 * opacidade inicial (fria) vive no `style` de cada no; a timeline do Hero
 * leva cada um ate o valor do atributo. Antes uma variavel CSS
 * (`--scene-heat`) era tweenada na `section` inteira: por ser herdada,
 * invalidava o estilo de toda a subarvore a cada quadro e repintava os
 * gradientes grandes.
 *
 * Enquanto o video do Hero tem quadro decodificado, esta composicao fica
 * fora da renderizacao (`display: none` via `[data-hero-frames]`
 * no CSS) — nada pinta, nada compoe e o grao deixa de misturar por baixo de
 * uma camada opaca. Ela volta inteira se o video falhar.
 */

export function HeroBackdrop() {
  return (
    <div className="rt-hero-backdrop absolute inset-0 overflow-hidden" aria-hidden>
      {/* Camada 1 — campo profundo. A mais lenta. */}
      <div
        data-hero-layer="field"
        data-parallax=""
        className="absolute inset-[-10%] will-change-transform"
        style={{
          background:
            "radial-gradient(70% 55% at 24% 26%, rgba(46,123,255,0.10), transparent 64%)," +
            "radial-gradient(60% 50% at 80% 74%, rgba(46,123,255,0.05), transparent 68%)," +
            "linear-gradient(165deg, #0b1224 0%, #05070f 78%)",
        }}
      >
        {/* Luz quente do campo: mesma geometria, entra so por opacidade.
            Alfas calculados para que a soma equivalha a 0.36 / 0.19 do
            gradiente original no estado final. */}
        <div
          data-hero-heat="1"
          className="absolute inset-0"
          style={{
            opacity: 0,
            background:
              "radial-gradient(70% 55% at 24% 26%, rgba(46,123,255,0.29), transparent 64%)," +
              "radial-gradient(60% 50% at 80% 74%, rgba(46,123,255,0.15), transparent 68%)",
          }}
        />
      </div>

      {/* Camada 2 — malha geometrica. Ordem, estrutura, engenharia. */}
      <div
        data-hero-layer="grid"
        data-hero-heat="0.92"
        data-parallax=""
        className="absolute inset-[-14%] will-change-transform"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.055) 1px, transparent 1px)," +
            "linear-gradient(90deg, rgba(255,255,255,0.055) 1px, transparent 1px)",
          backgroundSize: "clamp(44px, 6vw, 84px) clamp(44px, 6vw, 84px)",
          maskImage: "radial-gradient(130% 95% at 26% 8%, #000 12%, transparent 72%)",
          opacity: 0.42,
        }}
      />

      {/* Camada 3 — feixe de luz. A mais rapida; conduz o olhar na virada. */}
      <div
        data-hero-layer="beam"
        data-hero-heat="0.9"
        data-parallax=""
        className="absolute inset-[-22%] will-change-transform"
        style={{
          background:
            "conic-gradient(from 205deg at 62% 42%, transparent 0deg, rgba(46,123,255,0.20) 26deg, transparent 62deg)," +
            "radial-gradient(38% 62% at 62% 40%, rgba(232,217,181,0.10), transparent 70%)",
          opacity: 0.18,
          filter: "blur(2px)",
        }}
      />

      {/* Hairline dourada — o unico ouro desta secao. Alfa final no
          gradiente; a opacidade inicial reproduz o alfa frio (0.06/0.34).
          `data-hero-gold`: apaga no inicio da saida da cena (hero.tsx). */}
      <div
        data-hero-heat="1"
        data-hero-gold
        className="absolute top-[38%] left-0 h-px w-full"
        style={{
          opacity: 0.18,
          background:
            "linear-gradient(90deg, transparent, rgba(212,175,55,0.34) 42%, transparent 78%)",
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
