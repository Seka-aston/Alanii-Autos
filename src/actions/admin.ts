"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, createSession, destroySession, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { tags } from "@/lib/queries";
import { parseYouTubeId } from "@/lib/youtube";
import { notifyTeam, type ChannelResult } from "@/lib/notify";
import { isOwnPhotoUrl } from "@/lib/uploads";
import { slugify } from "@/lib/utils";
import { BodyType, Condition, Fuel, LeadStatus, StationStatus, Transmission, VehicleStatus } from "@/generated/prisma/enums";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const optStr = (fd: FormData, k: string) => str(fd, k) || null;
const int = (fd: FormData, k: string) => {
  const n = parseInt(str(fd, k).replace(/[^\d]/g, ""), 10);
  return Number.isFinite(n) ? n : null;
};
const oneOf = <T extends string>(v: string, all: Record<string, T>, fallback: T): T =>
  (Object.values(all) as string[]).includes(v) ? (v as T) : fallback;

// ---------- Auth ----------

export async function login(_: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  if (!checkPassword(str(fd, "password"))) return { error: "Wrong password" };
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

// ---------- Leads ----------

export async function setLeadStatus(fd: FormData) {
  await requireAdmin();
  const status = oneOf(str(fd, "status"), LeadStatus, "NEW");
  await db.lead.update({ where: { id: str(fd, "id") }, data: { status } });
  revalidatePath("/admin");
}

export async function saveLeadNotes(fd: FormData) {
  await requireAdmin();
  await db.lead.update({ where: { id: str(fd, "id") }, data: { notes: optStr(fd, "notes") } });
  revalidatePath("/admin");
}

// ---------- Vehicles ----------

export async function saveVehicle(fd: FormData) {
  await requireAdmin();
  const id = optStr(fd, "id");
  const make = str(fd, "make");
  const model = str(fd, "model");
  const year = int(fd, "year") ?? new Date().getFullYear();
  const bodyType = oneOf(str(fd, "bodyType"), BodyType, "SEDAN");
  const data = {
    make,
    model,
    year,
    slug: optStr(fd, "slug") ?? slugify(`${make} ${model} ${year}-${Date.now().toString(36)}`),
    priceRwf: int(fd, "priceRwf") ?? 0,
    listPriceRwf: int(fd, "listPriceRwf"),
    condition: oneOf(str(fd, "condition"), Condition, "USED"),
    fuel: oneOf(str(fd, "fuel"), Fuel, "PETROL"),
    transmission: oneOf(str(fd, "transmission"), Transmission, "AUTOMATIC"),
    bodyType,
    mileageKm: int(fd, "mileageKm"),
    city: str(fd, "city") || "Kigali",
    engine: optStr(fd, "engine"),
    colour: optStr(fd, "colour"),
    seats: int(fd, "seats"),
    drive: optStr(fd, "drive"),
    description: optStr(fd, "description"),
    // Uploaded from the browser to Vercel Blob (PhotoUploader); seed cars use /cars/… files.
    photos: fd.getAll("photos").filter((u): u is string => typeof u === "string" && isOwnPhotoUrl(u, "vehicles")).slice(0, 12),
    badge: optStr(fd, "badge"),
    youtubeId: parseYouTubeId(str(fd, "youtube")),
    featured: fd.get("featured") === "on",
    exportable: fd.get("exportable") === "on" || bodyType === "TRUCK",
    status: oneOf(str(fd, "status"), VehicleStatus, "AVAILABLE"),
  };
  if (id) await db.vehicle.update({ where: { id }, data });
  else await db.vehicle.create({ data });
  updateTag(tags.vehicles);
  redirect("/admin/vehicles");
}

export async function deleteVehicle(fd: FormData) {
  await requireAdmin();
  await db.vehicle.delete({ where: { id: str(fd, "id") } });
  updateTag(tags.vehicles);
  revalidatePath("/admin/vehicles");
}

// ---------- Videos: paste a YouTube link, the page builds itself ----------

export async function addVideo(_: { error?: string }, fd: FormData) {
  await requireAdmin();
  const youtubeId = parseYouTubeId(str(fd, "url"));
  if (!youtubeId) return { error: "That doesn't look like a YouTube link." };
  const title = str(fd, "title");
  if (!title) return { error: "Title is required." };
  await db.video.create({
    data: {
      youtubeId,
      title,
      slug: `${slugify(title)}-${youtubeId.slice(0, 4).toLowerCase()}`,
      description: optStr(fd, "description"),
      tags: fd.getAll("tags").map(String),
    },
  });
  updateTag(tags.videos);
  revalidatePath("/admin/videos");
  return {};
}

export async function deleteVideo(fd: FormData) {
  await requireAdmin();
  await db.video.delete({ where: { id: str(fd, "id") } });
  updateTag(tags.videos);
  revalidatePath("/admin/videos");
}

// ---------- EV stations ----------

export async function setStationStatus(fd: FormData) {
  await requireAdmin();
  const status = oneOf(str(fd, "status"), StationStatus, "PENDING");
  await db.evStation.update({ where: { id: str(fd, "id") }, data: { status } });
  updateTag(tags.stations);
  revalidatePath("/admin/stations");
}

export async function deleteStation(fd: FormData) {
  await requireAdmin();
  await db.evStation.delete({ where: { id: str(fd, "id") } });
  updateTag(tags.stations);
  revalidatePath("/admin/stations");
}

// ---------- Home page: offer + budget bands ----------

export async function saveOffer(fd: FormData) {
  await requireAdmin();
  const id = optStr(fd, "id");
  const endsAt = str(fd, "endsAt");
  const data = {
    title: str(fd, "title"),
    message: str(fd, "message"),
    photo: optStr(fd, "photo"),
    buttonLabel: str(fd, "buttonLabel") || "See offer",
    buttonHref: str(fd, "buttonHref") || "/en/cars",
    endsAt: endsAt ? new Date(endsAt) : null,
    active: fd.get("active") === "on",
  };
  if (id) await db.offer.update({ where: { id }, data });
  else await db.offer.create({ data });
  updateTag(tags.offers);
  revalidatePath("/admin/homepage");
}

export async function saveBudgetBands(fd: FormData) {
  await requireAdmin();
  const labels = fd.getAll("label").map(String);
  const maxes = fd.getAll("maxRwf").map(String);
  const rows = labels
    .map((label, i) => ({ label: label.trim(), maxRwf: maxes[i] ? parseInt(maxes[i], 10) || null : null, sort: i }))
    .filter((r) => r.label);
  await db.$transaction([db.budgetBand.deleteMany(), db.budgetBand.createMany({ data: rows })]);
  updateTag(tags.budgets);
  revalidatePath("/admin/homepage");
}

// ---------- Services + tow areas ----------

export async function saveMobileService(fd: FormData) {
  await requireAdmin();
  const id = optStr(fd, "id");
  const data = {
    name: str(fd, "name"),
    description: optStr(fd, "description"),
    fromPriceRwf: int(fd, "fromPriceRwf"),
    sort: int(fd, "sort") ?? 0,
    active: fd.get("active") === "on",
  };
  if (id) await db.mobileService.update({ where: { id }, data });
  else await db.mobileService.create({ data });
  updateTag(tags.services);
  revalidatePath("/admin/services");
}

export async function saveTowArea(fd: FormData) {
  await requireAdmin();
  const id = optStr(fd, "id");
  const data = { name: str(fd, "name"), fromPriceRwf: int(fd, "fromPriceRwf"), note: optStr(fd, "note"), sort: int(fd, "sort") ?? 0 };
  if (id) await db.towArea.update({ where: { id }, data });
  else await db.towArea.create({ data });
  updateTag(tags.services);
  revalidatePath("/admin/services");
}

export type TestAlertState = { results?: ChannelResult[] };

/** Admin → Team alerts: send a fake request through both channels and report what happened. */
export async function sendTestAlert(_: TestAlertState): Promise<TestAlertState> {
  await requireAdmin();
  const results = await notifyTeam({
    id: "test",
    type: "TOW",
    name: "Test customer",
    phone: "+250 788 000 000",
    data: { pickup: "Kigali Heights", dropoff: "Alanii Autos garage", vehicleType: "Toyota RAV4", message: "This is a test alert from the admin." },
  });
  return { results };
}
