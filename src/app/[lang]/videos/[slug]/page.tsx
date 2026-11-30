import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { VideoThumb } from "@/components/home/HomeSections";
import { Skeleton } from "@/components/ui/Section";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";
import { paths } from "@/lib/paths";
import { getVehicleByYoutubeId, getVideo, getVideos } from "@/lib/queries";
import { Price } from "@/components/currency/CurrencyProvider";
import { VehicleImage } from "@/components/vehicles/VehicleImage";
import { ArrowRight } from "lucide-react";
import { site } from "@/lib/site";
import { asStringArray } from "@/lib/utils";
import { youtubeEmbed, youtubeThumb, youtubeWatch } from "@/lib/youtube";

export async function generateMetadata({ params }: PageProps<"/[lang]/videos/[slug]">) {
  const { slug } = await params;
  const v = await getVideo(slug);
  if (!v) return {};
  return {
    title: v.title,
    description: v.description ?? undefined,
    openGraph: { images: [youtubeThumb(v.youtubeId)], type: "video.other" },
  };
}

export default function VideoPage({ params }: PageProps<"/[lang]/videos/[slug]">) {
  return (
    <div className="min-h-screen bg-navy text-white">
      <div className="container-page max-w-5xl py-8">
        <Suspense fallback={<Skeleton className="aspect-video bg-white/5" />}>
          <VideoDetail params={params} />
        </Suspense>
      </div>
    </div>
  );
}

async function VideoDetail({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang: l, slug } = await params;
  const lang: Locale = hasLocale(l) ? l : "en";
  const v = await getVideo(slug);
  if (!v) notFound();
  const [dict, all, car] = await Promise.all([getDictionary(lang), getVideos(undefined, 12), getVehicleByYoutubeId(v.youtubeId)]);
  const more = all.filter((x) => x.id !== v.id).slice(0, 3);
  const tags = asStringArray(v.tags);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: v.description ?? v.title,
    thumbnailUrl: youtubeThumb(v.youtubeId),
    uploadDate: v.publishedAt.toISOString(),
    embedUrl: youtubeEmbed(v.youtubeId),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* Embedded on our own page: keeps people on the site and helps SEO. */}
      <div className="aspect-video overflow-hidden rounded-3xl bg-black ring-1 ring-white/10">
        <iframe
          src={youtubeEmbed(v.youtubeId)}
          title={v.title}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
      <h1 className="mt-6">{v.title}</h1>
      <p className="mt-2 text-white/70">
        {v.publishedAt.toISOString().slice(0, 10)}
        {v.views != null && ` · ${v.views.toLocaleString("en-US")} views`}
        {tags.length > 0 && ` · ${tags.join(", ")}`}
      </p>
      {v.description && <p className="mt-4 max-w-3xl whitespace-pre-line">{v.description}</p>}
      {car && (
        <Link
          href={paths.car(lang, car.slug)}
          className="group mt-8 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3 pr-5 transition-colors hover:bg-white/[0.08]"
        >
          <VehicleImage photos={car.photos} alt="" className="aspect-[4/3] w-28 shrink-0 rounded-xl" sizes="112px" />
          <div className="min-w-0 flex-1">
            <p className="eyebrow text-brand">In stock now</p>
            <p className="mt-1 truncate text-lg font-semibold">{car.year} {car.make} {car.model}</p>
            <p className="font-mono text-white/70"><Price rwf={car.priceRwf} /></p>
          </div>
          <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <a href={youtubeWatch(v.youtubeId)} target="_blank" rel="noopener" className="btn-amber">{dict.videos.watchOnYoutube}</a>
        <a href={`${site.youtubeChannel}?sub_confirmation=1`} target="_blank" rel="noopener" className="btn-light">{dict.videos.subscribe}</a>
        <Link href={paths.quote(lang)} className="btn border border-white/15 text-white hover:bg-white/10">{dict.videos.requestQuote}</Link>
      </div>
      {more.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl">{dict.videos.moreVideos}</h2>
          <div className="snap-row -mx-4 flex gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0">
            {more.map((m) => <VideoThumb key={m.id} v={m} href={paths.video(lang, m.slug)} />)}
          </div>
        </section>
      )}
    </>
  );
}
