import "server-only";
import en from "@/dictionaries/en.json";

export const locales = ["en", "fr", "rw", "zh"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeNames: Record<Locale, string> = {
  en: "English",
  fr: "Français",
  rw: "Kinyarwanda",
  zh: "中文",
};

export type Dictionary = typeof en;

export const hasLocale = (l: string): l is Locale => (locales as readonly string[]).includes(l);

const loaders: Record<Locale, () => Promise<unknown>> = {
  en: async () => en,
  fr: () => import("@/dictionaries/fr.json").then((m) => m.default),
  rw: () => import("@/dictionaries/rw.json").then((m) => m.default),
  zh: () => import("@/dictionaries/zh.json").then((m) => m.default),
};

type Obj = Record<string, unknown>;
function merge(base: Obj, over: Obj): Obj {
  const out: Obj = { ...base };
  for (const [k, v] of Object.entries(over)) {
    out[k] =
      v && typeof v === "object" && !Array.isArray(v) && typeof base[k] === "object"
        ? merge(base[k] as Obj, v as Obj)
        : v;
  }
  return out;
}

/** Locale dictionary with English fallback for any missing key. */
export async function getDictionary(locale: Locale): Promise<Dictionary> {
  if (locale === "en") return en;
  const partial = (await loaders[locale]()) as Obj;
  return merge(en as Obj, partial) as Dictionary;
}

export function t(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
}
