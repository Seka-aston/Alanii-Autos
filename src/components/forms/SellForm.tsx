"use client";

import { submitSell } from "@/actions/leads";
import type { Dictionary } from "@/lib/i18n";
import { Field, FormShell, PersonFields } from "./FormShell";

export function SellForm({ dict }: { dict: Pick<Dictionary, "forms" | "sell"> }) {
  const { forms: f, sell: s } = dict;
  return (
    <FormShell action={submitSell} labels={f} submitLabel={s.submit}>
      <PersonFields nameLabel={f.name} phoneLabel={f.phone} />
      <Field label={s.makeModelYear} name="makeModelYear" required placeholder="Toyota RAV4 2018" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={s.mileage} name="mileageKm" type="number" inputMode="numeric" />
        <Field label={s.priceWanted} name="priceWantedRwf" type="number" inputMode="numeric" />
      </div>
      <div>
        <label htmlFor="f-photos" className="field-label">{s.photos}</label>
        {/* TODO: compress client-side before upload to save mobile data. */}
        <input id="f-photos" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple className="field py-3" />
      </div>
      <Field label={s.city} name="city" required defaultValue="Kigali" />
    </FormShell>
  );
}
