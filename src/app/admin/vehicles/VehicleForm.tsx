import type { Vehicle } from "@/generated/prisma/client";
import { BodyType, Condition, Fuel, Transmission, VehicleStatus } from "@/generated/prisma/enums";
import { saveVehicle } from "@/actions/admin";
import { PhotoUploader } from "@/components/forms/PhotoUploader";
import { asStringArray } from "@/lib/utils";

function Input({ name, label, v, type = "text", required }: { name: string; label: string; v?: string | number | null; type?: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="field-label">{label}{required && " *"}</span>
      <input name={name} type={type} defaultValue={v ?? ""} required={required} className="field" />
    </label>
  );
}

function Select({ name, label, options, v }: { name: string; label: string; options: Record<string, string>; v?: string }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <select name={name} defaultValue={v} className="field">
        {Object.values(options).map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
}

export function VehicleForm({ v }: { v?: Vehicle }) {
  return (
    <form action={saveVehicle} className="card grid gap-4 p-6 sm:grid-cols-3">
      {v && <input type="hidden" name="id" value={v.id} />}
      <Input name="make" label="Make" v={v?.make} required />
      <Input name="model" label="Model" v={v?.model} required />
      <Input name="year" label="Year" v={v?.year} type="number" required />
      <Input name="priceRwf" label="Price (RWF)" v={v?.priceRwf} type="number" required />
      <Input name="listPriceRwf" label="List price (RWF, for 'Save x')" v={v?.listPriceRwf} type="number" />
      <Input name="mileageKm" label="Mileage (km)" v={v?.mileageKm} type="number" />
      <Select name="condition" label="Condition" options={Condition} v={v?.condition} />
      <Select name="fuel" label="Fuel" options={Fuel} v={v?.fuel} />
      <Select name="transmission" label="Transmission" options={Transmission} v={v?.transmission} />
      <Select name="bodyType" label="Body type" options={BodyType} v={v?.bodyType} />
      <Select name="status" label="Status" options={VehicleStatus} v={v?.status} />
      <Input name="city" label="City" v={v?.city ?? "Kigali"} />
      <Input name="engine" label="Engine" v={v?.engine} />
      <Input name="colour" label="Colour" v={v?.colour} />
      <Input name="seats" label="Seats" v={v?.seats} type="number" />
      <Input name="drive" label="Drive (2WD/4WD/AWD)" v={v?.drive} />
      <Input name="badge" label="Badge (e.g. Special price)" v={v?.badge} />
      <Input name="slug" label="URL slug (auto if empty)" v={v?.slug} />
      <Input name="youtube" label="YouTube review link (optional)" v={v?.youtubeId ? `https://youtu.be/${v.youtubeId}` : undefined} />
      <div className="sm:col-span-3">
        <PhotoUploader
          name="photos"
          folder="vehicles"
          max={12}
          initial={asStringArray(v?.photos)}
          label="Photos"
          hint="Up to 12. The first photo is the cover; tap the star to change it. Photos are resized before upload."
        />
      </div>
      <label className="block sm:col-span-3">
        <span className="field-label">Description</span>
        <textarea name="description" rows={4} defaultValue={v?.description ?? ""} className="field" />
      </label>
      <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={v?.featured} /> Show in hero slider</label>
      <label className="flex items-center gap-2"><input type="checkbox" name="exportable" defaultChecked={v?.exportable} /> Export enquiry button (always on for trucks)</label>
      <div className="sm:col-span-3"><button className="btn-amber">Save vehicle</button></div>
    </form>
  );
}
