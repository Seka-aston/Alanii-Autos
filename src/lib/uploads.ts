/** Shared by the upload route, the uploader component and the server actions. */
export const UPLOAD_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // after in-browser compression photos are ~300–600 KB

/** Only accept photo URLs that point at our Blob store folder (or local /cars/ files for seed data). */
export function isOwnPhotoUrl(url: string, folder: "sell" | "vehicles") {
  if (url.startsWith("/") && !url.startsWith("//")) return folder === "vehicles";
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname.endsWith(".public.blob.vercel-storage.com") && u.pathname.startsWith(`/${folder}/`);
  } catch {
    return false;
  }
}
