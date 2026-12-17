# Fontes da imagem de Open Graph

Usadas só no build, por `src/app/og.png/route.tsx` (`next/og`). A pasta `_og`
é privada no App Router: não vira rota e nada daqui vai para `out/`.

O `next/og` (Satori) só lê TTF, OTF e WOFF. O `next/font` guarda só woff2,
então as fontes da marca ficam aqui em TTF.

| Arquivo                    | Família        | Peso | Papel no MASTER §2 |
| -------------------------- | -------------- | ---- | ------------------ |
| `SpaceGrotesk-Bold.ttf`    | Space Grotesk  | 700  | Display            |
| `Inter-Medium.ttf`         | Inter          | 500  | Corpo              |
| `JetBrainsMono-Medium.ttf` | JetBrains Mono | 500  | Rótulo             |

- **Origem:** Google Fonts (`fonts.googleapis.com/css2`, a mesma fonte que o
  `next/font/google` usa), baixadas em 2026-12-16 com autorização do dono.
- **Subconjunto:** Latin-1 imprimível (U+0020–U+007E, U+00A0–U+00FF) mais
  `– — ‘ ’ “ ” • …`, pelo parâmetro `text=` da API. Cobre o português. Um
  caractere fora disso sai na fonte padrão do `next/og`.
- **Licença:** SIL Open Font License 1.1, uma por família
  (`OFL-spacegrotesk.txt`, `OFL-inter.txt`, `OFL-jetbrainsmono.txt`). Nenhuma
  declara nome de fonte reservado.
