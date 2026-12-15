"use client";

/**
 * Formulario inteligente para WhatsApp, em duas etapas.
 *
 * 1. Campos: validacao com foco no primeiro erro.
 * 2. "Mensagem pronta": a mensagem montada em pre-visualizacao, o estado do
 *    envio e as acoes reais — sem rolagem aninhada no rodape.
 *
 * Com numero configurado, a etapa 2 abre o WhatsApp: navegacao de topo no
 * celular (o navegador interno do Instagram costuma descartar novas abas) e
 * nova aba detectavel no desktop. "Abrir o WhatsApp" e sempre um `<a href>`.
 *
 * Sem numero: a etapa 2 explica a causa e oferece copiar a mensagem e abrir
 * o Direct do Instagram. Nunca uma URL `wa.me` invalida.
 *
 * Sem motion pesada aqui. A unica transicao e a do proprio modal.
 */

import { useEffect, useRef, useState } from "react";

import { Field } from "@/components/form/form-fields";
import { AlertTriangle, Check, Copy, Instagram, WhatsApp } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";
import { isWhatsappConfigured } from "@/config/env";
import { serviceOptions, type ServiceId } from "@/content/services";
import { instagram } from "@/content/site";
import { copyText, copyTextSync } from "@/lib/clipboard";
import {
  openExternal,
  prefersSameTab,
  reserveTab,
  type ExternalOpenMode,
} from "@/lib/open-external";
import {
  buildWhatsappMessage,
  buildWhatsappUrl,
  scheduleOptions,
  type ContactPayload,
} from "@/lib/whatsapp";

type FormState = {
  name: string;
  business: string;
  service: ServiceId | "";
  description: string;
  schedule: string;
  location: string;
  consent: boolean;
};

type Errors = Partial<Record<keyof FormState, string>>;

/** Etapa 2: mensagem montada e, com numero, como o WhatsApp foi aberto. */
type Ready = { message: string } & (
  { url: null; mode: null } | { url: string; mode: ExternalOpenMode }
);

/** Resultado da ultima copia (e da abertura do Direct, se houve). */
type CopyFeedback = {
  copied: boolean;
  /** Toque: muda a instrucao de copia manual. */
  touch: boolean;
  /**
   * Abertura do Direct: modo usado, `skipped` quando a copia falhou no
   * celular (nao navega, para a instrucao de copia manual nao se perder) ou
   * `null` quando so houve copia.
   */
  direct: ExternalOpenMode | "skipped" | null;
  /** Com numero, a mensagem ja vai preenchida no WhatsApp. */
  hasWhatsapp: boolean;
};

const EMPTY: FormState = {
  name: "",
  business: "",
  service: "",
  description: "",
  schedule: "",
  location: "",
  consent: false,
};

/** Ordem de foco ao encontrar o primeiro campo invalido. */
const FIELD_ORDER: (keyof FormState)[] = [
  "name",
  "service",
  "description",
  "schedule",
  "consent",
];

/** Mensagens dizem a causa e o proximo passo, nunca apenas "campo inválido". */
function validate(values: FormState): Errors {
  const errors: Errors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Informe o seu nome para sabermos como te chamar.";
  }

  if (!values.service) {
    errors.service =
      "Escolha o serviço mais próximo do que você precisa. Se não souber, selecione “Ainda não sei”.";
  }

  if (values.description.trim().length < 20) {
    errors.description =
      "Descreva o que você precisa em pelo menos 20 caracteres. Quanto mais claro, mais direta será a resposta.";
  }

  if (!values.schedule) {
    errors.schedule = "Escolha um horário para sabermos quando falar com você.";
  }

  if (!values.consent) {
    errors.consent = "Precisamos da sua autorização para usar estas informações no contato.";
  }

  return errors;
}

/** Estado da etapa 2 com numero. Afirma so o que o codigo sabe. */
const WHATSAPP_STATUS: Record<ExternalOpenMode, { title: string; body: string }> = {
  "same-tab": {
    title: "Abrindo o WhatsApp com a sua mensagem.",
    body: "Se ele não abrir, toque em “Abrir o WhatsApp”.",
  },
  "new-tab": {
    title: "Abrimos uma nova aba para o WhatsApp.",
    body: "Se ela não carregar, use o botão “Abrir o WhatsApp”.",
  },
  blocked: {
    title: "O navegador impediu a abertura de uma nova aba.",
    body: "Use o botão “Abrir o WhatsApp” para continuar. A mensagem já vai preenchida.",
  },
};

/** Caracteres por linha da previa num celular de 360px (16px, padding de 1rem). */
const PREVIEW_CHARS_PER_LINE = 32;

/**
 * Linhas da previa contando a quebra visual, nao so os `\n`. E o tamanho que o
 * Safari usa (sem `field-sizing`); onde `field-sizing: content` existe, ele
 * prevalece e o campo acompanha o texto exato.
 */
function previewRows(message: string): number {
  const wrapped = message
    .split("\n")
    .reduce(
      (total, line) => total + Math.max(1, Math.ceil(line.length / PREVIEW_CHARS_PER_LINE)),
      0,
    );
  return Math.min(18, wrapped + 1);
}

/** Texto da regiao viva depois de copiar (e de abrir o Direct). */
function copyFeedbackText(feedback: CopyFeedback): string {
  const manual = feedback.touch
    ? "Toque e segure no texto da mensagem, escolha Selecionar tudo e depois Copiar."
    : "Selecione o texto da mensagem e copie com Ctrl+C (Cmd+C no Mac).";

  const copy = feedback.copied
    ? "Mensagem copiada."
    : `Não foi possível copiar automaticamente. ${manual}`;

  switch (feedback.direct) {
    case null:
      if (!feedback.copied) return copy;
      return feedback.hasWhatsapp
        ? `${copy} No WhatsApp, ela já vai preenchida.`
        : `${copy} Abra o Direct do Instagram e cole na conversa.`;
    case "skipped":
      return `${copy} Depois, abra o Direct pelo link abaixo e cole na conversa.`;
    case "same-tab":
      return `${copy} Abrindo o Direct do Instagram: cole a mensagem na conversa.`;
    case "new-tab":
      return `${copy} Abrimos uma nova aba para o Direct do Instagram: cole a mensagem na conversa.`;
    case "blocked":
      return `${copy} O navegador impediu a nova aba do Direct. Use o link abaixo.`;
  }
}

type ProjectFormModalProps = {
  open: boolean;
  onClose: () => void;
  initialService?: ServiceId;
  /** Alvo de foco ao fechar, quando o gatilho original nao recebeu o foco. */
  returnFocus?: () => HTMLElement | null | undefined;
};

export function ProjectFormModal({
  open,
  onClose,
  initialService,
  returnFocus,
}: ProjectFormModalProps) {
  // Cada abertura comeca limpa: o `ContactProvider` remonta este componente
  // com uma `key` nova a cada chamada de `openForm`. Nao ha efeito de reset —
  // o estado inicial ja nasce correto, com o serviço vindo do CTA que abriu.
  const [values, setValues] = useState<FormState>(() => ({
    ...EMPTY,
    service: initialService ?? "",
  }));
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [ready, setReady] = useState<Ready | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<CopyFeedback | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const readyTitleRef = useRef<HTMLHeadingElement>(null);
  const previewRef = useRef<HTMLTextAreaElement>(null);
  const copyAreaRef = useRef<HTMLDivElement>(null);
  /** Marca a volta da etapa 2 para os campos, para devolver o foco a eles. */
  const backToFormRef = useRef(false);

  // Troca de etapa: o foco acompanha. Na etapa 2 vai para o titulo (que
  // descreve o estado); ao voltar, para o primeiro campo.
  useEffect(() => {
    if (ready) {
      readyTitleRef.current?.focus();
      return;
    }
    if (backToFormRef.current) {
      backToFormRef.current = false;
      formRef.current?.querySelector<HTMLElement>('[name="name"]')?.focus();
    }
  }, [ready]);

  // Copia automatica falhou: instrucao e mensagem entram na vista. A
  // mensagem vive num `<textarea readOnly>`, entao "Selecionar tudo" no
  // celular pega so o campo, nao a pagina. No desktop ja fica selecionada
  // para Ctrl+C; no celular o foco nao muda (o usuario seleciona pelo toque).
  useEffect(() => {
    if (!copyFeedback || copyFeedback.copied) return;
    const preview = previewRef.current;
    if (!preview) return;

    copyAreaRef.current?.scrollIntoView({ block: "nearest" });
    if (!copyFeedback.touch) preview.select();
  }, [copyFeedback]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setValues((previous) => {
      const next = { ...previous, [key]: value };
      // Depois que um campo foi tocado, revalida enquanto o usuario corrige.
      if (touched[key]) setErrors(validate(next));
      return next;
    });
  }

  function blur(key: keyof FormState) {
    setTouched((previous) => ({ ...previous, [key]: true }));
    setErrors(validate(values));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const found = validate(values);
    setErrors(found);
    setTouched(
      FIELD_ORDER.reduce((acc, key) => ({ ...acc, [key]: true }), {} as typeof touched),
    );

    if (Object.keys(found).length > 0) {
      // Foco no primeiro campo invalido, na ordem visual.
      const firstInvalid = FIELD_ORDER.find((key) => found[key]);
      if (firstInvalid) {
        formRef.current
          ?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)
          ?.focus({ preventScroll: false });
      }
      return;
    }

    const payload: ContactPayload = {
      name: values.name,
      business: values.business,
      service: values.service as ServiceId,
      description: values.description,
      schedule: values.schedule,
      location: values.location,
    };

    const message = buildWhatsappMessage(payload);
    const url = buildWhatsappUrl(payload);
    setCopyFeedback(null);

    // Sem numero configurado nao ha URL: a etapa 2 oferece os caminhos
    // alternativos. Com numero, abre ainda dentro do gesto do envio.
    setReady(
      url ? { message, url, mode: openExternal(url) } : { message, url: null, mode: null },
    );
  }

  async function handleCopy(message: string) {
    const copied = await copyText(message);
    setCopyFeedback({
      copied,
      touch: prefersSameTab(),
      direct: null,
      hasWhatsapp: isWhatsappConfigured,
    });
  }

  /**
   * Copia e leva ao Direct.
   *
   * - Celular: Clipboard API (assincrona) e depois navegacao de topo, que nao
   *   depende da ativacao do gesto — vale mesmo apos o `await`. Se a copia
   *   falhar, NAO navega: sair da pagina levaria embora a instrucao de copia
   *   manual. Mostra a instrucao e um link real para o Direct.
   * - Desktop: tudo sincrono dentro do gesto — copia por `execCommand` e so
   *   entao reserva a nova aba. Abrir a aba antes tiraria o foco do documento
   *   e a copia falharia; abri-la depois de um `await` depende da ativacao
   *   transitoria, que o Safari nao preserva. Aqui a pagina continua
   *   aberta, entao mesmo com a copia falhando o Direct abre e o aviso fica.
   */
  async function handleCopyAndDirect(message: string) {
    const touch = prefersSameTab();

    const hasWhatsapp = isWhatsappConfigured;

    if (touch) {
      const copied = await copyText(message);
      if (!copied) {
        setCopyFeedback({ copied, touch, direct: "skipped", hasWhatsapp });
        return;
      }
      setCopyFeedback({ copied, touch, direct: "same-tab", hasWhatsapp });
      openExternal(instagram.directUrl);
      return;
    }

    const copied = copyTextSync(message);
    const direct = openExternal(instagram.directUrl, reserveTab());
    setCopyFeedback({ copied, touch, direct, hasWhatsapp });
  }

  function backToForm() {
    backToFormRef.current = true;
    setCopyFeedback(null);
    setReady(null);
  }

  const whatsappLinkTarget =
    ready?.mode && ready.mode !== "same-tab"
      ? { target: "_blank", rel: "noopener noreferrer" }
      : {};

  const footer = ready ? (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap">
      {ready.url ? (
        <a href={ready.url} {...whatsappLinkTarget} className="rt-btn rt-btn-primary sm:flex-1">
          <WhatsApp size={18} />
          Abrir o WhatsApp
        </a>
      ) : (
        <button
          type="button"
          onClick={() => handleCopy(ready.message)}
          className="rt-btn rt-btn-primary sm:flex-1"
        >
          {copyFeedback?.copied ? <Check /> : <Copy />}
          {copyFeedback?.copied ? "Mensagem copiada" : "Copiar mensagem"}
        </button>
      )}

      <button
        type="button"
        onClick={() => handleCopyAndDirect(ready.message)}
        className="rt-btn rt-btn-secondary sm:flex-1"
      >
        <Instagram size={18} />
        Copiar e abrir o Direct
      </button>

      <button type="button" onClick={backToForm} className="rt-btn rt-btn-ghost">
        Voltar e editar
      </button>
    </div>
  ) : (
    <div className="flex w-full flex-col gap-3 sm:flex-row">
      <button type="submit" form="rt-contact-form" className="rt-btn rt-btn-primary flex-1">
        {isWhatsappConfigured ? <WhatsApp size={18} /> : null}
        {isWhatsappConfigured ? "Enviar pelo WhatsApp" : "Preparar mensagem"}
      </button>
      <button type="button" onClick={onClose} className="rt-btn rt-btn-secondary">
        Cancelar
      </button>
    </div>
  );

  const status = ready?.mode ? WHATSAPP_STATUS[ready.mode] : null;
  const statusIsWarning = !ready?.mode || ready.mode === "blocked";

  return (
    <Modal
      open={open}
      onClose={onClose}
      returnFocus={returnFocus}
      eyebrow="Solicitar um projeto"
      title="Conte o que a sua empresa precisa"
      footer={footer}
    >
      {ready ? (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-4">
            <h3
              ref={readyTitleRef}
              tabIndex={-1}
              aria-describedby="rt-ready-status"
              className="font-[family-name:var(--font-display)] text-[1.25rem] leading-tight text-[var(--color-ink)]"
            >
              Mensagem pronta
            </h3>

            <div
              id="rt-ready-status"
              className={[
                "flex gap-3 rounded-[10px] border p-4",
                statusIsWarning
                  ? "border-[rgba(240,180,41,0.32)] bg-[rgba(240,180,41,0.08)]"
                  : "border-[rgba(74,222,128,0.3)] bg-[rgba(74,222,128,0.08)]",
              ].join(" ")}
            >
              {statusIsWarning ? (
                <AlertTriangle className="mt-0.5 shrink-0 text-[var(--color-warning)]" />
              ) : (
                <Check className="mt-0.5 shrink-0 text-[var(--color-success)]" />
              )}
              <div className="text-[0.9375rem] leading-snug">
                <p className="font-medium text-[var(--color-ink)]">
                  {status ? status.title : "O WhatsApp ainda não está disponível por aqui."}
                </p>
                <p className="mt-1 text-[var(--color-ink-muted)]">
                  {status
                    ? status.body
                    : `Copie a mensagem e envie pelo Direct do Instagram ${instagram.handle}. O Direct abre sem texto: cole a mensagem na conversa.`}
                </p>
              </div>
            </div>
          </div>

          {/* Instrucao de copia e pre-visualizacao juntas: no fallback manual
              as duas entram na vista de uma vez. */}
          <div ref={copyAreaRef} className="flex flex-col gap-4">
            {/* Regiao viva sempre montada na etapa 2: so o texto muda, para o
                anuncio acontecer em leitores de tela que ignoram regioes novas. */}
            <p
              role="status"
              className={
                copyFeedback
                  ? "text-[0.9375rem] leading-snug text-[var(--color-ink)]"
                  : "sr-only"
              }
            >
              {copyFeedback ? copyFeedbackText(copyFeedback) : ""}
            </p>

            {/* Link do Direct junto da instrucao: quando a copia falha no
                celular, os dois entram na vista pelo mesmo `scrollIntoView`. */}
            {copyFeedback?.direct === "blocked" || copyFeedback?.direct === "skipped" ? (
              <a
                href={instagram.directUrl}
                {...(copyFeedback.direct === "blocked"
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="rt-link self-start"
              >
                Abrir o Direct do Instagram {instagram.handle}
              </a>
            ) : null}

            <div className="flex flex-col gap-2">
              <label
                htmlFor="rt-message-preview"
                className="text-[0.875rem] font-medium text-[var(--color-ink)]"
              >
                Prévia da mensagem
              </label>
              {/* Somente leitura e rotulada: a selecao do celular fica restrita
                  ao campo. `field-sizing: content` cresce com o texto (sem
                  rolagem interna); `rows` e o fallback do Safari, que nao
                  suporta `field-sizing` — por isso conta linhas QUEBRADAS
                  (estimativa para a largura de um celular de 360px). */}
              <textarea
                id="rt-message-preview"
                ref={previewRef}
                readOnly
                rows={previewRows(ready.message)}
                value={ready.message}
                className="w-full resize-none rounded-[10px] border border-[var(--rt-line)] bg-[var(--color-navy-800)] p-4 text-[1rem] leading-relaxed text-[var(--color-ink-muted)] [field-sizing:content] focus-visible:border-[var(--color-blue)] focus-visible:shadow-[var(--glow-blue)] focus-visible:outline-none"
              />
            </div>
          </div>
        </div>
      ) : (
        <form
          id="rt-contact-form"
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-5"
        >
          <p className="rt-prose text-[0.9375rem]">
            {isWhatsappConfigured
              ? "Preencha os campos abaixo. A mensagem é montada automaticamente e enviada pelo WhatsApp — você revisa antes de enviar."
              : "Preencha os campos abaixo. A mensagem é montada automaticamente para você copiar ou enviar pelo Direct do Instagram."}
          </p>

          {/* Canal indisponivel: aviso curto antes dos campos, para o visitante
              saber do caminho antes de preencher. */}
          {!isWhatsappConfigured ? (
            <div className="flex gap-3 rounded-[10px] border border-[rgba(240,180,41,0.32)] bg-[rgba(240,180,41,0.08)] p-4">
              <AlertTriangle className="mt-0.5 shrink-0 text-[var(--color-warning)]" />
              <p className="text-[0.9375rem] leading-snug text-[var(--color-ink-muted)]">
                <span className="font-medium text-[var(--color-ink)]">
                  O envio direto pelo WhatsApp ainda não está ativo.
                </span>{" "}
                Ao concluir, você poderá copiar a mensagem ou enviá-la pelo Direct do{" "}
                <a
                  href={instagram.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rt-link"
                >
                  Instagram {instagram.handle}
                </a>
                .
              </p>
            </div>
          ) : null}

          <Field id="rt-name" label="Nome" error={touched.name ? errors.name : undefined}>
            {(props) => (
              <input
                {...props}
                name="name"
                type="text"
                autoComplete="name"
                value={values.name}
                onChange={(event) => update("name", event.target.value)}
                onBlur={() => blur("name")}
              />
            )}
          </Field>

          <Field id="rt-business" label="Empresa ou negócio" optional>
            {(props) => (
              <input
                {...props}
                name="business"
                type="text"
                autoComplete="organization"
                value={values.business}
                onChange={(event) => update("business", event.target.value)}
              />
            )}
          </Field>

          <Field
            id="rt-service"
            label="Tipo de serviço"
            error={touched.service ? errors.service : undefined}
          >
            {(props) => (
              <select
                {...props}
                name="service"
                value={values.service}
                onChange={(event) => update("service", event.target.value as ServiceId)}
                onBlur={() => blur("service")}
              >
                <option value="">Selecione uma opção</option>
                {serviceOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          </Field>

          <Field
            id="rt-description"
            label="O que você precisa"
            hint="Descreva a dificuldade atual ou o que gostaria de construir."
            error={touched.description ? errors.description : undefined}
          >
            {(props) => (
              <textarea
                {...props}
                name="description"
                rows={5}
                value={values.description}
                onChange={(event) => update("description", event.target.value)}
                onBlur={() => blur("description")}
                className={`${props.className} resize-y`}
              />
            )}
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              id="rt-schedule"
              label="Melhor horário para contato"
              error={touched.schedule ? errors.schedule : undefined}
            >
              {(props) => (
                <select
                  {...props}
                  name="schedule"
                  value={values.schedule}
                  onChange={(event) => update("schedule", event.target.value)}
                  onBlur={() => blur("schedule")}
                >
                  <option value="">Selecione uma opção</option>
                  {scheduleOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}
            </Field>

            <Field id="rt-location" label="Cidade e estado" optional>
              {(props) => (
                <input
                  {...props}
                  name="location"
                  type="text"
                  autoComplete="address-level2"
                  value={values.location}
                  onChange={(event) => update("location", event.target.value)}
                />
              )}
            </Field>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="rt-consent"
              className="flex cursor-pointer items-start gap-3 text-[0.9375rem] leading-snug text-[var(--color-ink-muted)]"
            >
              <input
                id="rt-consent"
                name="consent"
                type="checkbox"
                checked={values.consent}
                onChange={(event) => update("consent", event.target.checked)}
                onBlur={() => blur("consent")}
                aria-invalid={Boolean(touched.consent && errors.consent)}
                aria-describedby={
                  touched.consent && errors.consent ? "rt-consent-error" : undefined
                }
                className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[var(--color-blue)]"
              />
              <span>
                Autorizo o uso destas informações exclusivamente para o contato comercial sobre
                este pedido.
              </span>
            </label>

            {touched.consent && errors.consent ? (
              <p
                id="rt-consent-error"
                role="alert"
                className="text-[0.875rem] leading-snug text-[var(--color-danger)]"
              >
                {errors.consent}
              </p>
            ) : null}
          </div>
        </form>
      )}
    </Modal>
  );
}
