import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { brandColors, brandSymbol } from "@/config/brand";
import { siteUrl } from "@/config/env";
import { seo } from "@/content/seo";

/**
 * Imagem de prévia de link (Open Graph), gerada no build com `next/og`
 * (decisao D13): so a tipografia, as cores e o simbolo da marca. Nada de
 * imagem gerada por IA, banco de imagens, pessoa ou tela de projeto.
 *
 * Por que um route handler em `og.png/` e nao a convencao
 * `opengraph-image.tsx`: no export estatico, a convencao vira o arquivo
 * `out/opengraph-image`, SEM extensao, e o LiteSpeed da Hostinger serve
 * extensao desconhecida como `text/plain` — o WhatsApp e o Facebook podem
 * recusar a imagem. Aqui o arquivo sai como `out/og.png` e o servidor manda
 * `image/png` sem regra extra. As tags `og:image*` sao declaradas em
 * `layout.tsx`, e o cartao do X herda a mesma imagem.
 *
 * Composicao assimetrica: texto a esquerda, simbolo a direita sob uma luz
 * azul ambiente. Contraste sobre `navy-900`: titulo 17,9:1, linha 9,67:1,
 * rotulo em champanhe 14,07:1 (MASTER §1). O dourado fica so no simbolo.
 */

export const dynamic = "force-static";

const { width: WIDTH, height: HEIGHT } = seo.ogImage;
const SYMBOL = 300;
const GLOW = 720;
const PAD_X = 80;
const PAD_Y = 68;

const symbolData = await readFile(join(process.cwd(), "public", brandSymbol.src), "base64");
const symbolSrc = `data:image/png;base64,${symbolData}`;

/**
 * Tri-stack da marca (MASTER §2) em TTF — o Satori nao le woff2. Origem,
 * subconjunto e licenca em `src/app/_og/fonts/README.md`. Arquivo faltando
 * quebra o build de proposito: a imagem nunca sai com fonte errada em silencio.
 */
const fontDir = join(process.cwd(), "src", "app", "_og", "fonts");
const [spaceGrotesk, inter, jetbrainsMono] = await Promise.all(
  ["SpaceGrotesk-Bold.ttf", "Inter-Medium.ttf", "JetBrainsMono-Medium.ttf"].map((file) =>
    readFile(join(fontDir, file)),
  ),
);
const fonts = [
  { name: "Space Grotesk", data: spaceGrotesk, weight: 700, style: "normal" },
  { name: "Inter", data: inter, weight: 500, style: "normal" },
  { name: "JetBrains Mono", data: jetbrainsMono, weight: 500, style: "normal" },
] as const;

/** Dominio exibido no rodape da imagem. Sem dominio configurado, nada sai. */
const host = siteUrl ? new URL(siteUrl).host : null;

export function GET() {
  const { eyebrow, headline, line } = seo.ogImage;
  const [firstWord, ...rest] = headline.split(" ");

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: brandColors.navy900,
      }}
    >
      {/* Luz ambiente atras do simbolo. Unica fonte de luz da cena. O
          gradiente chega a zero antes da borda da caixa (70% da distancia
          ate o canto < meio lado) e a caixa e redonda: nenhuma costura. */}
      <div
        style={{
          position: "absolute",
          left: WIDTH - PAD_X - SYMBOL / 2 - GLOW / 2,
          top: HEIGHT / 2 - GLOW / 2,
          width: GLOW,
          height: GLOW,
          borderRadius: GLOW / 2,
          display: "flex",
          backgroundImage:
            "radial-gradient(circle at center, rgba(46, 123, 255, 0.26) 0%, rgba(46, 123, 255, 0.08) 38%, rgba(46, 123, 255, 0) 68%)",
        }}
      />

      {/* Chao levemente mais escuro na base, para assentar a composicao. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 220,
          display: "flex",
          backgroundImage: `linear-gradient(to bottom, rgba(5, 7, 15, 0), ${brandColors.void})`,
        }}
      />

      {/* eslint-disable-next-line @next/next/no-img-element -- Satori so aceita <img>. */}
      <img
        src={symbolSrc}
        alt=""
        width={SYMBOL}
        height={SYMBOL}
        style={{
          position: "absolute",
          left: WIDTH - PAD_X - SYMBOL,
          top: (HEIGHT - SYMBOL) / 2,
        }}
      />

      <div
        style={{
          position: "absolute",
          left: PAD_X,
          top: PAD_Y,
          bottom: PAD_Y,
          width: 680,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: "JetBrains Mono",
            fontWeight: 500,
            fontSize: 22,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: brandColors.champagne,
          }}
        >
          {eyebrow}
        </div>

        <div style={{ display: "flex", flexGrow: 1 }} />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: "Space Grotesk",
            fontWeight: 700,
            fontSize: 104,
            lineHeight: 0.94,
            letterSpacing: -3,
            color: brandColors.text,
          }}
        >
          <span>{firstWord}</span>
          <span>{rest.join(" ")}</span>
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 32,
            fontFamily: "Inter",
            fontWeight: 500,
            fontSize: 30,
            lineHeight: 1.36,
            color: brandColors.textMuted,
          }}
        >
          {line}
        </div>

        <div style={{ display: "flex", flexGrow: 1 }} />

        {host ? (
          <div
            style={{
              display: "flex",
              fontFamily: "JetBrains Mono",
              fontWeight: 500,
              fontSize: 22,
              letterSpacing: 2,
              color: brandColors.textMuted,
            }}
          >
            {host}
          </div>
        ) : null}
      </div>
    </div>,
    { width: WIDTH, height: HEIGHT, fonts: [...fonts] },
  );
}
