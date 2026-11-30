import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { VehicleFilters } from "@/lib/vehicle-filters";
import { paths } from "@/lib/paths";

/** Plain GET form: works without JavaScript and keeps URLs shareable/SEO-friendly. */
export function Filters({
  lang,
  f,
  makes,
  bands,
  c,
}: {
  lang: string;
  f: VehicleFilters;
  makes: string[];
  bands: Array<{ label: string; maxRwf: number | null }>;
  c: Dictionary["cars"];
}) {
  const sel = "field h-11";
  return (
    <form action={paths.cars(lang)} className="grid grid-cols-2 gap-x-3 gap-y-4 lg:grid-cols-1">
      {f.type && <input type="hidden" name="type" value={f.type} />}
      {f.q && <input type="hidden" name="q" value={f.q} />}
      <label className="block">
        <span className="field-label text-muted-foreground">{c.make}</span>
        <select name="make" defaultValue={f.make ?? ""} className={sel}>
          <option value="">{c.any}</option>
          {makes.map((m) => <option key={m}>{m}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="field-label text-muted-foreground">Budget (RWF)</span>
        <select name="max" defaultValue={f.max ?? ""} className={sel}>
          <option value="">{c.any}</option>
          {bands.filter((b) => b.maxRwf).map((b) => <option key={b.label} value={b.maxRwf!}>{b.label}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="field-label text-muted-foreground">{c.yearFrom}</span>
        <input name="year" type="number" inputMode="numeric" min={1990} max={2030} defaultValue={f.yearFrom ?? ""} placeholder="e.g. 2015" className={sel} />
      </label>
      <label className="block">
        <span className="field-label text-muted-foreground">{c.fuel}</span>
        <select name="fuel" defaultValue={f.fuel ?? ""} className={sel}>
          <option value="">{c.any}</option>
          <option value="PETROL">Petrol</option>
          <option value="DIESEL">Diesel</option>
          <option value="HYBRID">Hybrid</option>
          <option value="ELECTRIC">Electric (EV)</option>
        </select>
      </label>
      <label className="block">
        <span className="field-label text-muted-foreground">Body type</span>
        <select name="body" defaultValue={f.body ?? ""} className={sel}>
          <option value="">{c.any}</option>
          {["SEDAN", "HATCHBACK", "SUV", "PICKUP", "VAN", "TRUCK", "BUS"].map((b) => (
            <option key={b} value={b}>{b.charAt(0) + b.slice(1).toLowerCase()}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="field-label text-muted-foreground">{c.condition}</span>
        <select name="condition" defaultValue={f.condition ?? ""} className={sel}>
          <option value="">{c.any}</option>
          <option value="NEW">New</option>
          <option value="USED">Used</option>
        </select>
      </label>
      <label className="col-span-2 block lg:col-span-1">
        <span className="field-label text-muted-foreground">{c.sort}</span>
        <select name="sort" defaultValue={f.sort} className={sel}>
          <option value="newest">{c.sortNewest}</option>
          <option value="price_asc">{c.sortPriceAsc}</option>
          <option value="price_desc">{c.sortPriceDesc}</option>
        </select>
      </label>
      <div className="col-span-2 flex gap-2 pt-1 lg:col-span-1">
        <button className="btn-amber flex-1">{c.applyFilters}</button>
        <Link href={paths.cars(lang)} className="btn-ghost">{c.clear}</Link>
      </div>
    </form>
  );
}
