"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { MapStation } from "./LeafletMap";

const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => <div className="h-full min-h-[420px] animate-pulse rounded-[var(--radius-card)] bg-ev-soft" />,
});

type Filter = "all" | "fast" | "ac" | "CCS2" | "GB/T" | "open";

function km(a: [number, number], b: [number, number]) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Filters + map + "nearby" list sorted by distance (brief §7). */
export function EvExplorer({ stations, e }: { stations: Array<MapStation & { city: string; open24h: boolean }>; e: Dictionary["ev"] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [userPos, setUserPos] = useState<[number, number] | null>(null);

  const visible = useMemo(() => {
    const list = stations.filter((s) => {
      switch (filter) {
        case "fast": return s.speed === "DC_FAST";
        case "ac": return s.speed === "AC";
        case "CCS2":
        case "GB/T": return s.connectors.includes(filter);
        case "open": return s.open24h;
        default: return true;
      }
    });
    return userPos
      ? list.map((s) => ({ ...s, dist: km(userPos, [s.lat, s.lng]) })).sort((a, b) => a.dist - b.dist)
      : list.map((s) => ({ ...s, dist: null as number | null }));
  }, [stations, filter, userPos]);

  const filters: Array<[Filter, string]> = [
    ["all", e.all], ["fast", e.fastDc], ["ac", e.ac], ["CCS2", "CCS2"], ["GB/T", "GB/T"], ["open", e.openNow],
  ];

  return (
    <>
      <div className="snap-row flex gap-2 overflow-x-auto pb-4" role="group" aria-label="Filters">
        {filters.map(([k, label]) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            aria-pressed={filter === k}
            className={cn("chip border border-ev", filter === k ? "bg-ev text-white hover:bg-ev" : "bg-white text-ev")}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <LeafletMap
          stations={visible}
          userPos={userPos}
          directionsLabel={e.directions}
          plugsLabel={e.plugs}
          className="z-0 h-[420px] rounded-[var(--radius-card)] border border-ev lg:h-[560px]"
        />
        <aside className="card p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-lg">{e.nearby}</h2>
            <button
              className="btn-ev min-h-9 px-3 text-xs"
              onClick={() =>
                navigator.geolocation?.getCurrentPosition((p) => setUserPos([p.coords.latitude, p.coords.longitude]))
              }
            >
              {e.useLocation}
            </button>
          </div>
          {visible.length === 0 && <p className="text-muted-foreground">{e.empty}</p>}
          <ul className="max-h-[480px] space-y-2 overflow-y-auto">
            {visible.map((s) => (
              <li key={s.id} className="rounded-xl bg-ev-soft p-3">
                <p className="font-bold">{s.name}</p>
                <p className="text-sm text-muted-foreground">
                  {s.city}
                  {s.dist != null && ` · ${s.dist.toFixed(1)} km`} · {s.plugs} {e.plugs}
                </p>
                <p className="text-sm text-ev">
                  {s.connectors.join(" | ")} | {s.hours}
                </p>
                <a
                  className="text-sm font-bold underline"
                  href={`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`}
                  target="_blank"
                  rel="noopener"
                >
                  {e.directions}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}

/** Pin picker used by the "Add a station" form. */
export function PinPicker({ onPick, pin }: { onPick: (lat: number, lng: number) => void; pin: [number, number] | null }) {
  return <LeafletMap pin={pin} onPick={onPick} className="z-0 h-64 rounded-xl border border-line" />;
}
