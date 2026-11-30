"use client";

import Script from "next/script";
import { useActionState } from "react";
import type { FormState } from "@/actions/leads";
import { site, whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

export type FormLabels = {
  sending: string;
  required: string;
  error: string;
  thanksTitle: string;
  thanksBody: string;
  whatsappUs: string;
  hours: string;
  emergency: string;
  noAccount: string;
};

type Action = (state: FormState, fd: FormData) => Promise<FormState>;

/**
 * Shared shell for every public form: honeypot + Turnstile captcha,
 * pending state, field-error highlighting and the thank-you screen.
 */
export function FormShell({
  action,
  labels,
  submitLabel,
  tone = "amber",
  showEmergency,
  className,
  children,
}: {
  action: Action;
  labels: FormLabels;
  submitLabel: string;
  tone?: "amber" | "tow" | "ev" | "dark";
  showEmergency?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, { ok: false });
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  if (state.ok) {
    return (
      <div role="status" className="card space-y-4 p-6 text-center">
        <p className="text-4xl" aria-hidden>✓</p>
        <h2>{labels.thanksTitle}</h2>
        <p className="text-lg">{labels.thanksBody}</p>
        <a href={whatsappLink()} target="_blank" rel="noopener" className="btn bg-[#25D366] text-white">
          {labels.whatsappUs}
        </a>
        <p className="text-sm text-muted-foreground">
          {labels.hours}: {site.hours}
        </p>
        {showEmergency && (
          <p className="text-sm font-bold">
            {labels.emergency}: <a href={`tel:${site.towEmergency}`}>{site.towEmergency}</a>
          </p>
        )}
      </div>
    );
  }

  return (
    <form action={formAction} className={cn("space-y-4", className)} data-error-fields={state.fields?.join(" ")}>
      {/* Honeypot: hidden from people, bots fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {children}

      {siteKey && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
          <div className="cf-turnstile" data-sitekey={siteKey} />
        </>
      )}

      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">
          {state.error === "validation" ? labels.required : labels.error}
          {state.fields?.length ? ` (${state.fields.join(", ")})` : null}
        </p>
      )}

      <button type="submit" disabled={pending} className={cn("w-full", `btn-${tone}`)}>
        {pending ? labels.sending : submitLabel}
      </button>
      <p className="text-center text-xs text-muted-foreground">{labels.noAccount}</p>
    </form>
  );
}

export function Field({
  label,
  name,
  type = "text",
  required,
  placeholder,
  autoComplete,
  inputMode,
  defaultValue,
  textarea,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  defaultValue?: string;
  textarea?: boolean;
}) {
  const id = `f-${name}`;
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <span className="text-red-700"> *</span>}
      </label>
      {textarea ? (
        <textarea id={id} name={name} required={required} placeholder={placeholder} rows={4} className="field" defaultValue={defaultValue} />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          required={required}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          defaultValue={defaultValue}
          className="field"
        />
      )}
    </div>
  );
}

export function SelectField({
  label,
  name,
  options,
  required,
}: {
  label: string;
  name: string;
  options: Array<[value: string, label: string]>;
  required?: boolean;
}) {
  const id = `f-${name}`;
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <span className="text-red-700"> *</span>}
      </label>
      <select id={id} name={name} required={required} className="field">
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Name + phone: the first two fields of nearly every form. */
export function PersonFields({ nameLabel, phoneLabel }: { nameLabel: string; phoneLabel: string }) {
  return (
    <>
      <Field label={nameLabel} name="name" required autoComplete="name" />
      <Field label={phoneLabel} name="phone" type="tel" required autoComplete="tel" inputMode="tel" placeholder="+250 7xx xxx xxx" />
    </>
  );
}
