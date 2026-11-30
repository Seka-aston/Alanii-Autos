import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { toOrderBy, toWhere, type VehicleFilters } from "@/lib/vehicle-filters";

// Public, cacheable reads. Admin mutations call `updateTag(<tag>)`
// (see src/actions/admin.ts) so edits show up immediately.
export const tags = {
  vehicles: "vehicles",
  offers: "offers",
  budgets: "budgets",
  videos: "videos",
  stations: "stations",
  services: "services",
} as const;

const available = { status: { not: "SOLD" as const } };

export async function getHeroVehicles() {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.vehicles);
  const featured = await db.vehicle.findMany({
    where: { ...available, featured: true },
    orderBy: { updatedAt: "desc" },
    take: 5,
  });
  if (featured.length) return featured;
  return db.vehicle.findMany({ where: available, orderBy: { createdAt: "desc" }, take: 5 });
}

export async function getLatestVehicles(take = 6) {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.vehicles);
  return db.vehicle.findMany({ where: available, orderBy: { createdAt: "desc" }, take });
}

export async function getEvDeals(take = 3) {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.vehicles);
  return db.vehicle.findMany({
    where: { ...available, fuel: "ELECTRIC" },
    orderBy: [{ badge: "desc" }, { createdAt: "desc" }],
    take,
  });
}

export async function getTrucks(take = 3) {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.vehicles);
  return db.vehicle.findMany({
    where: { ...available, bodyType: "TRUCK" },
    orderBy: { createdAt: "desc" },
    take,
  });
}

export async function searchVehicles(filters: VehicleFilters) {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.vehicles);
  const where = toWhere(filters);
  const [items, total] = await Promise.all([
    db.vehicle.findMany({ where, orderBy: toOrderBy(filters), take: 48 }),
    db.vehicle.count({ where }),
  ]);
  return { items, total };
}

export async function getMakes() {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.vehicles);
  const rows = await db.vehicle.findMany({ distinct: ["make"], select: { make: true }, orderBy: { make: "asc" } });
  return rows.map((r) => r.make);
}

export async function getVehicle(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.vehicles, `vehicle:${slug}`);
  return db.vehicle.findUnique({ where: { slug } });
}

export async function getSimilarVehicles(v: { id: string; bodyType: string; priceRwf: number }) {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.vehicles);
  return db.vehicle.findMany({
    where: {
      ...available,
      id: { not: v.id },
      OR: [
        { bodyType: v.bodyType as never },
        { priceRwf: { gte: Math.round(v.priceRwf * 0.7), lte: Math.round(v.priceRwf * 1.3) } },
      ],
    },
    take: 3,
  });
}

export async function getActiveOffer() {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.offers);
  return db.offer.findFirst({
    where: { active: true, OR: [{ endsAt: null }, { endsAt: { gt: new Date() } }] },
    orderBy: { createdAt: "desc" },
  });
}

export async function getBudgetBands() {
  "use cache";
  cacheLife("days");
  cacheTag(tags.budgets);
  return db.budgetBand.findMany({ orderBy: { sort: "asc" } });
}

export async function getVideos(tag?: string, take = 60) {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.videos);
  const all = await db.video.findMany({ orderBy: { publishedAt: "desc" }, take: 200 });
  const filtered = tag
    ? all.filter((v) => Array.isArray(v.tags) && (v.tags as string[]).includes(tag))
    : all;
  return filtered.slice(0, take);
}

export async function getVideo(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.videos);
  return db.video.findUnique({ where: { slug } });
}

export async function getMobileServices() {
  "use cache";
  cacheLife("days");
  cacheTag(tags.services);
  return db.mobileService.findMany({ where: { active: true }, orderBy: { sort: "asc" } });
}

export async function getTowAreas() {
  "use cache";
  cacheLife("days");
  cacheTag(tags.services);
  return db.towArea.findMany({ orderBy: { sort: "asc" } });
}

export async function getApprovedStations() {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.stations);
  return db.evStation.findMany({ where: { status: "APPROVED" }, orderBy: { name: "asc" } });
}

/** Live counts for the home page stats bar. */
export async function getStats() {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.vehicles, tags.videos);
  const [vehicles, videos] = await Promise.all([
    db.vehicle.count({ where: available }),
    db.video.count(),
  ]);
  return { vehicles, videos };
}

export async function getVideoByYoutubeId(youtubeId: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.videos);
  return db.video.findUnique({ where: { youtubeId } });
}

export async function getVehicleByYoutubeId(youtubeId: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.vehicles);
  return db.vehicle.findFirst({ where: { ...available, youtubeId } });
}
