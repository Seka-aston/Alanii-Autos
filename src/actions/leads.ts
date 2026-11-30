"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { z } from "zod";
import type { LeadType } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { verifyHuman } from "@/lib/captcha";
import { notifyTeam } from "@/lib/notify";
import {
  contactSchema,
  enquirySchema,
  quoteSchema,
  sellSchema,
  serviceSchema,
  stationSchema,
  towSchema,
} from "@/lib/validation";

export type FormState = { ok: boolean; error?: "validation" | "spam" | "server"; fields?: string[] };

const formToObject = (fd: FormData, multi: string[] = []) => {
  const o: Record<string, unknown> = {};
  for (const [k, v] of fd.entries()) {
    if (typeof v !== "string" || k.startsWith("$ACTION") || k === "website" || k === "cf-turnstile-response") continue;
    if (multi.includes(k)) {
      o[k] = [...((o[k] as string[] | undefined) ?? []), v];
    } else {
      o[k] = v;
    }
  }
  return o;
};

async function saveLead<S extends z.ZodType>(
  type: LeadType,
  schema: S,
  fd: FormData,
  opts: {
    multi?: string[];
    person: (d: z.infer<S>) => { name: string; phone: string; email?: string };
    vehicleSlug?: (d: z.infer<S>) => string | undefined;
    extra?: (d: z.infer<S>, leadId: string) => Promise<Record<string, unknown> | void>;
  },
): Promise<FormState> {
  if (!(await verifyHuman(fd))) return { ok: false, error: "spam" };

  const parsed = schema.safeParse(formToObject(fd, opts.multi));
  if (!parsed.success) {
    return { ok: false, error: "validation", fields: parsed.error.issues.map((i) => String(i.path[0])) };
  }
  const data = parsed.data as z.infer<S>;

  try {
    const person = opts.person(data);
    const slug = opts.vehicleSlug?.(data);
    const vehicle = slug ? await db.vehicle.findUnique({ where: { slug }, select: { id: true } }) : null;
    const lead = await db.lead.create({
      data: { type, ...person, data: data as Prisma.InputJsonValue, vehicleId: vehicle?.id },
    });
    const extra = await opts.extra?.(data, lead.id);
    const fullData = { ...(data as object), ...(extra ?? {}) } as Record<string, unknown>;
    if (extra) await db.lead.update({ where: { id: lead.id }, data: { data: fullData as Prisma.InputJsonValue } });
    await notifyTeam({ id: lead.id, type, ...person, data: fullData });
    return { ok: true };
  } catch (e) {
    console.error(`[lead:${type}]`, e);
    return { ok: false, error: "server" };
  }
}

export async function submitTow(_: FormState, fd: FormData) {
  return saveLead("TOW", towSchema, fd, {
    person: (d) => ({ name: d.name, phone: d.phone }),
    extra: async (d) =>
      d.pickupLat && d.pickupLng
        ? { mapLink: `https://maps.google.com/?q=${d.pickupLat},${d.pickupLng}` }
        : undefined,
  });
}

export async function submitService(_: FormState, fd: FormData) {
  return saveLead("SERVICE", serviceSchema, fd, { person: (d) => ({ name: d.name, phone: d.phone }) });
}

export async function submitQuote(_: FormState, fd: FormData) {
  return saveLead("QUOTE", quoteSchema, fd, {
    multi: ["need"],
    person: (d) =>
      d.contact.includes("@")
        ? { name: d.name, phone: "", email: d.contact }
        : { name: d.name, phone: d.contact },
  });
}

export async function submitEnquiry(_: FormState, fd: FormData) {
  const kind = fd.get("kind") === "export" ? "EXPORT" : "ENQUIRY";
  return saveLead(kind, enquirySchema, fd, {
    person: (d) => ({ name: d.name, phone: d.phone, email: d.email }),
    vehicleSlug: (d) => d.vehicleSlug,
  });
}

export async function submitContact(_: FormState, fd: FormData) {
  return saveLead("CONTACT", contactSchema, fd, {
    person: (d) => ({ name: d.name, phone: d.phone, email: d.email }),
  });
}

const MAX_PHOTOS = 8;
const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function submitSell(_: FormState, fd: FormData) {
  const files = fd
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0)
    .slice(0, MAX_PHOTOS);
  if (files.some((f) => !IMAGE_TYPES[f.type] || f.size > MAX_PHOTO_BYTES)) {
    return { ok: false, error: "validation", fields: ["photos"] } satisfies FormState;
  }
  return saveLead("SELL", sellSchema, fd, {
    person: (d) => ({ name: d.name, phone: d.phone }),
    // TODO(prod): upload to object storage (S3 / R2 / Cloudinary) instead of local disk.
    extra: async (_d, leadId) => {
      if (!files.length) return;
      const dir = path.join(process.cwd(), "public", "uploads", "sell", leadId);
      await mkdir(dir, { recursive: true });
      const photos: string[] = [];
      for (const f of files) {
        const file = `${randomUUID()}.${IMAGE_TYPES[f.type]}`;
        await writeFile(path.join(dir, file), Buffer.from(await f.arrayBuffer()));
        photos.push(`/uploads/sell/${leadId}/${file}`);
      }
      return { photos };
    },
  });
}

export async function submitStation(_: FormState, fd: FormData) {
  return saveLead("STATION", stationSchema, fd, {
    multi: ["connectors"],
    person: (d) => ({ name: d.company, phone: d.phone }),
    extra: async (d) => {
      const s = await db.evStation.create({
        data: {
          name: d.stationName,
          address: d.address,
          lat: d.lat,
          lng: d.lng,
          connectors: d.connectors,
          contact: `${d.company} · ${d.phone}`,
          brand: d.company,
          status: "PENDING", // admin approves before it shows on the map
        },
      });
      return { stationId: s.id };
    },
  });
}
