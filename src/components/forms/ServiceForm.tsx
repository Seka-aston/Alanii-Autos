"use client";

import { submitService } from "@/actions/leads";
import type { Dictionary } from "@/lib/i18n";
import { Field, FormShell, PersonFields, SelectField } from "./FormShell";

export function ServiceForm({
  dict,
  services,
  defaultService,
}: {
  dict: Pick<Dictionary, "forms" | "service">;
  services: string[];
  defaultService?: string;
}) {
  const { forms: f, service: s } = dict;
  // Pre-select the service the visitor clicked on (listed first).
  const ordered = defaultService && services.includes(defaultService)
    ? [defaultService, ...services.filter((x) => x !== defaultService)]
    : services;
  const opts = ordered.map((x) => [x, x] as [string, string]);
  return (
    <FormShell action={submitService} labels={f} submitLabel={s.submit} tone="tow">
      <PersonFields nameLabel={f.name} phoneLabel={f.phone} />
      <SelectField label={s.service} name="service" required options={opts} />
      <Field label={s.where} name="where" required autoComplete="street-address" />
      <Field label={s.when} name="when" type="datetime-local" required />
      <Field label={s.carModel} name="carModel" />
    </FormShell>
  );
}
