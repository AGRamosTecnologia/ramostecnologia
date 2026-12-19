"use client";

import { useState } from "react";

/**
 * Ultimo valor nao nulo recebido.
 *
 * Os modais de detalhe continuam na tela durante a transicao de saida, depois
 * que o id ja voltou a `null`. Sem isto, o titulo (o nome acessivel do
 * dialogo) e o corpo ficavam vazios enquanto o dialogo ainda estava na arvore
 * de acessibilidade. O valor e atualizado durante o render (padrao de estado
 * derivado do React), sem efeito e sem render extra visivel.
 */
export function useLastPresent<T>(value: T | null | undefined): T | null {
  const [last, setLast] = useState<T | null>(value ?? null);
  if (value != null && value !== last) setLast(value);
  return value ?? last;
}
