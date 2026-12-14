"use client";

import { submitSell } from "@/actions/leads";
import type { Dictionary } from "@/lib/i18n";
import { Field, FormShell, PersonFields } from "./FormShell";
import { PhotoUploader } from "./PhotoUploader";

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
      <PhotoUploader name="photoUrls" folder="sell" label={s.photos} hint="Up to 8 photos. They are resized on your phone first to save data." />
      <Field label={s.city} name="city" required defaultValue="Kigali" />
    </FormShell>
  );
}
