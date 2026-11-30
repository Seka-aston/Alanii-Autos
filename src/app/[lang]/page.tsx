import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Zap } from "lucide-react";
import { HeroSlider } from "@/components/home/HeroSlider";
import { HeroTabs } from "@/components/home/HeroTabs";
import {
  BudgetCards,
  CategoryChips,
  LatestVideos,
  OfferBanner,
  ServicesSection,
  SocialFollow,
  StatsBar,
  TrustStrip,
} from "@/components/home/HomeSections";
import { Price } from "@/components/currency/CurrencyProvider";
import { VehicleCard } from "@/components/vehicles/VehicleCard";
import { VehicleImage } from "@/components/vehicles/VehicleImage";
import { Section } from "@/components/ui/Section";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { paths } from "@/lib/paths";
import {
  getActiveOffer,
  getBudgetBands,
  getEvDeals,
  getHeroVehicles,
  getLatestVehicles,
  getStats,
  getTrucks,
  getVideos,
} from "@/lib/queries";
import { formatPrice } from "@/lib/currency";
import { asStringArray, enumLabel, formatKm, vehicleTitle } from "@/lib/utils";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const { home: h, hero: hd } = dict;

  const [hero, offer, bands, latest, evs, trucks, videos, stats] = await Promise.all([
    getHeroVehicles(),
    getActiveOffer(),
    getBudgetBands(),
    getLatestVehicles(6),
    getEvDeals(3),
    getTrucks(3),
    getVideos(undefined, 60),
    getStats(),
  ]);
  const videoSlug = new Map(videos.map((v) => [v.youtubeId, v.slug]));
  // The hero is photo-led: only feature cars that have photos (fall back to all).
  const withPhotos = hero.filter((v) => asStringArray(v.photos).length);
  const heroCars = withPhotos.length ? withPhotos : hero;

  return (
    <>
      {/* 1–2. Hero: featured cars + four tabs */}
      <HeroSlider
        viewLabel={hd.viewCar}
        featuredLabel={hd.featured}
        videoLabel={hd.videoReview}
        slides={heroCars.map((v) => {
          const slug = v.youtubeId ? videoSlug.get(v.youtubeId) : undefined;
          return {
            slug: v.slug,
            title: `${v.year} ${v.make} ${v.model}`,
            meta: [enumLabel(v.fuel), v.transmission === "AUTOMATIC" ? "Automatic" : "Manual", formatKm(v.mileageKm) ?? v.drive, v.city]
              .filter(Boolean)
              .join(" · "),
            priceRwf: v.priceRwf,
            photos: v.photos,
            href: paths.car(lang, v.slug),
            videoHref: slug ? paths.video(lang, slug) : undefined,
          };
        })}
      >
        <p className="animate-fade-up eyebrow mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-white/70 backdrop-blur">
          <span className="size-1.5 rounded-full bg-brand" /> {hd.eyebrow}
        </p>
        <h1 className="animate-fade-up text-5xl leading-[1.02] font-semibold tracking-[-0.04em] [animation-delay:60ms] sm:text-6xl xl:text-7xl">
          {hd.headline.split(" ").slice(0, -1).join(" ")}{" "}
          <span className="bg-gradient-to-r from-brand to-amber-300 bg-clip-text text-transparent">{hd.headline.split(" ").slice(-1)}</span>
        </h1>
        <p className="animate-fade-up mt-5 max-w-xl text-lg text-white/65 [animation-delay:120ms]">{hd.sub}</p>
        <div className="animate-fade-up mt-8 max-w-xl [animation-delay:180ms]">
          <HeroTabs lang={lang} hero={hd} budgets={bands} />
        </div>
        <div className="animate-fade-up mt-6 max-w-xl [animation-delay:240ms]">
          <StatsBar
            items={[
              { value: String(stats.vehicles), label: h.stockStat },
              { value: `${stats.videos}+`, label: h.videoStat },
              { value: "24/7", label: h.towStat },
              { value: "4", label: "EN · FR · RW · 中文" },
            ]}
          />
        </div>
      </HeroSlider>

      {/* 3. Category buttons */}
      <CategoryChips lang={lang} labels={dict.categories} />

      {/* Latest arrivals */}
      <Section
        eyebrow={h.newInStock}
        title={h.latestArrivals}
        action={{ href: paths.cars(lang), label: h.seeAll }}
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((v, i) => (
            <VehicleCard key={v.id} v={v} lang={lang} viewLabel={h.view} eager={i < 3} />
          ))}
        </div>
      </Section>

      {/* 4. Offer of the week (admin-managed) */}
      {offer && <OfferBanner offer={offer} label={h.offerOfWeek} />}

      {/* 5. Browse deals by budget */}
      <BudgetCards lang={lang} bands={bands} labels={h} />

      <TrustStrip h={h} />

      {/* Electric is trending */}
      {evs.length > 0 && (
        <Section
          eyebrow="EV"
          title={h.evTrending}
          subtitle={h.evTrendingSub}
          action={{ href: paths.cars(lang, { fuel: "ELECTRIC" }), label: h.seeAll }}
        >
          <div className="grid gap-4 md:grid-cols-3">
            {evs.map((v) => (
              <Link
                key={v.id}
                href={paths.car(lang, v.slug)}
                className="group relative overflow-hidden rounded-3xl border border-emerald-900/10 bg-gradient-to-br from-emerald-50 to-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-emerald-900/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                      <Zap className="size-3" /> Electric
                    </span>
                    <h3 className="mt-3">{vehicleTitle(v)}</h3>
                    <p className="mt-1 font-mono text-xl font-semibold text-emerald-800"><Price rwf={v.priceRwf} /></p>
                    {v.listPriceRwf && v.listPriceRwf > v.priceRwf && (
                      <span className="mt-2 inline-block rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-brand">
                        {h.saveVsList.replace("{amount}", formatPrice(v.listPriceRwf - v.priceRwf))}
                      </span>
                    )}
                  </div>
                  <ArrowRight className="size-5 text-emerald-700 transition-transform group-hover:translate-x-1" />
                </div>
                <VehicleImage photos={v.photos} alt={vehicleTitle(v)} className="mt-5 aspect-[16/9] rounded-2xl" imgClassName="transition-transform duration-700 group-hover:scale-105" />
              </Link>
            ))}
          </div>
        </Section>
      )}

      <ServicesSection lang={lang} s={dict.services} />

      {/* Trucks for sale + Export enquiry */}
      {trucks.length > 0 && (
        <Section
          title={h.trucksForSale}
          subtitle={h.trucksSub}
          action={{ href: paths.cars(lang, { type: "trucks" }), label: h.seeAll }}
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {trucks.map((v) => (
              <VehicleCard key={v.id} v={v} lang={lang} viewLabel={h.view} exportLabel={h.exportEnquiry} />
            ))}
          </div>
        </Section>
      )}

      {videos.length > 0 && <LatestVideos lang={lang} videos={videos.slice(0, 5)} h={h} />}

      <SocialFollow h={h} />
    </>
  );
}
