import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  CalendarDays,
  ChevronRight,
  Cog,
  Fuel,
  Gauge,
  MapPin,
  Palette,
  Phone,
  Send,
  Settings2,
  ShieldCheck,
  Users,
  Waypoints,
} from "lucide-react";
import { Price } from "@/components/currency/CurrencyProvider";
import { WhatsappIcon, YoutubeIcon } from "@/components/layout/SocialIcons";
import { Gallery } from "@/components/vehicles/Gallery";
import { YouTubeFacade } from "@/components/vehicles/YouTubeFacade";
import { SaveShare } from "@/components/vehicles/SaveShare";
import { FuelBadge, VehicleCard } from "@/components/vehicles/VehicleCard";
import { Skeleton } from "@/components/ui/Section";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";
import { paths } from "@/lib/paths";
import { getSimilarVehicles, getVehicle, getVideoByYoutubeId } from "@/lib/queries";
import { formatPhone, site, whatsappLink } from "@/lib/site";
import { asStringArray, enumLabel, formatKm, vehicleTitle } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[lang]/cars/[slug]">) {
  const { slug } = await params;
  const v = await getVehicle(slug);
  if (!v) return {};
  const km = formatKm(v.mileageKm);
  const photo = asStringArray(v.photos)[0];
  return {
    title: vehicleTitle(v),
    description: `${vehicleTitle(v)} for sale in ${v.city}. ${enumLabel(v.condition)}, ${enumLabel(v.fuel)}${km ? `, ${km}` : ""}.`,
    openGraph: photo ? { images: [photo] } : undefined,
  };
}

export default function CarPage({ params }: PageProps<"/[lang]/cars/[slug]">) {
  return (
    <Suspense fallback={<div className="container-page py-8"><Skeleton className="aspect-[16/10]" /></div>}>
      <CarDetail params={params} />
    </Suspense>
  );
}

async function CarDetail({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang: l, slug } = await params;
  const lang: Locale = hasLocale(l) ? l : "en";
  const v = await getVehicle(slug);
  if (!v) notFound();
  const [dict, similar, video] = await Promise.all([
    getDictionary(lang),
    getSimilarVehicles(v),
    v.youtubeId ? getVideoByYoutubeId(v.youtubeId) : null,
  ]);
  const c = dict.cars;
  const title = vehicleTitle(v);
  const km = formatKm(v.mileageKm);
  const waText = `Hello Alanii Autos, I'm interested in the ${title} (${site.url}${paths.car(lang, v.slug)})`;

  const specs = [
    { Icon: CalendarDays, k: c.year, val: v.year },
    { Icon: Gauge, k: c.mileage, val: km ?? c.mileageAsk },
    { Icon: Fuel, k: c.fuel, val: enumLabel(v.fuel) },
    { Icon: Settings2, k: c.transmission, val: enumLabel(v.transmission) },
    { Icon: Cog, k: c.engine, val: v.engine },
    { Icon: Waypoints, k: c.drive, val: v.drive },
    { Icon: Users, k: c.seats, val: v.seats },
    { Icon: Palette, k: c.colour, val: v.colour },
  ].filter((s) => s.val != null && s.val !== "");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: title,
    brand: v.make,
    model: v.model,
    vehicleModelDate: v.year,
    ...(v.mileageKm != null && { mileageFromOdometer: { "@type": "QuantitativeValue", value: v.mileageKm, unitCode: "KMT" } }),
    offers: { "@type": "Offer", price: v.priceRwf, priceCurrency: "RWF", availability: "https://schema.org/InStock" },
  };

  return (
    <div className="container-page pt-6 pb-32 lg:pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href={paths.home(lang)} className="hover:text-foreground">Home</Link>
        <ChevronRight className="size-3.5" />
        <Link href={paths.cars(lang)} className="shrink-0 hover:text-foreground">{c.title}</Link>
        <ChevronRight className="size-3.5" />
        <span className="truncate text-foreground">{title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_400px] lg:gap-12">
        <div className="min-w-0 space-y-10">
          <Gallery photos={asStringArray(v.photos)} alt={title} />

          <section>
            <h2 className="mb-5 text-2xl">{c.specs}</h2>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {specs.map(({ Icon, k, val }) => (
                <div key={k} className="rounded-2xl border bg-card p-4">
                  <Icon className="size-5 text-muted-foreground" />
                  <dt className="mt-3 text-xs text-muted-foreground">{k}</dt>
                  <dd className="mt-0.5 font-semibold">{val}</dd>
                </div>
              ))}
            </dl>
          </section>

          {v.description && (
            <section>
              <p className="max-w-3xl text-lg leading-relaxed whitespace-pre-line text-foreground/80">{v.description}</p>
            </section>
          )}

          {v.youtubeId && (
            <section className="overflow-hidden rounded-3xl bg-ink text-white">
              <div className="flex flex-col gap-1 p-6 sm:p-8">
                <p className="eyebrow flex items-center gap-2 text-red-400"><YoutubeIcon className="size-4" /> {dict.hero.videoReview}</p>
                <h2 className="text-2xl sm:text-3xl">{c.watchReview}</h2>
                <p className="text-white/60">{c.reviewSub}</p>
              </div>
              <div className="aspect-video w-full">
                <YouTubeFacade id={v.youtubeId} title={video?.title ?? `${title} video review`} />
              </div>
            </section>
          )}
        </div>

        {/* Sticky purchase panel */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border bg-card p-6 shadow-xl shadow-black/[0.04]">
            <div className="flex flex-wrap items-center gap-2">
              <FuelBadge fuel={v.fuel} condition={v.condition} className="bg-ink text-white" />
              {v.badge && <span className="inline-flex h-6 items-center rounded-full bg-brand/20 px-2.5 text-[11px] font-semibold text-amber-800">{v.badge}</span>}
              <span className="inline-flex h-6 items-center gap-1 rounded-full bg-emerald-50 px-2.5 text-[11px] font-semibold text-emerald-700">
                <span className="size-1.5 rounded-full bg-emerald-500" /> {c.inStock}
              </span>
            </div>
            <h1 className="mt-4 text-3xl sm:text-4xl">{title}</h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-4" /> {v.city} · {enumLabel(v.condition)}{km ? ` · ${km}` : ""}
            </p>

            <div className="mt-6 rounded-2xl bg-muted p-4">
              <p className="text-xs text-muted-foreground">{c.priceLabel}</p>
              <p className="font-mono text-3xl font-semibold tracking-tight"><Price rwf={v.priceRwf} /></p>
              {v.listPriceRwf && v.listPriceRwf > v.priceRwf && (
                <p className="mt-1 text-sm text-muted-foreground line-through"><Price rwf={v.listPriceRwf} /></p>
              )}
            </div>

            {/* Contact buttons: fixed to the bottom on mobile */}
            <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-2 border-t bg-background/90 p-3 pr-20 backdrop-blur-xl lg:static lg:mt-5 lg:grid-cols-1 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <a href={whatsappLink(waText)} target="_blank" rel="noopener" className="btn h-12 bg-[#25D366] text-white hover:brightness-105">
                <WhatsappIcon className="size-5" /> {c.whatsapp}
              </a>
              <a href={`tel:${site.phone}`} className="btn-dark h-12">
                <Phone className="size-4" /> <span className="lg:hidden">{c.call}</span><span className="hidden lg:inline">{formatPhone(site.phone)}</span>
              </a>
            </div>
            <div className="mt-3 grid gap-2">
              <Link href={paths.enquiry(lang, v.slug)} className="btn-ghost h-11">
                <Send className="size-4" /> {c.enquire}
              </Link>
              {v.exportable && (
                <Link href={paths.enquiry(lang, v.slug, "export")} className="btn-ghost h-11">{dict.home.exportEnquiry}</Link>
              )}
            </div>
            <div className="mt-4 flex justify-center">
              <SaveShare slug={v.slug} title={title} labels={c} />
            </div>
          </div>
          <p className="mt-4 flex items-start gap-2 px-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0 text-emerald-600" />
            Inspect the car in person in Kigali before you pay. Towing and mobile service available after purchase.
          </p>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-8 text-2xl sm:text-3xl">{c.similar}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => <VehicleCard key={s.id} v={s} lang={lang} viewLabel={dict.home.view} />)}
          </div>
        </section>
      )}
    </div>
  );
}
