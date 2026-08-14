/**
 * Configuracao centralizada de ambiente.
 *
 * Regra do projeto: nenhum dado real e inventado. Quando uma variavel nao esta
 * configurada, a feature correspondente degrada com seguranca em vez de gerar
 * uma URL, um endereco ou um dominio invalido.
 *
 * Variaveis documentadas em `.env.example`. Valores reais vivem em `.env.local`,
 * que nunca e versionado.
 */

/** Mantem apenas digitos. Numeros de telefone chegam em formatos variados. */
function digitsOnly(value: string | undefined): string {
  return (value ?? "").replace(/\D/g, "");
}

const rawWhatsapp = digitsOnly(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);

/**
 * Numero de WhatsApp em formato internacional (somente digitos), ou `null`.
 *
 * A faixa 12-15 digitos cobre o formato E.164 com DDI. Um valor fora dela e
 * tratado como nao configurado: e preferivel bloquear o envio a produzir um
 * link `wa.me` quebrado que o visitante descobriria apenas ao clicar.
 */
export const whatsappNumber: string | null =
  rawWhatsapp.length >= 12 && rawWhatsapp.length <= 15 ? rawWhatsapp : null;

export const isWhatsappConfigured = whatsappNumber !== null;

const rawSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim().replace(/\/+$/, "");

/**
 * Origem publica do site, ou `null` enquanto o dominio real nao for definido.
 * Sem ela, o metadata nao emite canonical nem URLs absolutas.
 */
export const siteUrl: string | null = /^https?:\/\/.+\..+/.test(rawSiteUrl) ? rawSiteUrl : null;

const rawEmail = (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim();

/** E-mail profissional, ou `null` enquanto o endereco nao existir. */
export const contactEmail: string | null = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)
  ? rawEmail
  : null;
