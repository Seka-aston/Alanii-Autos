import type { Metadata } from "next";
import { Suspense } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { Filters } from "@/components/vehicles/Filters";
import { VehicleCard } from "@/components/vehicles/VehicleCard";
import { Skeleton } from "@/components/ui/Section";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";
import { getBudgetBands, getMakes, searchVehicles } from "@/lib/queries";
import { parseFilters } from "@/lib/vehicle-filters";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = { title: "Cars and trucks for sale in Kigali" };

export default async function CarsPage({ params, searchParams }: PageProps<"/[lang]/cars">) {
  const { lang } = await params;
  return (
    <div className="container-page py-10">
      <Suspense fallback={<ListSkeleton />}>
        <CarsResults lang={hasLocale(lang) ? lang : "en"} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CarsResults({
  lang,
  searchParams,
}: {
  lang: Locale;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const f = parseFilters(await searchParams);
  const [dict, { items, total }, makes, bands] = await Promise.all([
    getDictionary(lang),
    searchVehicles(f),
    getMakes(),
    getBudgetBands(),
  ]);
  const c = dict.cars;
  const typeKey = f.type ?? (f.fuel === "ELECTRIC" ? "evs" : f.fuel === "HYBRID" ? "hybrids" : f.condition === "NEW" ? "new" : f.condition === "USED" ? "used" : undefined);
  const title = typeKey ? c.titles[typeKey] : c.title;
  const active = [f.make, f.max, f.yearFrom, f.fuel, f.body, f.condition].filter(Boolean).length;

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-6">
        <div>
          <p className="eyebrow mb-2 text-amber-600">Kigali, Rwanda</p>
          <h1 className="text-3xl sm:text-4xl">{title}</h1>
        </div>
        <p className="rounded-full bg-muted px-3 py-1 font-mono text-sm text-muted-foreground">{total} results</p>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          {/* Mobile: collapsible */}
          <details className="group card lg:hidden">
            <summary className="flex cursor-pointer items-center gap-3 p-4 text-base font-semibold">
              <SlidersHorizontal className="size-4" />
              {c.filters}
              {active > 0 && (
                <span className="grid size-5 place-items-center rounded-full bg-brand text-[11px] font-bold text-brand-foreground">{active}</span>
              )}
              <ChevronDown className="ml-auto size-4 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <div className="border-t p-4">
              <Filters lang={lang} f={f} makes={makes} bands={bands} c={c} />
            </div>
          </details>
          {/* Desktop: always open */}
          <div className="card hidden p-5 lg:block">
            <p className="mb-5 flex items-center gap-2 text-base font-semibold">
              <SlidersHorizontal className="size-4" /> {c.filters}
              {active > 0 && (
                <span className="grid size-5 place-items-center rounded-full bg-brand text-[11px] font-bold text-brand-foreground">{active}</span>
              )}
            </p>
            <Filters lang={lang} f={f} makes={makes} bands={bands} c={c} />
          </div>
        </aside>
        <div className="min-w-0 space-y-4">
          {items.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="mb-4">{c.noResults}</p>
              <a href={whatsappLink(`Hello, I am looking for: ${f.q ?? title}`)} className="btn-amber" target="_blank" rel="noopener">
                {c.whatsapp}
              </a>
            </div>
          ) : (
            items.map((v) => (
              <VehicleCard key={v.id} v={v} lang={lang} layout="row" viewLabel={dict.home.view} exportLabel={dict.home.exportEnquiry} />
            ))
          )}
        </div>
      </div>
    </>
  );
}

function ListSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <Skeleton className="h-96" />
      <div className="space-y-4">
        {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-40" />)}
      </div>
    </div>
  );
}
