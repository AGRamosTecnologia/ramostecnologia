/**
 * Montagem da mensagem e do link de WhatsApp.
 *
 * O numero vem de `NEXT_PUBLIC_WHATSAPP_NUMBER` (`.env.local` e secret do
 * deploy). Quando a variavel esta vazia, `whatsappNumber` e `null` e
 * `buildWhatsappUrl` retorna `null` — nunca uma URL `wa.me` invalida que o
 * visitante so descobriria quebrada depois de clicar.
 *
 * Os rotulos (da mensagem e do campo "melhor horário") vivem em
 * `src/content/ui.ts`; aqui ficam so os `id`s e a montagem.
 */

import { whatsappNumber } from "@/config/env";
import { serviceLabel, type ServiceId } from "@/content/services";
import { ui } from "@/content/ui";

export type ContactPayload = {
  name: string;
  business: string;
  service: ServiceId;
  description: string;
  schedule: string;
  location: string;
};

/** Valores estaveis do campo "melhor horário", na ordem de exibicao. */
const scheduleIds = ["manha", "tarde", "noite", "comercial", "qualquer"] as const;

export type ScheduleId = (typeof scheduleIds)[number];

/** Opcoes do campo "melhor horário". */
export const scheduleOptions = scheduleIds.map((id) => ({
  id,
  label: ui.form.scheduleOptions[id],
}));

export function scheduleLabel(id: string): string {
  return scheduleOptions.find((option) => option.id === id)?.label ?? id;
}

/**
 * Mensagem organizada em linhas rotuladas — quem recebe consegue ler sem
 * decifrar um paragrafo corrido. Campos opcionais vazios sao omitidos.
 */
export function buildWhatsappMessage(payload: ContactPayload): string {
  const text = ui.whatsappMessage;
  const lines: string[] = [text.greeting, "", text.name(payload.name.trim())];

  if (payload.business.trim()) {
    lines.push(text.business(payload.business.trim()));
  }

  lines.push(text.service(serviceLabel(payload.service)));

  if (payload.location.trim()) {
    lines.push(text.location(payload.location.trim()));
  }

  if (payload.schedule) {
    lines.push(text.schedule(scheduleLabel(payload.schedule)));
  }

  lines.push("", text.descriptionTitle, payload.description.trim());

  return lines.join("\n");
}

/**
 * URL do WhatsApp, ou `null` quando o numero nao esta configurado.
 *
 * `encodeURIComponent` cobre acentos, quebras de linha e simbolos — a
 * mensagem e escrita em portugues e passa por aqui inteira.
 */
export function buildWhatsappUrl(payload: ContactPayload): string | null {
  if (!whatsappNumber) return null;

  const text = encodeURIComponent(buildWhatsappMessage(payload));
  return `https://wa.me/${whatsappNumber}?text=${text}`;
}
