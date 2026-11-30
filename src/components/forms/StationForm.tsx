"use client";

import { useState } from "react";
import { submitStation } from "@/actions/leads";
import { PinPicker } from "@/components/ev/EvExplorer";
import type { Dictionary } from "@/lib/i18n";
import { Field, FormShell } from "./FormShell";

const CONNECTORS = ["CCS2", "GB/T", "Type 2", "CHAdeMO"];

/** "Add a new charging station" — the hook for Chinese EV brands and charging companies. */
export function StationForm({ dict }: { dict: Pick<Dictionary, "forms" | "ev"> }) {
  const { forms: f, ev: e } = dict;
  const [pin, setPin] = useState<[number, number] | null>(null);
  return (
    <FormShell action={submitStation} labels={{ ...f, thanksBody: e.review48 }} submitLabel={e.submit} tone="ev">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={e.stationName} name="stationName" required />
        <Field label={e.address} name="address" required />
      </div>
      <div>
        <p className="field-label">{e.pinHint}</p>
        <PinPicker pin={pin} onPick={(lat, lng) => setPin([lat, lng])} />
        <input type="hidden" name="lat" value={pin?.[0] ?? ""} />
        <input type="hidden" name="lng" value={pin?.[1] ?? ""} />
      </div>
      <fieldset>
        <legend className="field-label">{e.connectors} *</legend>
        <div className="flex flex-wrap gap-2">
          {CONNECTORS.map((c) => (
            <label key={c} className="chip cursor-pointer has-checked:bg-ev has-checked:text-white">
              <input type="checkbox" name="connectors" value={c} className="sr-only" />
              {c}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={e.company} name="company" required autoComplete="organization" />
        <Field label={f.phone} name="phone" type="tel" required autoComplete="tel" />
      </div>
      <p className="text-sm text-muted-foreground">{e.review48}</p>
    </FormShell>
  );
}
