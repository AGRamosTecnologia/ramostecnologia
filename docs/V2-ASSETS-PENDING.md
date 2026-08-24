# V2 — Assets pendentes

Inventário de toda mídia que **ainda não existe** e que será inserida nos ajustes finos.

**Estado desta entrega:** nenhuma mídia real. Todos os slots renderizam um fallback abstrato de
marca construído em CSS, na proporção final. Nada foi gerado por IA, baixado de banco de imagens
ou capturado automaticamente.

**Fonte única de verdade em código:** [`src/config/assets.ts`](../src/config/assets.ts).
Cada slot declara `path`, `ratio`, `status` e `fallback`. Enquanto `status: "pending"`, o
componente renderiza o fallback. Ao inserir a mídia, altere apenas essa entrada — nenhum
componente precisa mudar.

---

## 1. Regras de substituição

1. **Proporção é contrato.** A proporção declarada em `assets.ts` já reserva o espaço no layout.
   Entregue a mídia exatamente nela. Proporção diferente causa layout shift ou recorte.
2. **Não altere o layout para acomodar a mídia.** A mídia entra dentro do frame existente.
3. Formatos: `AVIF` + `WebP` para imagens (com `JPG` de fallback), `MP4 (H.264)` + `WebM (VP9)` para vídeo.
4. Todo arquivo vai para `public/media/<seção>/`.
5. Alterar `status` de `"pending"` para `"ready"` é o que ativa a mídia. O fallback permanece
   como estado de carregamento e de erro.
6. **Texto alternativo é obrigatório** ao inserir a mídia — o campo `alt` já existe em `assets.ts`
   e está preenchido com uma descrição provisória a ser confirmada.
7. Imagens abaixo da dobra usam `loading="lazy"` e `decoding="async"`. O poster do Hero, quando existir, é `priority`.

---

## 2. Inventário

### 2.1 Hero — poster / imagem de fundo

|                            |                                                                                                                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Asset**                  | Poster do Hero (também primeiro frame do vídeo futuro)                                                                                                                       |
| **Caminho esperado**       | `public/media/hero/hero-poster.avif` · `.webp` · `.jpg`                                                                                                                      |
| **Proporção**              | `16:9`                                                                                                                                                                       |
| **Dimensões recomendadas** | `2560 × 1440` (desktop) · `1080 × 1620` (mobile, `2:3`)                                                                                                                      |
| **Formato**                | AVIF + WebP + JPG                                                                                                                                                            |
| **Uso**                    | Camada de fundo do Hero, **atrás** da composição abstrata, que passa a atuar como sobreposição de marca.                                                                     |
| **Comportamento mobile**   | Variante `2:3` dedicada. `<source media>` — apenas uma variante é decodificada.                                                                                              |
| **Fallback atual**         | Composição abstrata em CSS: campo profundo, malha geométrica, feixe de luz, grão. É a cena real, não um vazio.                                                               |
| **Substituição**           | `assets.hero.poster.status = "ready"`. A timeline de textos e atmosfera **não muda**.                                                                                        |
| **Observação**             | A "imagem espacial" mencionada no briefing é **atmosfera narrativa**, não o segmento da empresa. Não deve dominar a cena nem sugerir que a Ramos é uma empresa aeroespacial. |

### 2.2 Hero — vídeo

|                            |                                                                                                                                                                                                                                                                                               |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Asset**                  | Vídeo de fundo do Hero                                                                                                                                                                                                                                                                        |
| **Caminho esperado**       | `public/media/hero/hero.mp4` · `public/media/hero/hero.webm`                                                                                                                                                                                                                                  |
| **Proporção**              | `16:9`                                                                                                                                                                                                                                                                                        |
| **Dimensões recomendadas** | `1920 × 1080`, ≤ 12s, sem áudio                                                                                                                                                                                                                                                               |
| **Formato**                | MP4 (H.264) + WebM (VP9). Alvo de peso: ≤ 4 MB.                                                                                                                                                                                                                                               |
| **Uso**                    | Substitui o poster como camada de fundo.                                                                                                                                                                                                                                                      |
| **Comportamento mobile**   | **Não carregar vídeo no mobile.** Manter poster + composição abstrata.                                                                                                                                                                                                                        |
| **Fallback atual**         | Nenhum vídeo existe. Nenhum elemento `<video>` é renderizado, nada é baixado.                                                                                                                                                                                                                 |
| **Substituição**           | Trocar a camada de fundo no componente `hero-backdrop` isolado.                                                                                                                                                                                                                               |
| **⚠ Aviso técnico**        | Se algum dia o vídeo for **scrubado** pelo scroll, isso é um trabalho separado que exige mídia preparada para seeking frequente (GOP curto) ou uma sequência de frames. **Nenhum scrub ou seeking de vídeo foi implementado ou validado nesta entrega**, e nada no código afirma o contrário. |

### 2.3 Fotografia — Ana Luz

|                            |                                                                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Asset**                  | Retrato de Ana Luz                                                                                                                                |
| **Caminho esperado**       | `public/media/founders/ana-luz.avif` · `.webp` · `.jpg`                                                                                           |
| **Proporção**              | `4:5`                                                                                                                                             |
| **Dimensões recomendadas** | `1200 × 1500`                                                                                                                                     |
| **Formato**                | AVIF + WebP + JPG                                                                                                                                 |
| **Uso**                    | Frame do bloco Fundadores.                                                                                                                        |
| **Comportamento mobile**   | Mesma proporção `4:5`, largura total da coluna.                                                                                                   |
| **Fallback atual**         | Frame abstrato de marca `4:5` — luz, malha e textura. **Não simula fotografia, não usa silhueta, não usa pessoa genérica, não usa rosto gerado.** |
| **Substituição**           | `assets.founders.ana.status = "ready"` + `alt` confirmado.                                                                                        |

### 2.4 Fotografia — Paulo Luz

|                            |                                                                                                                                                                                                                      |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Asset**                  | Retrato de Paulo Luz                                                                                                                                                                                                 |
| **Caminho esperado**       | `public/media/founders/paulo-luz.avif` · `.webp` · `.jpg`                                                                                                                                                            |
| **Proporção**              | `4:5`                                                                                                                                                                                                                |
| **Dimensões recomendadas** | `1200 × 1500`                                                                                                                                                                                                        |
| **Formato**                | AVIF + WebP + JPG                                                                                                                                                                                                    |
| **Uso**                    | Frame do bloco Fundadores.                                                                                                                                                                                           |
| **Comportamento mobile**   | Idêntico ao de Ana Luz.                                                                                                                                                                                              |
| **Fallback atual**         | Frame abstrato de marca `4:5`, **idêntico em tratamento** ao de Ana Luz.                                                                                                                                             |
| **Substituição**           | `assets.founders.paulo.status = "ready"` + `alt` confirmado.                                                                                                                                                         |
| **⚠ Paridade**             | As duas fotografias devem ter **o mesmo enquadramento, a mesma distância, a mesma direção de luz e o mesmo tratamento**. Entregue as duas juntas. Publicar apenas uma quebra a paridade exigida entre os fundadores. |

### 2.5 Captura — Elisângela Neri — Fisioterapia & Pilates

|                            |                                                                                                     |
| -------------------------- | --------------------------------------------------------------------------------------------------- |
| **Asset**                  | Captura da landing page do projeto                                                                  |
| **Caminho esperado**       | `public/media/projects/elisangela-neri.avif` · `.webp` · `.jpg`                                     |
| **Proporção**              | `16:10`                                                                                             |
| **Dimensões recomendadas** | `2000 × 1250`                                                                                       |
| **Formato**                | AVIF + WebP + JPG                                                                                   |
| **Uso**                    | Interior do frame de projeto, no portfólio e no modal.                                              |
| **Comportamento mobile**   | Mesma proporção, largura total.                                                                     |
| **Fallback atual**         | Frame visual de marca — moldura, luz e malha. **Não finge ser a interface do projeto.**             |
| **Substituição**           | `assets.projects["elisangela-neri"].status = "ready"`.                                              |
| **⚠ Autorização**          | A captura **não foi feita automaticamente** nesta etapa. Deve ser fornecida com ciência do cliente. |

### 2.6 Captura — Douglas Brito — Fisioterapia

|                            |                                                               |
| -------------------------- | ------------------------------------------------------------- |
| **Asset**                  | Captura da landing page do projeto                            |
| **Caminho esperado**       | `public/media/projects/douglas-brito.avif` · `.webp` · `.jpg` |
| **Proporção**              | `16:10`                                                       |
| **Dimensões recomendadas** | `2000 × 1250`                                                 |
| **Formato**                | AVIF + WebP + JPG                                             |
| **Uso**                    | Interior do frame de projeto, no portfólio e no modal.        |
| **Comportamento mobile**   | Mesma proporção, largura total.                               |
| **Fallback atual**         | Frame visual de marca, idêntico em tratamento ao anterior.    |
| **Substituição**           | `assets.projects["douglas-brito"].status = "ready"`.          |
| **⚠ Autorização**          | Mesma condição do item anterior.                              |

### 2.7 Imagem da chamada final

|                            |                                                                                                 |
| -------------------------- | ----------------------------------------------------------------------------------------------- |
| **Asset**                  | Atmosfera da seção de fechamento                                                                |
| **Caminho esperado**       | `public/media/cta/final-atmosphere.avif` · `.webp`                                              |
| **Proporção**              | `21:9`                                                                                          |
| **Dimensões recomendadas** | `2560 × 1097`                                                                                   |
| **Formato**                | AVIF + WebP                                                                                     |
| **Uso**                    | Camada de fundo da chamada final.                                                               |
| **Comportamento mobile**   | Recorte central `4:5`, ou manter apenas o fallback.                                             |
| **Fallback atual**         | Retomada mais quieta e mais clara da composição do Hero — mesmo lugar, depois da transformação. |
| **Substituição**           | `assets.finalCta.backdrop.status = "ready"`.                                                    |
| **Observação**             | **Sem vídeo nesta seção**, por decisão explícita do briefing.                                   |

### 2.8 Open Graph

|                            |                                                                                                                                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Asset**                  | Imagem de compartilhamento                                                                                                                                                |
| **Caminho esperado**       | `public/media/og/og-default.png`                                                                                                                                          |
| **Proporção**              | `1.91:1`                                                                                                                                                                  |
| **Dimensões recomendadas** | `1200 × 630`                                                                                                                                                              |
| **Formato**                | PNG (ou JPG), ≤ 1 MB                                                                                                                                                      |
| **Uso**                    | `openGraph.images` e `twitter.images` no metadata.                                                                                                                        |
| **Comportamento mobile**   | Não aplicável.                                                                                                                                                            |
| **Fallback atual**         | **Nenhuma imagem OG é declarada.** Metadata textual (title, description) está completa e válida; a ausência da imagem não quebra o compartilhamento. Não há OG inventada. |
| **Substituição**           | `assets.og.default.status = "ready"`.                                                                                                                                     |
| **⚠ Dependência**          | A OG definitiva depende do **domínio real** (`NEXT_PUBLIC_SITE_URL`), porque a URL absoluta é exigida pelos validadores.                                                  |

### 2.9 Novos projetos (futuros)

|                          |                                                                                                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Asset**                | Capturas de projetos ainda não realizados                                                                                                                    |
| **Caminho esperado**     | `public/media/projects/<slug>.avif` · `.webp` · `.jpg`                                                                                                       |
| **Proporção**            | `16:10` (mesma dos atuais)                                                                                                                                   |
| **Uso**                  | Entram como novos itens em `src/content/projects.ts`.                                                                                                        |
| **Comportamento mobile** | Herdado da seção.                                                                                                                                            |
| **Fallback atual**       | O mesmo frame de marca, automaticamente.                                                                                                                     |
| **Substituição**         | Adicionar o objeto do projeto + a entrada em `assets.projects`. O portfólio e a distância da cena horizontal se recalculam sozinhos (`invalidateOnRefresh`). |
| **⚠ Regra**              | Somente projetos **reais e autorizados**. Nada de exemplo, demonstração ou preenchimento.                                                                    |

### 2.10 Favicon e ícones do site

|                      |                                                                                                                            |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Asset**            | Favicon e ícone de aplicativo definitivos                                                                                  |
| **Caminho esperado** | `src/app/icon.svg` · `src/app/apple-icon.png`                                                                              |
| **Dimensões**        | SVG escalável · `180 × 180`                                                                                                |
| **Fallback atual**   | O `favicon.ico` padrão do scaffold do Next.js ainda está presente. **Deve ser substituído** — hoje não representa a marca. |
| **Substituição**     | Adicionar os arquivos; o App Router os detecta por convenção.                                                              |

---

## 2.11 Vídeo da narrativa do Hero — ARQUIVO ÚNICO

|                               |                                                                                                  |
| ----------------------------- | ------------------------------------------------------------------------------------------------ |
| **Desktop / tablet paisagem** | `caos-ao-sistema-scroll-desktop.mp4` — 1280 × 720 (6,7 MB)                                       |
| **Celular retrato**           | `caos-ao-sistema-scroll-mobile.mp4` — **720 × 1280, retrato** (4,5 MB)                           |
| **Poster**                    | `caos-ao-sistema-final.jpg` (115 KB) — último quadro                                             |
| **Originais**                 | `videos/Fragmentação.mp4` · `videos/Sistema Organizado.mp4` (preservados, fora do versionamento) |
| **Duração**                   | **15,417 s · 370 quadros · 24 fps**                                                              |
| **Codificação**               | H.264 High · `yuv420p` · sem áudio · sem B-frames · `faststart` · CRF 24 · preset `slow`         |
| **Keyframes**                 | **62 por arquivo, um a cada 0,249 s (6 quadros)** — verificado com `ffprobe`                     |
| **Uso**                       | Percorrido pela rolagem, nunca reproduzido sozinho. Ver `docs/V2-MOTION-MAP.md` §8.              |

Fragmentação e Sistema Organizado vêm **reunidos em um único arquivo**, com a transição
entre os dois momentos já incorporada (crossfade de 0,584 s em 7,416 s). Antes eram dois
clipes separados, ambos baixados e decodificados ao mesmo tempo, com a dissolução feita
em CSS.

**Nitidez no celular.** A variante mobile anterior era **paisagem 1280 × 720** e precisava
de um upscale enorme para cobrir uma viewport vertical com `object-fit: cover` — era essa
a causa da perda de nitidez. A variante atual é retrato nativo.

**Peso.** Desktop caiu de 25,7 MB para 6,7 MB; mobile, de 13,5 MB para 4,5 MB. Só uma
variante é baixada por dispositivo, atribuída em tempo de execução.

### Arquivos órfãos (podem ser removidos)

Os quatro clipes do formato anterior e seus posters não são mais referenciados por
nenhum componente. Somam **38 MB** em `public/videos/` e foram mantidos apenas para
não descartar mídia sem autorização:

`fragmentacao-scrub-1080.mp4` · `fragmentacao-scrub-720.mp4` ·
`sistema-organizado-scrub-1080.mp4` · `sistema-organizado-scrub-720.mp4` ·
`poster-fragmentacao-first.{webp,jpg}` · `poster-sistema-organizado-last.{webp,jpg}`

## 3. Pendências que não são mídia

Registradas aqui por bloquearem funcionalidade real. Documentadas em
[`.env.example`](../.env.example).

| Pendência               | Variável                      | Impacto atual                 | Comportamento seguro implementado                                                                                                                                                                                                                      |
| ----------------------- | ----------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Número de WhatsApp**  | `NEXT_PUBLIC_WHATSAPP_NUMBER` | Alto — é o canal de conversão | O formulário renderiza, valida e monta a mensagem normalmente. O **envio é bloqueado** com aviso explícito de canal indisponível e instrução de próximo passo. Nenhuma URL `wa.me` inválida é gerada. O botão flutuante de WhatsApp não é renderizado. |
| **Domínio / canonical** | `NEXT_PUBLIC_SITE_URL`        | Médio — SEO e OG              | Sem `metadataBase` absoluto e sem canonical. Metadata textual permanece completa. Nenhum domínio inventado.                                                                                                                                            |
| **E-mail profissional** | `NEXT_PUBLIC_CONTACT_EMAIL`   | Baixo — canal secundário      | O rodapé simplesmente **não exibe** canal de e-mail. Nenhum endereço fictício.                                                                                                                                                                         |
| **Depoimentos reais**   | —                             | Médio — prova social          | Nenhuma seção de depoimento é renderizada. A estrutura não foi criada com texto fictício. Só será construída quando existirem textos reais e aprovados.                                                                                                |

---

## 4. Checklist ao inserir cada mídia

- [ ] Proporção confere exatamente com a declarada em `assets.ts`.
- [ ] Todos os formatos entregues (AVIF/WebP/JPG ou MP4/WebM).
- [ ] Arquivo em `public/media/<seção>/` com o nome exato esperado.
- [ ] `status` alterado para `"ready"` em `src/config/assets.ts`.
- [ ] `alt` real, descritivo e confirmado (não o provisório).
- [ ] Variante mobile fornecida quando a tabela exigir.
- [ ] Verificado: **nenhum layout shift** antes/depois (compare o CLS).
- [ ] Verificado: o fallback ainda aparece corretamente em erro de carregamento.
- [ ] Verificado sob `prefers-reduced-motion` — mídia não introduz movimento novo.
- [ ] Contraste do texto sobre a mídia ainda ≥ 4.5:1.
- [ ] `npm run build` executado após a inserção.
