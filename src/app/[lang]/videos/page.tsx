import Link from "next/link";
import { Suspense } from "react";
import { VideoThumb } from "@/components/home/HomeSections";
import { InstagramIcon, TiktokIcon, YoutubeIcon } from "@/components/layout/SocialIcons";
import { PageHeader, Skeleton } from "@/components/ui/Section";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";
import { paths } from "@/lib/paths";
import { getVideos } from "@/lib/queries";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata = { title: "Videos – car reviews, deliveries, EVs" };

const TAGS = ["Review", "For sale", "SUV", "Hybrid", "EV", "Luxury", "Family", "Pickup"];

export default async function VideosPage({ params, searchParams }: PageProps<"/[lang]/videos">) {
  const { lang: l } = await params;
  const lang: Locale = hasLocale(l) ? l : "en";
  const dict = await getDictionary(lang);
  return (
    <div className="bg-navy text-white">
      <PageHeader title={dict.videos.title} intro={dict.home.videosIntro} tone="navy" />
      <div className="container-page pb-16">
        <Suspense fallback={<Skeleton className="h-64 bg-white/5" />}>
          <VideoGrid lang={lang} searchParams={searchParams} />
        </Suspense>
        <div className="mt-10 flex flex-wrap gap-3">
          <a href={site.socials.youtube} target="_blank" rel="noopener" className="btn bg-red-600 text-white hover:bg-red-500"><YoutubeIcon className="size-4" /> {dict.videos.subscribe}</a>
          <a href={site.socials.instagram} target="_blank" rel="noopener" className="btn border border-white/15 text-white hover:bg-white/10"><InstagramIcon className="size-4" /> Instagram</a>
          <a href={site.socials.tiktok} target="_blank" rel="noopener" className="btn border border-white/15 text-white hover:bg-white/10"><TiktokIcon className="size-4" /> TikTok</a>
          <Link href={paths.quote(lang)} className="btn-amber">{dict.home.quoteForVideo}</Link>
        </div>
      </div>
    </div>
  );
}

async function VideoGrid({ lang, searchParams }: { lang: Locale; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const tag = typeof sp.tag === "string" && TAGS.includes(sp.tag) ? sp.tag : undefined;
  const [dict, videos] = await Promise.all([getDictionary(lang), getVideos(tag)]);
  return (
    <>
      <nav className="snap-row flex gap-2 overflow-x-auto py-4" aria-label="Video filters">
        {[undefined, ...TAGS].map((t) => (
          <Link
            key={t ?? "all"}
            href={paths.videos(lang, t)}
            className={cn("chip shrink-0", t === tag ? "border-brand bg-brand text-ink hover:bg-brand" : "border-white/10 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white")}
          >
            {t ?? dict.videos.all}
          </Link>
        ))}
      </nav>
      {videos.length === 0 ? (
        <p className="py-10 text-white/70">{dict.videos.empty}</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => <VideoThumb key={v.id} v={v} href={paths.video(lang, v.slug)} />)}
        </div>
      )}
    </>
  );
}
