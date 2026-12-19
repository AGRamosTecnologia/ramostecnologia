"use client";

/**
 * Capa de projeto em video.
 *
 * Substitui o placeholder abstrato pela gravacao real do site publicado.
 * Silencioso, em loop, sem controles e sem tela cheia — e cenario, nao player.
 *
 * NADA DA CAPA BAIXA NO CARREGAMENTO. O HTML sai sem `src`, sem `poster`,
 * sem `autoPlay` e com `preload="none"` (o `autoPlay` anulava o `preload` e
 * fazia as duas capas baixarem antes do video do Hero, ate sob movimento
 * reduzido). Dois IntersectionObserver, nunca evento de scroll:
 *
 *   1. APROXIMACAO — quando a area dos projetos chega a ~1 viewport da tela,
 *      atribui `poster` (e `src`, se houver movimento). Com `preload="none"`,
 *      atribuir a `src` nao baixa o video: so o poster e pedido aqui.
 *      Observa a area marcada com `data-cover-zone` (a janela do portfolio),
 *      e nao o proprio video: no desktop a galeria e horizontal e o segundo
 *      card fica recortado fora da tela ate a trilha andar — observado
 *      sozinho, ele so receberia o poster ja em quadro.
 *   2. REPRODUCAO — toca enquanto o card esta em quadro, pausa fora dele e
 *      com a aba oculta. E o `play()` que inicia o download do video.
 *
 * Movimento reduzido: o video nunca recebe `src` e nunca toca; so o poster,
 * atribuido do mesmo jeito (perto da viewport). A preferencia e acompanhada
 * em tempo de execucao: ligada com a capa tocando, o video para e perde a
 * `src`; desligada, a capa que ja esta perto da tela recebe a `src` e toca.
 *
 * PAUSA (WCAG 2.2.2). Cada capa tem um botao real de pausar/retomar, sempre
 * visivel (nao depende de hover), fora da mascara de revelacao e do parallax
 * (irmao da camada animada, nao filho). Pausada pelo visitante, a capa fica
 * pausada: o IntersectionObserver e a volta da aba nunca a retomam; so o
 * proprio botao. Sob movimento reduzido nada toca e o botao nao aparece (CSS).
 *
 * A caixa tem proporcao reservada pelo `.rt-portfolio-media` (16:10), entao
 * a chegada do poster ou do video nao desloca nada. Se o arquivo falhar, o
 * fundo do card permanece — sem icone quebrado. Nenhum estado de React e
 * tocado por quadro.
 */

import { useEffect, useRef, useState } from "react";

import { Pause, Play } from "@/components/ui/icons";
import type { ProjectCover as ProjectCoverAsset } from "@/config/assets";
import { ui } from "@/content/ui";

/**
 * Antecedencia da aproximacao: uma viewport inteira abaixo (e acima) da
 * tela. Da tempo de o poster (~70 KB) chegar antes de o card entrar, mesmo
 * numa rolagem rapida no celular, sem antecipar nada no carregamento — o
 * portfolio fica varias viewports abaixo do Hero.
 */
const NEAR_MARGIN = "100% 0px";

type ProjectCoverProps = {
  cover: ProjectCoverAsset;
  /** Descricao do projeto, para leitores de tela. */
  label: string;
  /** Nome do projeto, para o nome acessivel do botao de pausa. */
  name: string;
};

export function ProjectCover({ cover, label, name }: ProjectCoverProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  /** Se o arquivo falhar, o fundo do card permanece — sem icone quebrado. */
  const [failed, setFailed] = useState(false);
  /** Pausa escolhida pelo visitante. Estado so para o rotulo do botao. */
  const [paused, setPaused] = useState(false);
  /** Mesma pausa, lida pelos observadores sem recriar o efeito. */
  const pausedRef = useRef(false);
  /** `tentarTocar` do efeito atual, para o botao retomar. */
  const playRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Lido em tempo de execucao: a preferencia pode mudar com a pagina
    // aberta (configuracao do sistema), e as capas acompanham.
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;

    let near = false;
    let inView = false;
    let pageVisible = document.visibilityState === "visible";

    /** `play()` devolve Promise: sem o catch, o autoplay barrado vira erro. */
    const tentarTocar = () => {
      if (pausedRef.current || reduceMotion || !near || !inView || !pageVisible) return;
      video.play().catch(() => {
        /* Autoplay recusado pelo navegador: o poster permanece visivel. */
      });
    };

    const pausar = () => {
      if (!video.paused) video.pause();
    };

    /** So com movimento: atribui a fonte (perto da tela) e tenta tocar. */
    const ativarVideo = () => {
      if (reduceMotion || !near) return;
      // Reatribuir a mesma fonte reiniciaria o elemento (Strict Mode).
      if (video.getAttribute("src") !== cover.src) video.src = cover.src;
      tentarTocar();
    };

    /** Movimento reduzido ligado com a pagina aberta: para e solta o video. */
    const desativarVideo = () => {
      pausar();
      if (video.hasAttribute("src")) {
        video.removeAttribute("src");
        // Sem `src`, o `load()` so esvazia o elemento (sem evento de erro) e
        // o poster volta a ser o quadro exibido.
        video.load();
      }
    };

    // 1. Aproximacao: poster sempre; `src` so com movimento.
    const zone = video.closest<HTMLElement>("[data-cover-zone]") ?? video;
    const nearObserver = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        nearObserver.disconnect();
        near = true;
        video.poster = cover.poster;
        ativarVideo();
      },
      { rootMargin: NEAR_MARGIN },
    );
    nearObserver.observe(zone);

    // 2. Reproducao: comeca um pouco antes de entrar, para nao mostrar
    //    quadro congelado. Sob movimento reduzido nao toca nada.
    const playback = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView) tentarTocar();
        else pausar();
      },
      { rootMargin: "120px 0px", threshold: 0.15 },
    );
    playback.observe(video);

    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible";
      if (pageVisible) tentarTocar();
      else pausar();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onMotionChange = (event: MediaQueryListEvent) => {
      reduceMotion = event.matches;
      if (reduceMotion) desativarVideo();
      else ativarVideo();
    };
    motionQuery.addEventListener("change", onMotionChange);

    playRef.current = tentarTocar;

    return () => {
      playRef.current = null;
      nearObserver.disconnect();
      playback.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotionChange);
      pausar();
    };
  }, [cover]);

  const toggle = () => {
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
    if (next) videoRef.current?.pause();
    else playRef.current?.();
  };

  return (
    <>
      {/* Camada animada: a mascara de revelacao (celular) e o parallax
          (desktop) agem aqui dentro; o botao de pausa fica fora dela. */}
      <div data-project-mask className="rt-cover-mask">
        <div data-project-inner className="absolute inset-0">
          {failed ? null : (
            <video
              ref={videoRef}
              className="rt-project-cover"
              muted
              loop
              playsInline
              disablePictureInPicture
              preload="none"
              aria-label={label}
              onError={() => setFailed(true)}
            />
          )}
        </div>
      </div>

      {failed ? null : (
        <button
          type="button"
          onClick={toggle}
          className="rt-cover-toggle"
          aria-label={paused ? ui.portfolio.playCover(name) : ui.portfolio.pauseCover(name)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
      )}
    </>
  );
}
