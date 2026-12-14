/**
 * Showcase seed data.
 *
 * Vehicles and videos come from the Alanii Autos YouTube channel
 * (youtube.com/@AlaniiAutosOfficial): titles, prices and specs are taken from
 * the video descriptions. Listing photos are openly licensed reference photos of
 * the same model/generation (see public/cars/credits-*.json) until the team
 * uploads its own. Trucks and BYD EVs are DEMO entries so those sections render.
 * EV stations are DEMO locations.
 *
 * Run: npm run db:seed
 */
import { config } from "dotenv";
config({ path: [".env.local", ".env"], quiet: true });
import { existsSync } from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** Local reference photos that exist in public/cars/<slug>/ (1.jpg, 2.jpg, 3.jpg). */
function photosFor(slug: string) {
  return [1, 2, 3, 4]
    .map((n) => `/cars/${slug}/${n}.jpg`)
    .filter((p) => existsSync(path.join(process.cwd(), "public", p)));
}

type V = Parameters<typeof db.vehicle.create>[0]["data"];
type Seed = Omit<V, "slug" | "photos"> & { slug?: string };

const vehicles: Seed[] = [
  // ---- Real stock (from YouTube reviews) ----
  {
    make: "Mercedes-Benz", model: "E300e", year: 2019, priceRwf: 49_000_000,
    condition: "USED", fuel: "HYBRID", transmission: "AUTOMATIC", bodyType: "SEDAN",
    engine: "2.0L turbo + electric (320 hp, 700 Nm)", drive: "RWD", seats: 5,
    youtubeId: "CJiIzt2Ikag", featured: true, badge: "Plug-in hybrid",
    description: "Plug-in hybrid executive sedan. 9G-Tronic automatic, 0–100 km/h in about 5.9 s, 30–50 km of electric range, MBUX with ambient lighting.",
  },
  {
    make: "Mercedes-Benz", model: "C200", year: 2015, priceRwf: 40_000_000,
    condition: "USED", fuel: "PETROL", transmission: "AUTOMATIC", bodyType: "SEDAN",
    mileageKm: 61_120, engine: "Turbo petrol, 7-speed automatic", drive: "RWD", seats: 5,
    youtubeId: "RhtsICbXzRI", featured: true,
    description: "Clean C200 with a turbocharged petrol engine, rear-wheel drive and a smooth 7-speed automatic. Well maintained, low mileage. Price negotiable.",
  },
  {
    make: "Audi", model: "A6 3.0 TFSI quattro", year: 2012, priceRwf: 20_000_000,
    condition: "USED", fuel: "PETROL", transmission: "AUTOMATIC", bodyType: "SEDAN",
    engine: "3.0L V6 TFSI supercharged (310 hp, 440 Nm)", drive: "AWD", seats: 5,
    youtubeId: "jytLFxLWAsQ", featured: true, slug: "audi-a6-2012",
    description: "German luxury, power and comfort: supercharged 3.0 V6, quattro all-wheel drive, automatic gearbox and 19\" wheels.",
  },
  {
    make: "Hyundai", model: "Kona Electric", year: 2019, priceRwf: 21_500_000,
    condition: "USED", fuel: "ELECTRIC", transmission: "AUTOMATIC", bodyType: "SUV",
    engine: "Electric motor, 204 hp", drive: "FWD", seats: 5,
    youtubeId: "Mpv0vGo1wJ0", featured: true,
    description: "Fully electric compact SUV in excellent condition. 204 hp, front-wheel drive. Zero fuel costs around Kigali.",
  },
  {
    make: "Kia", model: "Sorento", year: 2015, priceRwf: 24_000_000,
    condition: "USED", fuel: "DIESEL", transmission: "AUTOMATIC", bodyType: "SUV",
    drive: "4WD", seats: 7, colour: "Black", youtubeId: "sxZzlErW6BE", featured: true,
    badge: "2 in stock",
    description: "A perfect 7-seater for families and long trips. Diesel, 4WD, automatic. Two units in stock.",
  },
  {
    make: "Kia", model: "Carnival", year: 2016, priceRwf: 27_000_000,
    condition: "USED", fuel: "DIESEL", transmission: "AUTOMATIC", bodyType: "VAN",
    mileageKm: 78_638, engine: "2.2L CRDi turbo diesel (200 hp)", seats: 8,
    youtubeId: "NPzPmNyjK7s",
    description: "The family MPV: 8 seats, strong 2.2 CRDi diesel and a well-maintained interior. Great for daily use, long trips and family travel.",
  },
  {
    make: "SsangYong", model: "Rexton Sports", year: 2018, priceRwf: 35_000_000,
    condition: "USED", fuel: "DIESEL", transmission: "AUTOMATIC", bodyType: "PICKUP",
    engine: "2.2L turbo diesel (~178 hp, ~400 Nm)", drive: "4x4", seats: 5,
    youtubeId: "QXAfTd3WN4w",
    description: "Double-cab pickup with a 2.2 turbo diesel. Tows up to ~3,000 kg, ~1,000 kg payload, spacious and modern inside. Price negotiable.",
  },
  {
    make: "Mercedes-Benz", model: "S400 Hybrid", year: 2010, priceRwf: 26_500_000,
    condition: "USED", fuel: "HYBRID", transmission: "AUTOMATIC", bodyType: "SEDAN",
    seats: 5, youtubeId: "0r2JjHOUP78",
    description: "Flagship S-Class comfort with hybrid efficiency. Price negotiable.",
  },
  {
    make: "Toyota", model: "RAV4 Hybrid", year: 2016, priceRwf: 31_000_000,
    condition: "USED", fuel: "HYBRID", transmission: "AUTOMATIC", bodyType: "SUV",
    drive: "AWD", seats: 5, youtubeId: "_9y8MPs3Apw",
    description: "Toyota reliability with hybrid fuel savings in a practical SUV.",
  },
  {
    make: "Kia", model: "Sorento", year: 2013, priceRwf: 17_000_000,
    condition: "USED", fuel: "DIESEL", transmission: "AUTOMATIC", bodyType: "SUV",
    seats: 7, colour: "Dark grey, silver or black", youtubeId: "HAmpHUvrs7c",
    badge: "5 in stock",
    description: "Late 2013 Sorento upgraded with the 2014 body kit. Strong, spacious and reliable for family or business. Five units available in dark grey, silver and black.",
  },
  {
    make: "Toyota", model: "RAV4", year: 2008, priceRwf: 16_000_000,
    condition: "USED", fuel: "PETROL", transmission: "AUTOMATIC", bodyType: "SUV",
    engine: "2.0L VVT-i petrol", seats: 5, youtubeId: "nBlwi0brVs8",
    description: "Strong, reliable and comfortable. Fuel efficient, clean inside and out, ideal for city and up-country roads.",
  },
  {
    make: "Hyundai", model: "Grandeur", year: 2014, priceRwf: 15_000_000,
    condition: "USED", fuel: "PETROL", transmission: "AUTOMATIC", bodyType: "SEDAN",
    seats: 5, youtubeId: "8XQE0fEyQ-M",
    description: "Spacious executive sedan with a smooth ride and a well-equipped cabin.",
  },
  {
    make: "Kia", model: "K5 Hybrid", year: 2016, priceRwf: 15_500_000,
    condition: "USED", fuel: "HYBRID", transmission: "AUTOMATIC", bodyType: "SEDAN",
    seats: 5, youtubeId: "SiKEy2T8J1k",
    description: "Stylish mid-size hybrid sedan: low running costs and a comfortable cabin.",
  },
  {
    make: "Hyundai", model: "Tucson", year: 2011, priceRwf: 13_500_000,
    condition: "USED", fuel: "DIESEL", transmission: "AUTOMATIC", bodyType: "SUV",
    mileageKm: 91_617, engine: "CRDi diesel", seats: 5, youtubeId: "BEIz32COyKE",
    description: "Clean condition, ready for inspection in Kigali.",
  },
  {
    make: "Hyundai", model: "Sonata Hybrid", year: 2013, priceRwf: 12_000_000,
    condition: "USED", fuel: "HYBRID", transmission: "AUTOMATIC", bodyType: "SEDAN",
    seats: 5, youtubeId: "TopVxV41Xhs", badge: "1 in stock",
    description: "Good condition, clean inside and out, perfect for daily driving.",
  },
  {
    make: "Toyota", model: "Prius", year: 2013, priceRwf: 12_000_000,
    condition: "USED", fuel: "HYBRID", transmission: "AUTOMATIC", bodyType: "HATCHBACK",
    seats: 5, youtubeId: "rtqeAp3v5m4",
    description: "The original fuel-saver. Very low running costs. Price negotiable.",
  },
  {
    make: "Toyota", model: "Corolla Verso", year: 2001, priceRwf: 10_000_000,
    condition: "USED", fuel: "DIESEL", transmission: "MANUAL", bodyType: "VAN",
    engine: "2.0 D-4D turbo diesel (116 hp)", seats: 5, youtubeId: "f06JeFrr90E",
    description: "Left-hand drive, manual. Uses 5–6 L per 100 km. Price negotiable.",
  },

  // ---- DEMO entries (replace from /admin) ----
  {
    make: "BYD", model: "Seal", year: 2024, priceRwf: 52_000_000, listPriceRwf: 56_000_000,
    condition: "NEW", fuel: "ELECTRIC", transmission: "AUTOMATIC", bodyType: "SEDAN",
    mileageKm: 0, seats: 5, badge: "Demo listing",
  },
  {
    make: "BYD", model: "Atto 3", year: 2024, priceRwf: 36_000_000, listPriceRwf: 38_500_000,
    condition: "NEW", fuel: "ELECTRIC", transmission: "AUTOMATIC", bodyType: "SUV",
    mileageKm: 0, seats: 5, badge: "Demo listing",
  },
  {
    make: "Sinotruk", model: "HOWO 371 Tipper", year: 2020, priceRwf: 55_000_000,
    condition: "USED", fuel: "DIESEL", transmission: "MANUAL", bodyType: "TRUCK",
    mileageKm: 45_000, engine: "371 hp", exportable: true, badge: "Demo listing",
  },
  {
    make: "Isuzu", model: "FVR", year: 2018, priceRwf: 42_000_000,
    condition: "USED", fuel: "DIESEL", transmission: "MANUAL", bodyType: "TRUCK",
    mileageKm: 98_000, exportable: true, badge: "Demo listing",
  },
];

/** Every video on the channel at the time of writing (newest first). */
const videos: Array<{ id: string; title: string; date: string; views?: number; tags: string[] }> = [
  { id: "jytLFxLWAsQ", title: "2012 Audi A6 3.0 TFSI quattro – for sale", date: "2026-10-01", views: 117, tags: ["For sale", "Luxury"] },
  { id: "Mpv0vGo1wJ0", title: "2019 Hyundai Kona EV review", date: "2026-09-11", views: 69, tags: ["Review", "EV"] },
  { id: "NPzPmNyjK7s", title: "Kia Carnival 2016 – 8-seater family MPV", date: "2026-02-15", views: 287, tags: ["Review", "Family"] },
  { id: "BEIz32COyKE", title: "Hyundai Tucson 2011 – for sale", date: "2026-02-11", views: 10, tags: ["For sale", "SUV"] },
  { id: "RhtsICbXzRI", title: "Mercedes-Benz C200 2015 – for sale in Kigali", date: "2026-02-10", views: 43, tags: ["For sale", "Luxury"] },
  { id: "HAmpHUvrs7c", title: "Kia Sorento late 2013 (2014 body kit) review", date: "2026-01-31", views: 60, tags: ["Review", "SUV"] },
  { id: "TopVxV41Xhs", title: "Hyundai Sonata 2013 Hybrid review", date: "2026-01-30", views: 17, tags: ["Review", "Hybrid"] },
  { id: "M8Y0Yre2MwU", title: "Kia Sorento 2011 review", date: "2026-01-29", views: 22, tags: ["Review", "SUV"] },
  { id: "nBlwi0brVs8", title: "2008 Toyota RAV4 2.0L petrol – for sale", date: "2026-01-27", views: 15, tags: ["For sale", "SUV"] },
  { id: "sxZzlErW6BE", title: "2015 Kia Sorento: the perfect 7-seater for families", date: "2026-01-21", views: 21, tags: ["Review", "Family"] },
  { id: "QXAfTd3WN4w", title: "2018 SsangYong Rexton Sports review", date: "2026-01-20", views: 171, tags: ["Review", "Pickup"] },
  { id: "f06JeFrr90E", title: "Toyota Corolla Verso 2001 review", date: "2026-01-15", views: 46, tags: ["Review"] },
  { id: "6FNY-3WMYkY", title: "Kia Sorento 2015 – walkaround", date: "2025-11-12", views: 37, tags: ["Review", "SUV"] },
  { id: "xvvLVgTnm4k", title: "Kia Sorento 2015 review", date: "2025-09-01", views: 26, tags: ["Review", "SUV"] },
  { id: "CJiIzt2Ikag", title: "Mercedes-Benz E300e plug-in hybrid review", date: "2025-08-29", views: 77, tags: ["Review", "Hybrid", "Luxury"] },
  { id: "8XQE0fEyQ-M", title: "Hyundai Grandeur 2014", date: "2025-08-27", views: 128, tags: ["Review"] },
  { id: "zKS1Hbo1UOg", title: "Kia Sorento 2014 – video review", date: "2025-07-26", views: 85, tags: ["Review", "SUV"] },
  { id: "pBLgF6hW5jw", title: "Toyota Noah 2017 Hybrid review", date: "2025-07-24", views: 1087, tags: ["Review", "Hybrid", "Family"] },
  { id: "t-eT4Ptzy7o", title: "Toyota Corolla Cross 2024 review", date: "2025-07-21", views: 30, tags: ["Review", "SUV"] },
  { id: "tz3s_mGzjv4", title: "Toyota Starlet Cross 2024 review", date: "2025-07-20", views: 121, tags: ["Review"] },
  { id: "rtqeAp3v5m4", title: "Toyota Prius 2013 review", date: "2025-06-20", views: 31, tags: ["Review", "Hybrid"] },
  { id: "eMuJJ-FvG5A", title: "Hyundai Starex 2009 review", date: "2025-06-18", views: 246, tags: ["Review", "Van"] },
  { id: "SiKEy2T8J1k", title: "Kia K5 Hybrid 2016", date: "2025-06-16", views: 23, tags: ["Review", "Hybrid"] },
  { id: "0r2JjHOUP78", title: "Mercedes-Benz S400 Hybrid (2010)", date: "2025-06-12", tags: ["Review", "Luxury"] },
  { id: "c3jODk-AZ6s", title: "Mercedes-Benz C250 review", date: "2025-06-10", views: 21, tags: ["Review", "Luxury"] },
  { id: "wizPZzYbWlE", title: "Kia K7 Hybrid 2016", date: "2025-06-09", views: 26, tags: ["Review", "Hybrid"] },
  { id: "_9y8MPs3Apw", title: "Toyota RAV4 2016 Hybrid", date: "2025-06-06", views: 23, tags: ["Review", "Hybrid"] },
  { id: "umfsOUQSxd8", title: "Kia Sorento Hybrid 2022", date: "2025-06-05", views: 6, tags: ["Review", "Hybrid"] },
  { id: "LBt797l7n_U", title: "Kia Sorento 2014 – now available", date: "2025-06-01", views: 8, tags: ["For sale", "SUV"] },
  { id: "ZRgy2yXMbco", title: "Sobanukirwa Kia Sorento 2010 kugeza 2015", date: "2025-05-28", views: 27, tags: ["Explainer", "Kinyarwanda"] },
];

async function main() {
  // The seed replaces ALL data (including customer requests). Refuse on a
  // database that already has real leads unless explicitly forced.
  const leads = await db.lead.count();
  if (leads > 0 && process.env.SEED_FORCE !== "1") {
    console.error(`Refusing to seed: the database has ${leads} customer request(s). Set SEED_FORCE=1 to wipe it anyway.`);
    process.exit(1);
  }
  await db.$transaction([
    db.lead.deleteMany(),
    db.vehicle.deleteMany(),
    db.offer.deleteMany(),
    db.budgetBand.deleteMany(),
    db.video.deleteMany(),
    db.mobileService.deleteMany(),
    db.towArea.deleteMany(),
    db.evStation.deleteMany(),
  ]);

  // Insert oldest-first so "newest" ordering shows the real stock first.
  const now = Date.now();
  for (const [i, { slug, ...v }] of [...vehicles].reverse().entries()) {
    const s = slug ?? slugify(`${v.make} ${v.model} ${v.year}`);
    await db.vehicle.create({
      data: { ...v, slug: s, photos: photosFor(s), createdAt: new Date(now - (vehicles.length - i) * 3_600_000) },
    });
  }

  await db.budgetBand.createMany({
    data: [
      { label: "Under 15M", maxRwf: 15_000_000, sort: 0 },
      { label: "Under 20M", maxRwf: 20_000_000, sort: 1 },
      { label: "Under 25M", maxRwf: 25_000_000, sort: 2 },
      { label: "Under 30M", maxRwf: 30_000_000, sort: 3 },
      { label: "Under 40M", maxRwf: 40_000_000, sort: 4 },
      { label: "Open budget", maxRwf: null, sort: 5 },
    ],
  });

  await db.offer.create({
    data: {
      title: "Kia Sorento 2013: 5 units at RWF 17M",
      message: "Late 2013 Sorento with the 2014 body kit. 7 seats, diesel, in dark grey, silver and black. Book a viewing in Kigali this week.",
      buttonLabel: "See the Sorento",
      buttonHref: "/en/cars/kia-sorento-2013",
      photo: photosFor("kia-sorento-2013")[0] ?? null,
    },
  });

  await db.video.createMany({
    data: videos.map((v) => ({
      youtubeId: v.id,
      slug: slugify(v.title),
      title: v.title,
      tags: v.tags,
      views: v.views ?? null,
      publishedAt: new Date(`${v.date}T12:00:00Z`),
    })),
  });

  await db.mobileService.createMany({
    data: [
      { name: "Mobile car wash", description: "Exterior and interior wash at your home or office", fromPriceRwf: 10_000, sort: 0 },
      { name: "Oil change", description: "Oil + filter at your home or office", fromPriceRwf: 35_000, sort: 1 },
      { name: "Battery", description: "Test, jump-start or replace", fromPriceRwf: 15_000, sort: 2 },
      { name: "Diagnostics", description: "OBD scan and report", fromPriceRwf: 20_000, sort: 3 },
      { name: "Tyres", description: "Puncture repair, swap, pressure check", fromPriceRwf: 10_000, sort: 4 },
    ],
  });

  await db.towArea.createMany({
    data: [
      { name: "Kigali city", fromPriceRwf: 40_000, note: "Arrival in ~30 min", sort: 0 },
      { name: "Kigali outskirts", fromPriceRwf: 60_000, sort: 1 },
      { name: "Upcountry", fromPriceRwf: 1_500, note: "per km, call for a quote", sort: 2 },
    ],
  });

  // DEMO stations near Kigali – not real locations.
  await db.evStation.createMany({
    data: [
      { name: "Demo station – Kimihurura", address: "Kimihurura, Kigali", lat: -1.952, lng: 30.09, connectors: ["CCS2", "Type 2"], speed: "DC_FAST", powerKw: 60, plugs: 4, hours: "24h", open24h: true, status: "APPROVED" },
      { name: "Demo station – Kacyiru", address: "Kacyiru, Kigali", lat: -1.938, lng: 30.072, connectors: ["GB/T", "CCS2"], speed: "DC_FAST", powerKw: 120, plugs: 2, hours: "06:00–22:00", status: "APPROVED" },
      { name: "Demo station – Nyarutarama", address: "Nyarutarama, Kigali", lat: -1.933, lng: 30.103, connectors: ["Type 2"], speed: "AC", powerKw: 22, plugs: 4, hours: "24h", open24h: true, status: "APPROVED" },
      { name: "Demo station – Kicukiro", address: "Kicukiro, Kigali", lat: -1.986, lng: 30.103, connectors: ["GB/T"], speed: "AC", powerKw: 7, plugs: 2, hours: "08:00–20:00", status: "APPROVED" },
      { name: "Demo station – pending review", address: "Remera, Kigali", lat: -1.956, lng: 30.112, connectors: ["CCS2"], speed: "DC_FAST", plugs: 1, hours: "24h", status: "PENDING", contact: "Example EV Co" },
    ],
  });

  const withPhotos = (await db.vehicle.findMany()).filter((v) => (v.photos as string[]).length).length;
  console.log(`Seeded ${vehicles.length} vehicles (${withPhotos} with photos), ${videos.length} videos, services, tow areas, stations.`);
}

main().finally(() => db.$disconnect());
