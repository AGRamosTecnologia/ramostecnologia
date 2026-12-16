import type { NextConfig } from "next";

/**
 * Hospedagem: Hostinger, como site estatico em `public_html` (2026-12-15).
 *
 * - `output: "export"`: o `next build` gera a pasta `out/` com HTML, CSS, JS e
 *   os arquivos de `public/`. O site nao tem route handlers, proxy, cookies,
 *   headers nem revalidate, entao nada depende de servidor Node.
 * - `images.unoptimized`: o otimizador padrao do `next/image` precisa de
 *   servidor. As imagens do header e do rodape sao o simbolo da marca, ja
 *   servido no tamanho certo.
 * - Cabecalhos de cache e redirecionamentos vivem em `public/.htaccess`
 *   (o `headers()` do Next nao funciona em export estatico).
 *
 * Deploy: `.github/workflows/deploy-hostinger.yml`. Ver docs/V2-DIAGNOSTICO-FINAL.md §10.
 */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
