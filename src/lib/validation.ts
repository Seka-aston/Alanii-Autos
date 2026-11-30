import { z } from "zod";

const phone = z
  .string()
  .trim()
  .min(7, "phone")
  .max(20)
  .regex(/^[+\d\s()-]+$/, "phone");
const name = z.string().trim().min(2, "name").max(80);
const opt = (max = 200) => z.string().trim().max(max).optional().or(z.literal("").transform(() => undefined));

export const towSchema = z.object({
  name,
  phone,
  pickup: z.string().trim().min(3).max(200),
  pickupLat: z.coerce.number().optional(),
  pickupLng: z.coerce.number().optional(),
  dropoff: opt(),
  vehicleType: z.enum(["car", "truck", "van", "motorbike"]),
  problem: z.enum(["breakdown", "flat", "accident", "battery", "other"]),
});

export const serviceSchema = z.object({
  name,
  phone,
  service: z.string().trim().min(2).max(80),
  where: z.string().trim().min(3).max(200),
  when: z.string().trim().min(3).max(40),
  carModel: opt(80),
});

export const sellSchema = z.object({
  name,
  phone,
  makeModelYear: z.string().trim().min(3).max(100),
  mileageKm: z.coerce.number().int().nonnegative().optional(),
  priceWantedRwf: z.coerce.number().int().nonnegative().optional(),
  city: z.string().trim().min(2).max(60),
});

export const quoteSchema = z.object({
  name,
  contact: z.string().trim().min(5).max(120),
  need: z.array(z.string()).min(1),
  budget: opt(60),
  deadline: opt(40),
  links: opt(1000),
});

export const enquirySchema = z.object({
  name,
  phone,
  email: z.email().optional().or(z.literal("").transform(() => undefined)),
  vehicleSlug: z.string().min(1),
  kind: z.enum(["enquiry", "export"]),
  message: opt(1000),
  country: opt(60),
  quantity: z.coerce.number().int().positive().optional(),
});

export const stationSchema = z.object({
  stationName: z.string().trim().min(2).max(100),
  address: z.string().trim().min(3).max(200),
  lat: z.coerce.number().min(-3).max(-1), // Rwanda bounding box
  lng: z.coerce.number().min(28.8).max(31),
  connectors: z.array(z.enum(["CCS2", "GB/T", "Type 2", "CHAdeMO"])).min(1),
  company: z.string().trim().min(2).max(120),
  phone,
});

export const contactSchema = z.object({ name, phone, email: opt(120), message: z.string().trim().min(2).max(2000) });
