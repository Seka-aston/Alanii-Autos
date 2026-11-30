import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Json columns come back as `unknown`; narrow them safely. */
export function asStringArray(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}

export function vehicleTitle(v: { make: string; model: string; year: number }) {
  return `${v.make} ${v.model} ${v.year}`;
}

const label = (s: string) => s.charAt(0) + s.slice(1).toLowerCase().replace("_", " ");
export { label as enumLabel };

/** "61,120 km", or null when mileage hasn't been stated. */
export function formatKm(km: number | null | undefined) {
  return km == null ? null : `${km.toLocaleString("en-US")} km`;
}
