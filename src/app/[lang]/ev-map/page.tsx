import { notFound } from "next/navigation";
import { EvExplorer } from "@/components/ev/EvExplorer";
import { StationForm } from "@/components/forms/StationForm";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { getApprovedStations } from "@/lib/queries";
import { asStringArray } from "@/lib/utils";

export const metadata = {
  title: "EV charging stations in Rwanda – map",
  description: "Find EV chargers in Kigali and across Rwanda: CCS2, GB/T, AC and fast DC. Station owners can add their charger.",
};

export default async function EvMapPage({ params }: PageProps<"/[lang]/ev-map">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, stations] = await Promise.all([getDictionary(lang), getApprovedStations()]);
  const e = dict.ev;

  return (
    <div className="bg-ev-soft">
      <div className="container-page py-10">
        <h1 className="text-ev">{e.title}</h1>
        <p className="mt-2 mb-6 text-lg">{e.intro}</p>
        <EvExplorer
          e={e}
          stations={stations.map((s) => ({
            id: s.id,
            name: s.name,
            address: s.address,
            city: s.city,
            lat: s.lat,
            lng: s.lng,
            connectors: asStringArray(s.connectors),
            speed: s.speed,
            powerKw: s.powerKw,
            plugs: s.plugs,
            hours: s.hours,
            open24h: s.open24h,
          }))}
        />
        <section id="add-station" className="mt-10 rounded-[var(--radius-card)] border border-ev bg-white p-5 sm:p-8">
          <h2 className="text-ev">{e.addTitle}</h2>
          <p className="mt-1 mb-6 text-muted-foreground">{e.addIntro}</p>
          <StationForm dict={dict} />
        </section>
      </div>
    </div>
  );
}
