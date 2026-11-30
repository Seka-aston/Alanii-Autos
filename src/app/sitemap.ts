import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import { getLatestVehicles, getVideos } from "@/lib/queries";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [vehicles, videos] = await Promise.all([getLatestVehicles(500), getVideos(undefined, 500)]);
  const staticPaths = ["", "/cars", "/cars?type=trucks", "/sell", "/tow", "/mobile-service", "/videos", "/quote", "/ev-map", "/about", "/contact", "/faq"];
  return locales.flatMap((l) => [
    ...staticPaths.map((p) => ({ url: `${site.url}/${l}${p}`, changeFrequency: "weekly" as const })),
    ...vehicles.map((v) => ({ url: `${site.url}/${l}/cars/${v.slug}`, lastModified: v.updatedAt })),
    ...videos.map((v) => ({ url: `${site.url}/${l}/videos/${v.slug}`, lastModified: v.publishedAt })),
  ]);
}
