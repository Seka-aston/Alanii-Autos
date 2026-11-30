"use client";

import { submitQuote } from "@/actions/leads";
import type { Dictionary } from "@/lib/i18n";
import { Field, FormShell } from "./FormShell";

export function QuoteForm({ dict, tone = "amber" }: { dict: Pick<Dictionary, "forms" | "quote">; tone?: "amber" | "dark" }) {
  const { forms: f, quote: q } = dict;
  return (
    <FormShell action={submitQuote} labels={f} submitLabel={q.submit} tone={tone}>
      <Field label={q.company} name="name" required autoComplete="organization" />
      <Field label={f.phoneOrEmail} name="contact" required />
      <fieldset>
        <legend className="field-label">{q.need} *</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(q.needs).map(([v, l]) => (
            <label key={v} className="chip cursor-pointer has-checked:bg-amber">
              <input type="checkbox" name="need" value={v} className="sr-only" />
              {l}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={q.budget} name="budget" />
        <Field label={q.deadline} name="deadline" type="date" />
      </div>
      <Field label={q.links} name="links" textarea />
    </FormShell>
  );
}
