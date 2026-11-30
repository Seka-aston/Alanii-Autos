// Locale-aware URL helpers. Keep every route in one place.
export const paths = {
  home: (l: string) => `/${l}`,
  cars: (l: string, q?: Record<string, string | number | undefined>) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(q ?? {})) if (v !== undefined && v !== "") sp.set(k, String(v));
    const s = sp.toString();
    return `/${l}/cars${s ? `?${s}` : ""}`;
  },
  car: (l: string, slug: string) => `/${l}/cars/${slug}`,
  enquiry: (l: string, slug: string, kind: "enquiry" | "export" = "enquiry") =>
    `/${l}/cars/${slug}/enquire?kind=${kind}`,
  sell: (l: string) => `/${l}/sell`,
  tow: (l: string) => `/${l}/tow`,
  service: (l: string) => `/${l}/mobile-service`,
  videos: (l: string, tag?: string) => `/${l}/videos${tag ? `?tag=${encodeURIComponent(tag)}` : ""}`,
  video: (l: string, slug: string) => `/${l}/videos/${slug}`,
  quote: (l: string) => `/${l}/quote`,
  evMap: (l: string) => `/${l}/ev-map`,
  about: (l: string) => `/${l}/about`,
  contact: (l: string) => `/${l}/contact`,
  faq: (l: string) => `/${l}/faq`,
  privacy: (l: string) => `/${l}/privacy`,
};

/** Category chips → car list filters. */
export const categoryFilters = {
  evs: { fuel: "ELECTRIC" },
  new: { condition: "NEW" },
  used: { condition: "USED" },
  vans: { type: "vans" },
  suvs: { type: "suvs" },
  hybrids: { fuel: "HYBRID" },
  trucks: { type: "trucks" },
  under10m: { max: 10_000_000 },
} as const;
