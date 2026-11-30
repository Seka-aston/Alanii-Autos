"use client";

import { useState } from "react";
import { submitTow } from "@/actions/leads";
import type { Dictionary } from "@/lib/i18n";
import { Field, FormShell, PersonFields, SelectField } from "./FormShell";

/** Under-30-seconds tow request: name, phone, GPS pick-up, vehicle, problem. */
export function TowForm({ dict }: { dict: Pick<Dictionary, "forms" | "tow"> }) {
  const { forms: f, tow: t } = dict;
  const [pickup, setPickup] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);

  const useGps = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setCoords({ lat, lng });
        setPickup(`GPS ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <FormShell action={submitTow} labels={f} submitLabel={t.submit} tone="tow" showEmergency>
      <PersonFields nameLabel={f.name} phoneLabel={f.phone} />
      <div>
        <label htmlFor="f-pickup" className="field-label">
          {t.pickup} <span className="text-red-700">*</span>
        </label>
        <div className="flex gap-2">
          <input id="f-pickup" name="pickup" required value={pickup} onChange={(e) => setPickup(e.target.value)} className="field" />
          <button type="button" onClick={useGps} className="btn-dark shrink-0">
            {locating ? t.locating : t.useGps}
          </button>
        </div>
        {coords && (
          <>
            <input type="hidden" name="pickupLat" value={coords.lat} />
            <input type="hidden" name="pickupLng" value={coords.lng} />
          </>
        )}
      </div>
      <Field label={t.dropoff} name="dropoff" />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label={t.vehicleType} name="vehicleType" required options={Object.entries(t.vehicleTypes)} />
        <SelectField label={t.problem} name="problem" required options={Object.entries(t.problems)} />
      </div>
    </FormShell>
  );
}
