"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CarFront, KeyRound, Search, Truck, Wrench } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import { paths } from "@/lib/paths";
import { whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

type Tab = "find" | "sell" | "tow" | "service";

const ICONS = { find: CarFront, sell: KeyRound, tow: Truck, service: Wrench } as const;

/** Four hero tabs (brief §3 note 2). "Find a car" is the default. */
export function HeroTabs({
  lang,
  hero,
  budgets,
}: {
  lang: string;
  hero: Dictionary["hero"];
  budgets: Array<{ label: string; maxRwf: number | null }>;
}) {
  const [tab, setTab] = useState<Tab>("find");
  const tabs: Tab[] = ["find", "sell", "tow", "service"];
  const bodyTypes = [
    ["SUV", "SUV"],
    ["SEDAN", "Sedan"],
    ["HATCHBACK", "Hatchback"],
    ["PICKUP", "Pick-up"],
    ["VAN", "Van / MPV"],
    ["TRUCK", "Truck"],
  ];
  const select =
    "h-12 w-full rounded-xl border border-white/10 bg-white/[0.07] px-4 text-sm text-white outline-none transition focus-visible:border-brand focus-visible:ring-[3px] focus-visible:ring-brand/30";

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-2 shadow-2xl shadow-black/40 backdrop-blur-xl">
      <div role="tablist" className="snap-row grid grid-cols-4 gap-1 rounded-2xl bg-black/30 p-1">
        {tabs.map((t) => {
          const Icon = ICONS[t];
          return (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                "flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[11px] font-semibold transition-all sm:flex-row sm:gap-2 sm:text-sm",
                tab === t ? "bg-white text-ink shadow" : "text-white/65 hover:text-white",
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="truncate">{hero.tabs[t]}</span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="p-4 sm:p-5">
        {tab === "find" && (
          <form action={paths.cars(lang)} className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-white/40" />
              <input
                name="q"
                aria-label={hero.searchPlaceholder}
                placeholder={hero.searchPlaceholder}
                className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.07] pr-4 pl-11 text-base text-white outline-none transition placeholder:text-white/40 focus-visible:border-brand focus-visible:ring-[3px] focus-visible:ring-brand/30 sm:text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select name="max" aria-label={hero.budget} className={select} defaultValue="">
                <option value="">{hero.budget}</option>
                {budgets.filter((b) => b.maxRwf).map((b) => (
                  <option key={b.label} value={b.maxRwf!}>{b.label}</option>
                ))}
              </select>
              <select name="body" aria-label={hero.bodyType} className={select} defaultValue="">
                <option value="">{hero.bodyType}</option>
                {bodyTypes.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <button className="btn-amber h-12 text-base sm:flex-1">
                <Search className="size-4" /> {hero.searchCars}
              </button>
              <a href={whatsappLink()} target="_blank" rel="noopener" className="text-center text-sm text-white/60 underline-offset-4 hover:text-white hover:underline">
                {hero.needHelp}
              </a>
            </div>
          </form>
        )}
        {tab === "sell" && <TabCta text={hero.sellIntro} href={paths.sell(lang)} cta={hero.sellCta} />}
        {tab === "tow" && <TabCta text={hero.towIntro} href={paths.tow(lang)} cta={hero.towCta} tone="tow" />}
        {tab === "service" && <TabCta text={hero.serviceIntro} href={paths.service(lang)} cta={hero.serviceCta} tone="tow" />}
      </div>
    </div>
  );
}

function TabCta({ text, href, cta, tone = "amber" }: { text: string; href: string; cta: string; tone?: "amber" | "tow" }) {
  return (
    <div className="animate-fade-up flex min-h-[172px] flex-col justify-between gap-5">
      <p className="text-lg leading-relaxed text-white/85">{text}</p>
      <Link href={href} className={cn("group h-12 w-full text-base sm:w-auto sm:self-start sm:px-8", tone === "tow" ? "btn-tow" : "btn-amber")}>
        {cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}
