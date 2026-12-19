# V2 — Assets pendentes

Inventário da mídia do site: o que já está em uso, o que ainda falta e o que será removido.

**Atualizado em 2026-12-15.** Tamanhos e medidas lidos em `public/` e conferidos com `ffprobe`.

**Mídia real em uso:**

- vídeo do Hero, versões desktop e mobile, com o poster do primeiro quadro por variante e o
  quadro final como imagem estática de reduced-motion (§2.2 e §2.11);
- capas em vídeo dos dois projetos do portfólio, com poster (§2.5 e §2.6);
- símbolo da marca (`public/brand/`) e os ícones `icon.png` / `apple-icon.png` (§2.10).

Os demais slots renderizam um fallback abstrato de marca em CSS, na proporção final.
Nada foi gerado por IA nem baixado de banco de imagens. As capas são gravações dos sites dos
clientes, com uso autorizado por eles (decisão D7).

**Fonte única de verdade em código:** [`src/config/assets.ts`](../src/config/assets.ts).

- `assets` — slots com `path`, `ratio`, `status` e `fallback`. Enquanto `status: "pending"`, o
  componente renderiza o fallback. Ao inserir a mídia, altere só a entrada.
- `heroScrollNarrative` — os dois vídeos do Hero, os posters do primeiro quadro
  (`posterStart.desktop` / `posterStart.mobile`) e o quadro final (`still`).
- `projectCovers` — as capas em vídeo dos projetos.

---

## 1. Regras de substituição

1. **Proporção é contrato.** A proporção declarada em `assets.ts` já reserva o espaço no layout.
   Entregue a mídia exatamente nela. Proporção diferente causa layout shift ou recorte.
2. **Não altere o layout para acomodar a mídia.** A mídia entra dentro do frame existente.
3. Formatos: `AVIF` + `WebP` para imagens (com `JPG` de fallback), `MP4 (H.264)` para vídeo.
   O código atual não usa WebM.
4. Slots pendentes esperam o arquivo em `public/media/<seção>/`. Os vídeos já em uso vivem em
   `public/videos/` e `public/videos/projects/`.
5. Alterar `status` de `"pending"` para `"ready"` é o que ativa a mídia. O fallback permanece
   como estado de carregamento e de erro.
6. **Texto alternativo é obrigatório** ao inserir a mídia — o campo `alt` já existe em `assets.ts`
   e está preenchido com uma descrição provisória a ser confirmada.
7. Imagens abaixo da dobra usam `loading="lazy"` e `decoding="async"`.
8. **Vídeo sem referência no código não fica em `public/`** (decisão D12). Ao trocar um vídeo,
   remova o anterior na mesma entrega.
9. Gravar ou capturar o site de um cliente só com autorização dele.
10. **Trocar o conteúdo de uma mídia = publicar com nome novo** (ex.: `-v2`) e atualizar
    `src/config/assets.ts`. Os arquivos de `public/` não têm hash no nome, e os
    `.htaccess` de `public/videos/` e `public/brand/` mandam o navegador guardar esses
    arquivos por 30 dias (`public, max-age=2592000, stale-while-revalidate=86400`). O deploy
    substitui os arquivos na Hostinger, mas não limpa o cache do navegador de quem já visitou.

---

## 2. Inventário

### 2.1 Hero — poster / imagem de fundo

|                            |                                                                                                                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Asset**                  | Imagem de fundo do Hero (slot `assets.hero.poster`)                                                                                                                          |
| **Caminho esperado**       | `public/media/hero/hero-poster.avif` · `.webp` · `.jpg`                                                                                                                      |
| **Proporção**              | `16:9`                                                                                                                                                                       |
| **Dimensões recomendadas** | `2560 × 1440` (desktop) · `1080 × 1620` (mobile, `2:3`)                                                                                                                      |
| **Formato**                | AVIF + WebP + JPG                                                                                                                                                            |
| **Estado (2026-12-15)**    | `pending`. **Nenhum componente consome este slot.** O poster real do Hero é o do vídeo (§2.11).                                                                              |
| **Fallback atual**         | Composição abstrata em CSS (`HeroBackdrop`): campo profundo, malha geométrica, feixe de luz, grão. É a primeira pintura e o fallback se o vídeo falhar.                      |
| **Observação**             | A "imagem espacial" mencionada no briefing é **atmosfera narrativa**, não o segmento da empresa. Não deve dominar a cena nem sugerir que a Ramos é uma empresa aeroespacial. |

### 2.2 Hero — vídeo

|                         |                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Asset**               | Vídeo da narrativa do Hero, percorrido pela rolagem                                                                                                                                                                                                                                                                                               |
| **Estado (2026-12-15)** | **Existe e está em uso.** Detalhes de arquivo e codificação em §2.11; comportamento em `docs/V2-MOTION-MAP.md` §3.2 e §8.                                                                                                                                                                                                                         |
| **Desktop (≥ 1024px)**  | `public/videos/caos-ao-sistema-scroll-desktop.mp4` — 1280 × 720, 6,95 MB                                                                                                                                                                                                                                                                          |
| **Mobile (< 1024px)**   | `public/videos/caos-ao-sistema-scroll-mobile.mp4` — 720 × 1280 (retrato), 4,67 MB                                                                                                                                                                                                                                                                 |
| **Poster**              | Primeiro quadro, por variante: `public/videos/caos-ao-sistema-inicio-desktop.webp` (1280 × 720, 52,6 KB) e `...-inicio-mobile.webp` (720 × 1280, 30,2 KB), extraídos do próprio mp4 com `ffmpeg -frames:v 1` (WebP q78). Fundo CSS da camada de mídia: só o da cena ativa baixa, e ele pinta antes da hidratação.                                 |
| **Quadro final**        | `public/videos/caos-ao-sistema-final.jpg` — 1280 × 720, 117 KB. Baixa só sob `prefers-reduced-motion: reduce`.                                                                                                                                                                                                                                    |
| **Uso**                 | Uma única variante é baixada por dispositivo (`src` atribuída em tempo de execução, com `preload="none"`). A carga completa (`preload="auto"`) começa na primeira interação ou em ocioso ~2,5 s depois do `load` (com `saveData`, só na interação). Nunca toca sozinho: o `currentTime` é escrito pela timeline do Hero, com guarda de `seeking`. |
| **Falha**               | `error`, `stalled` antes do primeiro quadro, metadados que não chegam ou primeiro quadro que não chega: a `src` sai e a composição CSS volta, sem nova tentativa.                                                                                                                                                                                 |
| **Reduced motion**      | O vídeo não é baixado. O quadro final aparece como imagem estática. Celular deitado (largura < 1024px, altura < 600px, paisagem; Fase 5): o Hero fica no `flow` e nem o vídeo nem o poster do primeiro quadro são baixados.                                                                                                                       |
| **Slot legado**         | `assets.hero.video` (`/media/hero/hero`) continua declarado como `pending`, mas está superado por `heroScrollNarrative` e nenhum componente o consome.                                                                                                                                                                                            |
| **Fase 2 (2026-12-15)** | Resolvidas: carga imediata, poster do último quadro e falta de fallback de `error`/`stalled`. Não validado em aparelho real nem no navegador do Instagram.                                                                                                                                                                                        |

### 2.3 Fotografia — Ana Luz e Paulo Luz (foto conjunta)

O código trocou os dois retratos individuais por **uma fotografia conjunta**
(`assets.founders.together`).

|                            |                                                                                                                                                                               |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Asset**                  | Fotografia de Ana Luz e Paulo Luz juntos                                                                                                                                      |
| **Caminho esperado**       | `public/media/founders/ana-luz-e-paulo-luz.avif` · `.webp` · `.jpg`                                                                                                           |
| **Proporção**              | `16:10`                                                                                                                                                                       |
| **Dimensões recomendadas** | Não verificado (o código só fixa a proporção).                                                                                                                                |
| **Formato**                | AVIF + WebP + JPG                                                                                                                                                             |
| **Uso**                    | Frame do bloco Fundadores (`MediaFrame`).                                                                                                                                     |
| **Fallback atual**         | Frame abstrato de marca (`portrait-frame`). **Não simula fotografia, não usa silhueta, não usa pessoa genérica, não usa rosto gerado.** Nenhuma requisição de imagem é feita. |
| **Substituição**           | `assets.founders.together.status = "ready"` + `alt` confirmado.                                                                                                               |
| **⚠ Paridade**             | Os dois com o mesmo enquadramento, a mesma distância, a mesma luz e o mesmo destaque. O enquadramento precisa acomodar os dois lado a lado sem cortar rostos.                 |

### 2.4 Fotografia — Paulo Luz

**Substituído pela foto conjunta (§2.3).** Não existe mais slot individual para Ana Luz nem
para Paulo Luz.

### 2.5 Capa — Elisângela Neri — Fisioterapia & Pilates

|                         |                                                                                                                                                                                                                                                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Asset**               | Capa em vídeo do card do portfólio (`projectCovers["elisangela-neri"]`)                                                                                                                                                                                                                                             |
| **Estado (2026-12-15)** | **Existe e está em uso.**                                                                                                                                                                                                                                                                                           |
| **Arquivos**            | `public/videos/projects/elisangela-capa-1280.mp4` — 1280 × 614, H.264, 30 fps, 41,6 s, sem áudio, 3,52 MB · poster `elisangela-capa-poster.jpg` — 1280 × 614, 67,7 KB                                                                                                                                               |
| **Origem**              | Gravação do site do cliente (https://elisangelaneri.com.br/). **Uso autorizado pelo cliente** (decisão D7, confirmada pelo dono em 2026-12-15).                                                                                                                                                                     |
| **Uso**                 | Fundo do card, `object-fit: cover` sobre a moldura `16:10`. Silencioso, em loop, toca só com o card em quadro e a aba visível. Sem `autoPlay` e com `preload="none"`: `poster` e `src` só são atribuídos quando a galeria chega a uma tela de distância.                                                            |
| **Reduced motion**      | O vídeo não é baixado; só o poster, atribuído do mesmo jeito (perto da viewport).                                                                                                                                                                                                                                   |
| **Fallback**            | Se o arquivo falhar, o `<video>` sai e o fundo do card permanece.                                                                                                                                                                                                                                                   |
| **Modal do projeto**    | Ainda usa o slot `assets.projects["elisangela-neri"]` (`/media/projects/elisangela-neri`, `16:10`, `pending`) com o frame abstrato. Captura estática não fornecida.                                                                                                                                                 |
| **Pendências**          | Resolvidas: carga antecipada (Fase 2), acento do `alt` (Fase 4) e controle de pausa (Fase 5: botão de 44×44 na moldura, "Pausar o vídeo de …" / "Reproduzir o vídeo de …", que some sob reduced). O `alt` vem de `ui.portfolio.mediaAlt(project)`, derivado do nome em `projects.ts`. Não testado em aparelho real. |

### 2.6 Capa — Douglas Brito — Fisioterapia

|                         |                                                                                                                                                                 |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Asset**               | Capa em vídeo do card do portfólio (`projectCovers["douglas-brito"]`)                                                                                           |
| **Estado (2026-12-15)** | **Existe e está em uso.**                                                                                                                                       |
| **Arquivos**            | `public/videos/projects/douglas-capa-1280.mp4` — 1280 × 612, H.264, 30 fps, 32,4 s, sem áudio, 2,34 MB · poster `douglas-capa-poster.jpg` — 1280 × 612, 72,1 KB |
| **Origem**              | Gravação do site do cliente (https://dbfisioterapia.com.br/). **Uso autorizado pelo cliente** (decisão D7).                                                     |
| **Uso**                 | Mesmo tratamento da §2.5.                                                                                                                                       |
| **Modal do projeto**    | Slot `assets.projects["douglas-brito"]` (`/media/projects/douglas-brito`, `16:10`, `pending`) com o frame abstrato.                                             |
| **Pendências**          | As mesmas da §2.5.                                                                                                                                              |

### 2.7 Imagem da chamada final

|                            |                                                                                                                               |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Asset**                  | Atmosfera da seção de fechamento (slot `assets.finalCta.backdrop`)                                                            |
| **Caminho esperado**       | `public/media/cta/final-atmosphere.avif` · `.webp`                                                                            |
| **Proporção**              | `21:9`                                                                                                                        |
| **Dimensões recomendadas** | `2560 × 1097`                                                                                                                 |
| **Formato**                | AVIF + WebP                                                                                                                   |
| **Estado (2026-12-15)**    | `pending`. Nenhum componente consome este slot hoje.                                                                          |
| **Fallback atual**         | Camadas CSS `.rt-final-layer-a/b` + grão: retomada mais quieta e mais clara da composição do Hero.                            |
| **Aurora (removida)**      | A aurora em WebGL (`soft-aurora.tsx`, `ogl`) saiu na Fase 2 (D3, 2026-12-15). O fundo é só CSS; `ogl` saiu do `package.json`. |
| **Observação**             | **Sem vídeo nesta seção**, por decisão explícita do briefing.                                                                 |

### 2.8 Open Graph

|                                       |                                                                                                                                                                                                                                                                                                           |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Asset**                             | Imagem de prévia de link (WhatsApp, DM do Instagram, redes)                                                                                                                                                                                                                                               |
| **Proporção**                         | `1.91:1`                                                                                                                                                                                                                                                                                                  |
| **Dimensões**                         | `1200 × 630`                                                                                                                                                                                                                                                                                              |
| **Estado (2026-12-16)**               | **Gerada no build (Fase 3).** `src/app/og.png/route.tsx` sai como `out/og.png` (PNG, ~173 KB). `layout.tsx` declara `og:image` (largura, altura, tipo, `alt`) e `twitter:card` `summary_large_image`; o cartão do X herda a imagem. O slot `assets.og` saiu de `assets.ts`.                               |
| **Decisão D13**                       | Gerada com `next/og`, só com a tipografia, as cores e o símbolo da marca (`public/brand/ramos-simbolo-256.png`, embutido no build). Sem imagem de IA, sem banco de imagens, sem foto. Textos vêm de `src/content/seo.ts`. Fontes da marca em TTF (OFL) em `src/app/_og/fonts/` (ver o `README.md` de lá). |
| **Por que não `opengraph-image.tsx`** | No export estático, a convenção gera `out/opengraph-image`, sem extensão, e o LiteSpeed da Hostinger serve extensão desconhecida como `text/plain`. Um route handler na pasta `og.png/` gera um `.png` de verdade.                                                                                        |
| **Dependência**                       | URLs absolutas exigem o domínio (`NEXT_PUBLIC_SITE_URL`). Sem ele, `og:image` não é emitido e o domínio some do rodapé da imagem.                                                                                                                                                                         |
| **Trocar a imagem**                   | O nome não muda (`/og.png`). Depois do deploy, pedir nova leitura no [depurador de compartilhamento do Facebook](https://developers.facebook.com/tools/debug/) (vale para WhatsApp e Instagram).                                                                                                          |

### 2.9 Novos projetos (futuros)

|                      |                                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Asset**            | Capas e capturas de projetos ainda não realizados                                                                                                |
| **Caminho esperado** | Capa em vídeo: `public/videos/projects/<slug>-capa-1280.mp4` + poster. Captura do modal: `public/media/projects/<slug>.avif` · `.webp` · `.jpg`. |
| **Proporção**        | Moldura `16:10` (mesma dos atuais)                                                                                                               |
| **Uso**              | Entram como novos itens em `src/content/projects.ts`, em `projectCovers` e em `assets.projects`.                                                 |
| **Fallback atual**   | O mesmo frame de marca, automaticamente.                                                                                                         |
| **Substituição**     | O portfólio e a distância da cena horizontal se recalculam sozinhos (`invalidateOnRefresh`).                                                     |
| **⚠ Regra**          | Somente projetos **reais e autorizados**. Gravação do site só com autorização do cliente. Nada de exemplo, demonstração ou preenchimento.        |

### 2.10 Favicon e ícones do site

|                         |                                                                                                                                                                                                             |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Estado (2026-12-15)** | **Existem.** Detectados pelo App Router por convenção.                                                                                                                                                      |
| **Arquivos**            | `src/app/icon.png` — 256 × 256, 75,1 KB · `src/app/apple-icon.png` — 180 × 180, 40,1 KB · `src/app/favicon.ico` — 7,4 KB                                                                                    |
| **Origem**              | `icon.png` e `apple-icon.png` entraram no commit `576fbbd`, que também substituiu o `favicon.ico` do scaffold. Conteúdo visual do `.ico` não verificado.                                                    |
| **Símbolo da marca**    | `public/brand/ramos-simbolo-256.png` (256 × 256, 75,1 KB), usado no header e no rodapé. `public/brand/ramos-simbolo-128.png` (sem referência no código) foi removido com autorização do dono em 2026-12-15. |
| **Manifesto**           | Existe desde a Fase 3: `src/app/manifest.ts` gera `out/manifest.webmanifest`, que usa `icon.png` (256) e `apple-icon.png` (180). Servido como `application/manifest+json` pelo `public/.htaccess`.          |
| **Pendente**            | `icon.svg` não existe; não é obrigatório.                                                                                                                                                                   |

---

## 2.11 Vídeo da narrativa do Hero — ARQUIVO ÚNICO

|                               |                                                                                                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Desktop / tablet paisagem** | `public/videos/caos-ao-sistema-scroll-desktop.mp4` — 1280 × 720 (6,95 MB), usado a partir de 1024px                                                                                         |
| **Celular e tablet retrato**  | `public/videos/caos-ao-sistema-scroll-mobile.mp4` — **720 × 1280, retrato** (4,67 MB), abaixo de 1024px                                                                                     |
| **Posters**                   | Primeiro quadro: `caos-ao-sistema-inicio-desktop.webp` (52,6 KB) e `caos-ao-sistema-inicio-mobile.webp` (30,2 KB). Quadro final: `caos-ao-sistema-final.jpg` (117 KB), só em reduced-motion |
| **Originais**                 | `videos/Fragmentação.mp4` · `videos/Sistema Organizado.mp4` (preservados, fora do versionamento)                                                                                            |
| **Duração**                   | **15,417 s · 370 quadros · 24 fps** — conferido com `ffprobe` em 2026-12-15                                                                                                                 |
| **Codificação**               | H.264 High · sem áudio (só faixa de vídeo) — conferido. `yuv420p`, sem B-frames, `faststart`, CRF 24 e preset `slow` vêm do registro anterior; não reverificados.                           |
| **Keyframes**                 | **62 por arquivo, um a cada 6 quadros (~0,25 s)** — conferido com `ffprobe` nas duas variantes                                                                                              |
| **Uso**                       | Percorrido pela rolagem, nunca reproduzido sozinho. Ver `docs/V2-MOTION-MAP.md` §3.2 e §8.                                                                                                  |

Fragmentação e Sistema Organizado vêm **reunidos em um único arquivo**, com a transição
entre os dois momentos já incorporada. Antes eram dois clipes separados, ambos baixados e
decodificados ao mesmo tempo, com a dissolução feita em CSS. O MOTION-MAP §8 descreve o
arquivo único desde 2026-12-15.

**Nitidez no celular.** A variante mobile anterior era paisagem e precisava de um upscale
enorme para cobrir uma viewport vertical com `object-fit: cover`. A variante atual é retrato
nativo.

**Peso.** Só uma variante é baixada por dispositivo, atribuída em tempo de execução.

### Arquivos órfãos — removidos (D12, Fase 2, 2026-12-15)

Os clipes do formato anterior e seus posters não eram referenciados por nenhum componente,
mas eram publicados. Somavam **~39,6 MB** em `public/videos/`. Antes da remoção, um grep em
`src/`, `public/` e `next.config.ts` confirmou que nenhum era referenciado (só um comentário
antigo em `assets.ts`). Os originais seguem em `videos/`, fora do git, e as versões
codificadas continuam no histórico do git.

| Arquivo                               | Tamanho  |
| ------------------------------------- | -------- |
| `fragmentacao-scrub-1080.mp4`         | 10,61 MB |
| `fragmentacao-scrub-720.mp4`          | 5,47 MB  |
| `sistema-organizado-scrub-1080.mp4`   | 15,09 MB |
| `sistema-organizado-scrub-720.mp4`    | 7,98 MB  |
| `poster-fragmentacao-first.jpg`       | 98,1 KB  |
| `poster-fragmentacao-first.webp`      | 64,0 KB  |
| `poster-sistema-organizado-last.jpg`  | 153,5 KB |
| `poster-sistema-organizado-last.webp` | 102,4 KB |

Decisão D12 (autorizada): remover todos na Fase 2. **Feito em 2026-12-15** — os oito arquivos
acima saíram de `public/videos/`.

## 3. Pendências que não são mídia

Registradas aqui por bloquearem funcionalidade real. Documentadas em
[`.env.example`](../.env.example).

| Pendência               | Variável                      | Estado (2026-12-15)        | Comportamento                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------------- | ----------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Número de WhatsApp**  | `NEXT_PUBLIC_WHATSAPP_NUMBER` | **Fornecido**              | O número vive só em `.env.local` (não versionado) e no secret `NEXT_PUBLIC_WHATSAPP_NUMBER` do GitHub Actions; sem o secret, o deploy para e não publica. Nunca copie o número para código, docs ou commits. Sem a variável, o formulário valida, monta a mensagem e oferece copiá-la ou abrir o Direct do Instagram; o botão flutuante não aparece; nenhuma URL `wa.me` inválida é gerada. |
| **Domínio / canonical** | `NEXT_PUBLIC_SITE_URL`        | **Fornecido**              | `https://ramostecnologia.net`, definido no workflow de deploy. `metadataBase` e canonical absolutos. Imagem OG, sitemap, robots e JSON-LD usam o domínio (Fase 3, §2.8).                                                                                                                                                                                                                    |
| **E-mail profissional** | `NEXT_PUBLIC_CONTACT_EMAIL`   | **Pendente** (será criado) | O rodapé **não exibe** canal de e-mail. Nenhum endereço fictício.                                                                                                                                                                                                                                                                                                                           |
| **Depoimentos reais**   | —                             | Sem conteúdo               | Nenhuma seção de depoimento é renderizada (`testimonialsEnabled = false`). Só será construída com textos reais e aprovados.                                                                                                                                                                                                                                                                 |

O `.env.example` só documenta as variáveis; ele nunca recebe valores reais.

---

## 4. Checklist ao inserir cada mídia

- [ ] Proporção confere exatamente com a declarada em `assets.ts`.
- [ ] Formatos entregues (AVIF/WebP/JPG para imagem, MP4 H.264 para vídeo).
- [ ] Arquivo no caminho esperado, com o nome exato.
- [ ] `status` alterado para `"ready"` em `src/config/assets.ts` (ou entrada em `projectCovers`).
- [ ] `alt` real, descritivo, com acentos, e confirmado (não o provisório).
- [ ] Variante mobile fornecida quando a tabela exigir.
- [ ] Gravação ou captura de site de cliente: autorização confirmada.
- [ ] Mídia substituída removida de `public/` na mesma entrega (D12).
- [ ] Verificado: **nenhum layout shift** antes/depois (compare o CLS).
- [ ] Verificado: o fallback ainda aparece corretamente em erro de carregamento.
- [ ] Verificado sob `prefers-reduced-motion` — mídia não introduz movimento novo.
- [ ] Vídeo abaixo da dobra não baixa antes de ser necessário (tráfego principal é celular).
- [ ] Contraste do texto sobre a mídia ainda ≥ 4.5:1.
- [ ] `npm run build` executado após a inserção.
- [ ] Este inventário atualizado.
