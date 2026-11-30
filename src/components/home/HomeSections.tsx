import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bus,
  CarFront,
  Clapperboard,
  Eye,
  Headset,
  KeyRound,
  Leaf,
  Mountain,
  Play,
  ReceiptText,
  Sparkles,
  Truck,
  Wallet,
  Wrench,
  Zap,
} from "lucide-react";
import type { BudgetBand, Offer, Video } from "@/generated/prisma/client";
import { InstagramIcon, TiktokIcon, YoutubeIcon } from "@/components/layout/SocialIcons";
import type { Dictionary } from "@/lib/i18n";
import { categoryFilters, paths } from "@/lib/paths";
import { site } from "@/lib/site";
import { youtubeThumb } from "@/lib/youtube";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS = {
  evs: Zap,
  new: Sparkles,
  used: CarFront,
  vans: Bus,
  suvs: Mountain,
  hybrids: Leaf,
  trucks: Truck,
  under10m: Wallet,
} as const;

/** Quick category buttons under the hero. */
export function CategoryChips({ lang, labels }: { lang: string; labels: Dictionary["categories"] }) {
  return (
    <nav aria-label="Categories" className="border-b bg-background">
      <div className="container-page snap-row flex gap-2 overflow-x-auto py-4 lg:justify-center">
        {(Object.keys(categoryFilters) as Array<keyof typeof categoryFilters>).map((key) => {
          const Icon = CATEGORY_ICONS[key];
          return (
            <Link key={key} href={paths.cars(lang, categoryFilters[key])} className="chip shrink-0">
              <Icon className={cn("size-4", key === "evs" ? "text-emerald-600" : key === "hybrids" ? "text-sky-600" : "text-muted-foreground")} />
              {labels[key]}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** Numbers from the live database (no invented stats). */
export function StatsBar({ items }: { items: Array<{ value: string; label: string }> }) {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-4">
      {items.map((s) => (
        <div key={s.label} className="bg-ink/60 px-4 py-4 backdrop-blur">
          <p className="font-mono text-2xl font-semibold tracking-tight text-white">{s.value}</p>
          <p className="mt-0.5 text-xs text-white/50">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

export function OfferBanner({ offer, label }: { offer: Offer; label: string }) {
  return (
    <section className="container-page pt-14 sm:pt-20">
      <div className="group relative isolate grid overflow-hidden rounded-3xl bg-ink text-white md:grid-cols-2">
        <div className="bg-grid absolute inset-0 -z-10 [mask-image:linear-gradient(to_right,black,transparent)]" />
        <div className="relative z-10 flex flex-col justify-center gap-4 p-8 sm:p-12">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-brand/15 px-3 py-1 text-xs font-semibold text-brand">
            <Sparkles className="size-3.5" /> {label}
          </span>
          <h2 className="text-3xl sm:text-4xl">{offer.title}</h2>
          <p className="max-w-md text-white/65">{offer.message}</p>
          <Link href={offer.buttonHref} className="btn-amber group/btn mt-2 w-fit">
            {offer.buttonLabel} <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" />
          </Link>
        </div>
        <div className="relative min-h-64 md:min-h-[380px]">
          {offer.photo && (
            <Image src={offer.photo} alt="" fill className="object-cover transition-transform duration-700 group-hover:scale-105" sizes="(max-width: 768px) 100vw, 50vw" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent md:bg-gradient-to-r" />
        </div>
      </div>
    </section>
  );
}

export function BudgetCards({
  lang,
  bands,
  labels,
}: {
  lang: string;
  bands: BudgetBand[];
  labels: Pick<Dictionary["home"], "browseDeals" | "newInStock">;
}) {
  const cards = [
    { label: labels.newInStock, sub: "Latest", href: paths.cars(lang, { sort: "newest" }), highlight: true },
    ...bands.map((b) => ({ label: b.label, sub: "RWF", href: paths.cars(lang, { max: b.maxRwf ?? undefined }), highlight: false })),
  ];
  return (
    <section className="container-page pt-14 sm:pt-20">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl sm:text-3xl">{labels.browseDeals}</h2>
      </div>
      <div className="snap-row -mx-4 flex gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 lg:grid-cols-7">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className={cn(
              "group flex w-36 shrink-0 flex-col justify-between gap-6 rounded-2xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5 sm:w-auto",
              c.highlight ? "border-ink bg-ink text-white" : "bg-card hover:border-foreground/20",
            )}
          >
            <span className={cn("grid size-9 place-items-center rounded-full", c.highlight ? "bg-brand text-ink" : "bg-muted")}>
              {c.highlight ? <Sparkles className="size-4" /> : <Wallet className="size-4" />}
            </span>
            <span>
              <span className="block font-semibold">{c.label}</span>
              <span className={cn("text-xs", c.highlight ? "text-white/50" : "text-muted-foreground")}>{c.sub}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function TrustStrip({ h }: { h: Dictionary["home"] }) {
  const items = [
    { Icon: Eye, t: h.trust1t, b: h.trust1b },
    { Icon: ReceiptText, t: h.trust2t, b: h.trust2b },
    { Icon: Headset, t: h.trust3t, b: h.trust3b },
  ];
  return (
    <section className="container-page pt-14 sm:pt-20">
      <div className="grid gap-px overflow-hidden rounded-3xl border bg-border md:grid-cols-3">
        {items.map(({ Icon, t, b }) => (
          <div key={t} className="flex gap-4 bg-card p-6 sm:p-8">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand/15 text-amber-700">
              <Icon className="size-5" />
            </span>
            <div>
              <h3 className="text-base">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{b}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ServicesSection({ lang, s }: { lang: string; s: Dictionary["services"] }) {
  const cards = [
    { k: s.buySell, Icon: KeyRound, accent: "bg-brand text-ink", glow: "from-brand/30", href: paths.cars(lang), link: paths.sell(lang) },
    { k: s.tow, Icon: Truck, accent: "bg-orange-400 text-ink", glow: "from-orange-400/30", href: paths.tow(lang), link: `${paths.tow(lang)}#areas` },
    { k: s.mobile, Icon: Wrench, accent: "bg-orange-400 text-ink", glow: "from-orange-400/30", href: paths.service(lang), link: `${paths.service(lang)}#services` },
    { k: s.content, Icon: Clapperboard, accent: "bg-white text-ink", glow: "from-white/20", href: paths.videos(lang), link: paths.quote(lang) },
  ];
  return (
    <section id="services" className="relative overflow-hidden bg-ink py-20 text-white sm:py-28">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      <div className="container-page relative">
        <div className="mb-12 max-w-2xl">
          <p className="eyebrow mb-3 text-brand">Alanii Autos</p>
          <h2>{s.title}</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ k, Icon, accent, glow, href, link }) => (
            <article
              key={k.title}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-white/20 hover:bg-white/[0.06]"
            >
              <div className={cn("pointer-events-none absolute -top-24 -right-24 size-56 rounded-full bg-gradient-to-br to-transparent opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100", glow)} />
              <span className={cn("grid size-12 place-items-center rounded-2xl", accent)}>
                <Icon className="size-5" />
              </span>
              <h3 className="mt-6 text-xl">{k.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-white/60">{k.body}</p>
              <div className="mt-6 flex items-center justify-between gap-3">
                <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-brand">
                  {k.cta} <ArrowUpRight className="size-4" />
                </Link>
                <Link href={link} className="text-xs text-white/45 hover:text-white">{k.link}</Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function VideoThumb({
  v,
  href,
  className,
  size = "md",
}: {
  v: Pick<Video, "youtubeId" | "title"> & { views?: number | null; tags?: unknown };
  href: string;
  className?: string;
  size?: "md" | "lg";
}) {
  return (
    <Link href={href} className={cn("group block w-72 shrink-0 sm:w-auto", className)}>
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink-3 ring-1 ring-white/10">
        <Image
          src={youtubeThumb(v.youtubeId)}
          alt=""
          fill
          unoptimized
          sizes="(max-width:640px) 80vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0" />
        <span className="absolute inset-0 grid place-items-center">
          <span
            className={cn(
              "grid place-items-center rounded-full bg-white/95 text-ink shadow-xl transition-transform duration-300 group-hover:scale-110",
              size === "lg" ? "size-16" : "size-12",
            )}
          >
            <Play className={cn("translate-x-px fill-current", size === "lg" ? "size-6" : "size-4")} />
          </span>
        </span>
        {v.views != null && (
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[11px] text-white backdrop-blur">
            <Eye className="size-3" /> {v.views.toLocaleString("en-US")}
          </span>
        )}
      </div>
      <p className={cn("mt-3 line-clamp-2 font-medium transition-colors group-hover:text-brand", size === "lg" && "text-lg")}>{v.title}</p>
    </Link>
  );
}

/** Content section on the home page: real videos from the YouTube channel. */
export function LatestVideos({ lang, videos, h }: { lang: string; videos: Video[]; h: Dictionary["home"] }) {
  const [first, ...rest] = videos;
  return (
    <section className="relative overflow-hidden bg-ink py-20 text-white sm:py-28">
      <div className="pointer-events-none absolute -top-48 left-1/2 size-[42rem] -translate-x-1/2 rounded-full bg-red-600/10 blur-3xl" />
      <div className="container-page relative">
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow mb-3 flex items-center gap-2 text-red-400">
              <YoutubeIcon className="size-4" /> {h.onCamera}
            </p>
            <h2>{h.latestVideos}</h2>
            <p className="mt-3 text-lg text-white/60">{h.videosIntro}</p>
          </div>
          <a href={site.socials.youtube} target="_blank" rel="noopener" className="btn shrink-0 bg-red-600 text-white hover:bg-red-500">
            <YoutubeIcon className="size-4" /> {h.subscribe}
          </a>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          {first && <VideoThumb v={first} href={paths.video(lang, first.slug)} size="lg" className="w-auto" />}
          <div className="snap-row -mx-4 flex gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0">
            {rest.slice(0, 4).map((v) => (
              <VideoThumb key={v.id} v={v} href={paths.video(lang, v.slug)} />
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href={paths.videos(lang)} className="btn-light">{h.viewMoreVideos} <ArrowRight className="size-4" /></Link>
          <Link href={paths.quote(lang)} className="btn border border-white/15 text-white hover:bg-white/10">{h.quoteForVideo}</Link>
        </div>
      </div>
    </section>
  );
}

export function SocialFollow({ h }: { h: Dictionary["home"] }) {
  const cards = [
    { href: site.socials.youtube, name: "YouTube", handle: "@AlaniiAutosOfficial", Icon: YoutubeIcon, cls: "bg-red-600 text-white", cta: h.subscribe },
    { href: site.socials.instagram, name: "Instagram", handle: site.handle, Icon: InstagramIcon, cls: "bg-gradient-to-br from-amber-400 via-pink-500 to-purple-600 text-white", cta: h.follow },
    { href: site.socials.tiktok, name: "TikTok", handle: site.handle, Icon: TiktokIcon, cls: "bg-ink text-white", cta: h.follow },
  ];
  return (
    <section className="container-page pt-14 sm:pt-20">
      <div className="grid items-center gap-8 rounded-3xl border bg-card p-6 sm:p-10 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h2 className="text-2xl sm:text-3xl">{h.followTitle}</h2>
          <p className="mt-2 text-muted-foreground">{h.followSub}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {cards.map(({ href, name, handle, Icon, cls, cta }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener"
              className="group flex items-center gap-3 rounded-2xl border p-3 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5 sm:flex-col sm:items-start sm:p-4"
            >
              <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", cls)}>
                <Icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{name}</span>
                <span className="block truncate text-xs text-muted-foreground">{handle}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold group-hover:text-amber-600">
                {cta} <ArrowUpRight className="size-3.5" />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

