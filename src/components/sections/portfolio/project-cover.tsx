"use client";

/**
 * Capa de projeto em video.
 *
 * Substitui o placeholder abstrato pela gravacao real do site publicado.
 * Silencioso, em loop, sem controles e sem tela cheia — e cenario, nao player.
 *
 * Reproducao conduzida por IntersectionObserver, nunca por evento de scroll:
 * toca enquanto o card esta em quadro, pausa fora dele e pausa com a aba
 * oculta. Nenhum estado de React e tocado por quadro.
 */

import { useEffect, useRef, useState } from "react";

import type { ProjectCover as ProjectCoverAsset } from "@/config/assets";

type ProjectCoverProps = {
  cover: ProjectCoverAsset;
  /** Descricao do projeto, para leitores de tela. */
  label: string;
};

export function ProjectCover({ cover, label }: ProjectCoverProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  /** Se o arquivo falhar, o fundo do card permanece — sem icone quebrado. */
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let inView = false;
    let pageVisible = document.visibilityState === "visible";

    /** `play()` devolve Promise: sem o catch, o autoplay barrado vira erro. */
    const tentarTocar = () => {
      if (reduceMotion || !inView || !pageVisible) return;
      video.play().catch(() => {
        /* Autoplay recusado pelo navegador: o poster permanece visivel. */
      });
    };

    const pausar = () => {
      if (!video.paused) video.pause();
    };

    // Movimento reduzido: o atributo `autoPlay` ja pos o video para tocar
    // antes deste efeito rodar, entao nao basta deixar de chamar `play()` —
    // e preciso parar e voltar ao primeiro quadro. O listener cobre a corrida
    // em que o navegador so inicia a reproducao depois daqui.
    const impedirReproducao = () => {
      pausar();
      if (video.currentTime !== 0) video.currentTime = 0;
    };

    if (reduceMotion) {
      impedirReproducao();
      video.addEventListener("play", impedirReproducao);
      return () => video.removeEventListener("play", impedirReproducao);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView) tentarTocar();
        else pausar();
      },
      // Comeca um pouco antes de entrar, para nao mostrar quadro congelado.
      { rootMargin: "120px 0px", threshold: 0.15 },
    );
    observer.observe(video);

    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible";
      if (pageVisible) tentarTocar();
      else pausar();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      pausar();
    };
  }, []);

  if (failed) return null;

  return (
    <video
      ref={videoRef}
      className="rt-project-cover"
      src={cover.src}
      poster={cover.poster}
      muted
      autoPlay
      loop
      playsInline
      disablePictureInPicture
      preload="metadata"
      aria-label={label}
      onError={() => setFailed(true)}
    />
  );
}
