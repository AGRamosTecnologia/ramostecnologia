/**
 * Montagem da mensagem e do link de WhatsApp.
 *
 * O numero real ainda nao foi fornecido. Enquanto `whatsappNumber` for `null`,
 * `buildWhatsappUrl` retorna `null` — nunca uma URL `wa.me` invalida que o
 * visitante so descobriria quebrada depois de clicar.
 */

import { whatsappNumber } from "@/config/env";
import { serviceLabel, type ServiceId } from "@/content/services";

export type ContactPayload = {
  name: string;
  business: string;
  service: ServiceId;
  description: string;
  schedule: string;
  location: string;
};

/** Rotulos do campo "melhor horário". */
export const scheduleOptions = [
  { id: "manha", label: "Manhã" },
  { id: "tarde", label: "Tarde" },
  { id: "noite", label: "Noite" },
  { id: "comercial", label: "Horário comercial" },
  { id: "qualquer", label: "Qualquer horário" },
] as const;

export type ScheduleId = (typeof scheduleOptions)[number]["id"];

export function scheduleLabel(id: string): string {
  return scheduleOptions.find((option) => option.id === id)?.label ?? id;
}

/**
 * Mensagem organizada em linhas rotuladas — quem recebe consegue ler sem
 * decifrar um paragrafo corrido. Campos opcionais vazios sao omitidos.
 */
export function buildWhatsappMessage(payload: ContactPayload): string {
  const lines: string[] = [
    "Olá! Vim pelo site da Ramos Tecnologia.",
    "",
    `Nome: ${payload.name.trim()}`,
  ];

  if (payload.business.trim()) {
    lines.push(`Empresa/negócio: ${payload.business.trim()}`);
  }

  lines.push(`Serviço de interesse: ${serviceLabel(payload.service)}`);

  if (payload.location.trim()) {
    lines.push(`Cidade/estado: ${payload.location.trim()}`);
  }

  if (payload.schedule) {
    lines.push(`Melhor horário para contato: ${scheduleLabel(payload.schedule)}`);
  }

  lines.push("", "Sobre o projeto:", payload.description.trim());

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
