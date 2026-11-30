import Link from "next/link";
import { ArrowUpRight, CalendarDays, Fuel, Gauge, PlayCircle, Settings2 } from "lucide-react";
import type { Vehicle } from "@/generated/prisma/client";
import { Price } from "@/components/currency/CurrencyProvider";
import { VehicleImage } from "./VehicleImage";
import { paths } from "@/lib/paths";
import { cn, enumLabel, formatKm } from "@/lib/utils";

type Props = {
  v: Vehicle;
  lang: string;
  viewLabel: string;
  exportLabel?: string;
  layout?: "grid" | "row";
  eager?: boolean;
};

export function FuelBadge({ fuel, condition, className }: Pick<Vehicle, "fuel" | "condition"> & { className?: string }) {
  const tone =
    fuel === "ELECTRIC" ? "bg-emerald-500 text-white" : fuel === "HYBRID" ? "bg-sky-500 text-white" : "bg-white/90 text-ink";
  const label = fuel === "ELECTRIC" ? "Electric" : fuel === "HYBRID" ? "Hybrid" : enumLabel(condition);
  return (
    <span className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-semibold tracking-wide backdrop-blur", tone, className)}>
      {label}
    </span>
  );
}

function shortTitle(v: Pick<Vehicle, "make" | "model">) {
  return `${v.make} ${v.model}`;
}

export function VehicleCard({ v, lang, viewLabel, exportLabel, layout = "grid", eager }: Props) {
  const title = `${v.year} ${shortTitle(v)}`;
  const href = paths.car(lang, v.slug);
  const km = formatKm(v.mileageKm);
  const specs = [
    { Icon: CalendarDays, text: String(v.year) },
    { Icon: Gauge, text: km ?? v.drive ?? enumLabel(v.bodyType) },
    { Icon: Fuel, text: enumLabel(v.fuel) },
    { Icon: Settings2, text: v.transmission === "AUTOMATIC" ? "Auto" : "Manual" },
  ];

  if (layout === "row") {
    return (
      <article className="group card relative flex gap-4 overflow-hidden p-3 transition-shadow hover:shadow-lg hover:shadow-black/5 sm:gap-5">
        <Link href={href} className="relative w-36 shrink-0 overflow-hidden rounded-xl sm:w-64">
          <VehicleImage photos={v.photos} alt={title} eager={eager} className="aspect-[4/3] h-full" imgClassName="transition-transform duration-500 group-hover:scale-105" sizes="(max-width: 640px) 40vw, 260px" />
          <FuelBadge fuel={v.fuel} condition={v.condition} className="absolute top-2 left-2" />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 py-1 pr-1">
          <div>
            <div className="flex items-start justify-between gap-3">
              <h3 className="line-clamp-2 text-base leading-snug sm:text-lg">
                <Link href={href} className="after:absolute after:inset-0">{shortTitle(v)}</Link>
              </h3>
              {v.youtubeId && <PlayCircle className="mt-0.5 size-5 shrink-0 text-red-500" aria-label="Has video review" />}
            </div>
            <p className="text-sm text-muted-foreground">{v.year} · {v.city}</p>
            <ul className="mt-3 hidden flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground sm:flex">
              {specs.slice(1).map(({ Icon, text }) => (
                <li key={text} className="flex items-center gap-1.5"><Icon className="size-3.5" />{text}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-2">
            <p className="font-mono text-lg font-semibold tracking-tight sm:text-xl"><Price rwf={v.priceRwf} /></p>
            <div className="relative z-10 flex gap-2">
              {v.badge && <span className="hidden h-7 items-center rounded-full bg-brand/15 px-2.5 text-xs font-semibold text-amber-800 sm:inline-flex">{v.badge}</span>}
              {exportLabel && v.exportable && (
                <Link href={paths.enquiry(lang, v.slug, "export")} className="inline-flex h-8 items-center rounded-full border px-3 text-xs font-semibold hover:bg-accent">
                  {exportLabel}
                </Link>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5">
      <div className="relative">
        <VehicleImage photos={v.photos} alt={title} eager={eager} className="aspect-[4/3]" imgClassName="transition-transform duration-700 group-hover:scale-105" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
        <div className="absolute top-3 left-3 flex gap-1.5">
          <FuelBadge fuel={v.fuel} condition={v.condition} />
          {v.badge && <span className="inline-flex h-6 items-center rounded-full bg-ink/85 px-2.5 text-[11px] font-semibold text-brand backdrop-blur">{v.badge}</span>}
        </div>
        {v.youtubeId && (
          <span className="absolute top-3 right-3 grid size-8 place-items-center rounded-full bg-white/90 text-red-600 shadow backdrop-blur" title="Video review">
            <PlayCircle className="size-4.5" aria-label="Has video review" />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium text-muted-foreground">{v.year} · {v.city}</p>
        <h3 className="mt-1 text-lg leading-snug">
          <Link href={href} className="after:absolute after:inset-0">{shortTitle(v)}</Link>
        </h3>
        <ul className="mt-4 grid grid-cols-3 gap-2 border-y py-3 text-xs text-muted-foreground">
          {specs.slice(1).map(({ Icon, text }) => (
            <li key={text} className="flex min-w-0 items-center gap-1.5"><Icon className="size-3.5 shrink-0" /><span className="truncate">{text}</span></li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="font-mono text-xl font-semibold tracking-tight"><Price rwf={v.priceRwf} /></p>
          <span className="flex items-center gap-1 text-sm font-semibold transition-colors group-hover:text-amber-600">
            {viewLabel}
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
        {exportLabel && v.exportable && (
          <Link href={paths.enquiry(lang, v.slug, "export")} className="relative z-10 mt-3 inline-flex h-9 items-center justify-center rounded-full border text-xs font-semibold hover:bg-accent">
            {exportLabel}
          </Link>
        )}
      </div>
    </article>
  );
}
