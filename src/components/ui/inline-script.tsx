/**
 * Script inline executado durante o PARSE do HTML, antes da primeira pintura
 * e antes da hidratacao.
 *
 * Padrao do guia do Next "Preventing Flash Before Hydration"
 * (`node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md`):
 * `text/javascript` no servidor e `text/plain` no cliente, para que o React
 * nao avise sobre `<script>` renderizado no cliente (que nunca executaria) e
 * para que uma navegacao no cliente nao tente rodar o codigo de novo.
 * `suppressHydrationWarning` aceita a diferenca de `type`.
 *
 * Use so para corrigir o DOM antes da pintura. Nada de logica de produto.
 */

type InlineScriptProps = {
  /** Codigo ja serializado. Nunca interpole dado vindo de usuario. */
  html: string;
};

export function InlineScript({ html }: InlineScriptProps) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
