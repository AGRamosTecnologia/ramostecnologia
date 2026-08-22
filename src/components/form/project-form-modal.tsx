"use client";

/**
 * Formulario inteligente para WhatsApp.
 *
 * Estado desta entrega: o numero real ainda nao foi fornecido. O formulario
 * valida e monta a mensagem normalmente, mas o envio e BLOQUEADO com um estado
 * explicito de indisponibilidade — nunca uma URL `wa.me` invalida.
 *
 * Sem motion pesada aqui. A unica transicao e a do proprio modal.
 */

import { useRef, useState } from "react";

import { Field } from "@/components/form/form-fields";
import { AlertTriangle, Check, WhatsApp } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";
import { isWhatsappConfigured } from "@/config/env";
import { serviceOptions, type ServiceId } from "@/content/services";
import { buildWhatsappUrl, scheduleOptions } from "@/lib/whatsapp";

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

type ProjectFormModalProps = {
  open: boolean;
  onClose: () => void;
  initialService?: ServiceId;
};

export function ProjectFormModal({ open, onClose, initialService }: ProjectFormModalProps) {
  // Cada abertura comeca limpa: o `ContactProvider` remonta este componente
  // com uma `key` nova a cada chamada de `openForm`. Nao ha efeito de reset —
  // o estado inicial ja nasce correto, com o serviço vindo do CTA que abriu.
  const [values, setValues] = useState<FormState>(() => ({
    ...EMPTY,
    service: initialService ?? "",
  }));
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [sent, setSent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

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

    const url = buildWhatsappUrl({
      name: values.name,
      business: values.business,
      service: values.service as ServiceId,
      description: values.description,
      schedule: values.schedule,
      location: values.location,
    });

    // Sem numero configurado nao ha URL. O bloco de indisponibilidade abaixo
    // ja explica a situacao; nada e aberto e nada quebra.
    if (!url) return;

    window.open(url, "_blank", "noopener,noreferrer");
    setSent(true);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Solicitar um projeto"
      title="Conte o que a sua empresa precisa"
      footer={
        <>
          <button
            type="submit"
            form="rt-contact-form"
            className="rt-btn rt-btn-primary flex-1"
            aria-disabled={!isWhatsappConfigured}
          >
            <WhatsApp size={18} />
            {isWhatsappConfigured ? "Enviar pelo WhatsApp" : "Envio indisponível"}
          </button>
          <button type="button" onClick={onClose} className="rt-btn rt-btn-secondary">
            Cancelar
          </button>
        </>
      }
    >
      <form
        id="rt-contact-form"
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-5"
      >
        <p className="rt-prose text-[0.9375rem]">
          Preencha os campos abaixo. A mensagem é montada automaticamente e enviada pelo
          WhatsApp — você revisa antes de enviar.
        </p>

        {/* Estado de canal indisponivel. Aparece antes dos campos para que o
            visitante saiba da limitacao antes de investir tempo preenchendo. */}
        {!isWhatsappConfigured ? (
          <div
            role="status"
            className="flex gap-3 rounded-[10px] border border-[rgba(240,180,41,0.32)] bg-[rgba(240,180,41,0.08)] p-4"
          >
            <AlertTriangle className="mt-0.5 shrink-0 text-[var(--color-warning)]" />
            <div className="text-[0.9375rem] leading-snug">
              <p className="font-medium text-[var(--color-ink)]">
                O canal de WhatsApp ainda não está configurado.
              </p>
              <p className="mt-1 text-[var(--color-ink-muted)]">
                O envio está bloqueado para não gerar um link inválido. Enquanto isso, o contato
                pode ser feito pelo{" "}
                <a
                  href="https://www.instagram.com/ramostecnologia.ofc/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rt-link"
                >
                  Instagram @ramostecnologia.ofc
                </a>
                .
              </p>
            </div>
          </div>
        ) : null}

        {sent ? (
          <div
            role="status"
            className="flex gap-3 rounded-[10px] border border-[rgba(74,222,128,0.3)] bg-[rgba(74,222,128,0.08)] p-4"
          >
            <Check className="mt-0.5 shrink-0 text-[var(--color-success)]" />
            <p className="text-[0.9375rem] leading-snug text-[var(--color-ink-muted)]">
              O WhatsApp foi aberto em outra aba com a mensagem pronta. Se não abriu, verifique
              o bloqueio de pop-ups do navegador.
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
    </Modal>
  );
}
