/**
 * Bulk-import EV stations from a CSV (brief §7 note 5).
 *
 *   npm run import:stations -- data/stations.csv [--approve]
 *
 * Header row (order doesn't matter):
 *   name,address,city,lat,lng,connectors,speed,powerKw,plugs,hours,open24h,brand,contact
 * `connectors` is pipe-separated, e.g. "CCS2|GB/T". `speed` is AC or DC_FAST.
 * Imported rows are PENDING unless --approve is passed.
 */
import { config } from "dotenv";
config({ path: [".env.local", ".env"], quiet: true });
import { readFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const [file, flag] = process.argv.slice(2);
if (!file) {
  console.error("Usage: npm run import:stations -- <file.csv> [--approve]");
  process.exit(1);
}

// Minimal CSV parser (handles quoted fields with commas).
function parseCsv(text: string) {
  const rows: string[][] = [];
  for (const line of text.split(/\r?\n/).filter(Boolean)) {
    const cells: string[] = [];
    let cur = "";
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        q = !q;
      } else if (ch === "," && !q) {
        cells.push(cur);
        cur = "";
      } else {
        cur += ch;
      }
    }
    cells.push(cur);
    rows.push(cells.map((c) => c.trim()));
  }
  return rows;
}

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const [header, ...rows] = parseCsv(readFileSync(file, "utf8"));
  const col = (r: string[], k: string) => r[header.indexOf(k)] ?? "";
  let ok = 0;
  for (const r of rows) {
    const lat = Number(col(r, "lat"));
    const lng = Number(col(r, "lng"));
    if (!col(r, "name") || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      console.warn("skip:", r.join(","));
      continue;
    }
    await db.evStation.create({
      data: {
        name: col(r, "name"),
        address: col(r, "address"),
        city: col(r, "city") || "Kigali",
        lat,
        lng,
        connectors: col(r, "connectors").split("|").filter(Boolean),
        speed: col(r, "speed") === "DC_FAST" ? "DC_FAST" : "AC",
        powerKw: Number(col(r, "powerKw")) || null,
        plugs: Number(col(r, "plugs")) || 1,
        hours: col(r, "hours") || "24h",
        open24h: /^(1|true|yes)$/i.test(col(r, "open24h")),
        brand: col(r, "brand") || null,
        contact: col(r, "contact") || null,
        status: flag === "--approve" ? "APPROVED" : "PENDING",
      },
    });
    ok++;
  }
  console.log(`Imported ${ok}/${rows.length} stations.`);
}

main().finally(() => db.$disconnect());
