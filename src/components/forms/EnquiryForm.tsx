"use client";

import { submitContact, submitEnquiry } from "@/actions/leads";
import type { Dictionary } from "@/lib/i18n";
import { Field, FormShell, PersonFields } from "./FormShell";

/** Car enquiry, or "Export enquiry" for buyers abroad (trucks → China). */
export function EnquiryForm({
  dict,
  vehicleSlug,
  kind,
}: {
  dict: Pick<Dictionary, "forms" | "enquiry">;
  vehicleSlug: string;
  kind: "enquiry" | "export";
}) {
  const { forms: f, enquiry: e } = dict;
  return (
    <FormShell action={submitEnquiry} labels={f} submitLabel={e.submit} tone={kind === "export" ? "dark" : "amber"}>
      <input type="hidden" name="vehicleSlug" value={vehicleSlug} />
      <input type="hidden" name="kind" value={kind} />
      <PersonFields nameLabel={f.name} phoneLabel={f.phone} />
      <Field label={f.email} name="email" type="email" autoComplete="email" />
      {kind === "export" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={e.country} name="country" required defaultValue="China" />
          <Field label={e.quantity} name="quantity" type="number" inputMode="numeric" defaultValue="1" />
        </div>
      )}
      <Field label={f.message} name="message" textarea />
    </FormShell>
  );
}

export function ContactForm({ dict }: { dict: Pick<Dictionary, "forms" | "contact"> }) {
  const { forms: f } = dict;
  return (
    <FormShell action={submitContact} labels={f} submitLabel={dict.contact.submit}>
      <PersonFields nameLabel={f.name} phoneLabel={f.phone} />
      <Field label={f.email} name="email" type="email" autoComplete="email" />
      <Field label={f.message} name="message" textarea required />
    </FormShell>
  );
}
