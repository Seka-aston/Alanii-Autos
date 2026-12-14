import type { Prisma } from "@/generated/prisma/client";
import { BodyType, Condition, Fuel } from "@/generated/prisma/enums";

export type VehicleFilters = {
  q?: string;
  type?: "trucks" | "vans" | "suvs";
  body?: BodyType;
  fuel?: Fuel;
  condition?: Condition;
  make?: string;
  min?: number;
  max?: number;
  yearFrom?: number;
  sort?: "newest" | "price_asc" | "price_desc";
};

const pick = <T extends string>(v: unknown, allowed: readonly T[]) =>
  typeof v === "string" && (allowed as readonly string[]).includes(v) ? (v as T) : undefined;
const num = (v: unknown) => {
  const n = typeof v === "string" ? Number(v) : NaN;
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

/** Parse untrusted URL search params into a typed filter object. */
export function parseFilters(sp: Record<string, string | string[] | undefined>): VehicleFilters {
  const g = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : sp[k]);
  return {
    q: g("q")?.trim().slice(0, 60) || undefined,
    type: pick(g("type"), ["trucks", "vans", "suvs"] as const),
    body: pick(g("body"), Object.values(BodyType)),
    fuel: pick(g("fuel"), Object.values(Fuel)),
    condition: pick(g("condition"), Object.values(Condition)),
    make: g("make")?.trim().slice(0, 40) || undefined,
    min: num(g("min")),
    max: num(g("max")),
    yearFrom: num(g("year")),
    sort: pick(g("sort"), ["newest", "price_asc", "price_desc"] as const) ?? "newest",
  };
}

const typeToBody = { trucks: "TRUCK", vans: "VAN", suvs: "SUV" } as const;

export function toWhere(f: VehicleFilters): Prisma.VehicleWhereInput {
  const where: Prisma.VehicleWhereInput = { status: { not: "SOLD" } };
  if (f.type) where.bodyType = typeToBody[f.type];
  if (f.body) where.bodyType = f.body;
  if (f.fuel) where.fuel = f.fuel;
  if (f.condition) where.condition = f.condition;
  if (f.make) where.make = { equals: f.make, mode: "insensitive" };
  if (f.min || f.max) where.priceRwf = { gte: f.min, lte: f.max };
  if (f.yearFrom) where.year = { gte: f.yearFrom };
  if (f.q) where.OR = [{ make: { contains: f.q, mode: "insensitive" } }, { model: { contains: f.q, mode: "insensitive" } }];
  return where;
}

export function toOrderBy(f: VehicleFilters): Prisma.VehicleOrderByWithRelationInput {
  if (f.sort === "price_asc") return { priceRwf: "asc" };
  if (f.sort === "price_desc") return { priceRwf: "desc" };
  return { createdAt: "desc" };
}
