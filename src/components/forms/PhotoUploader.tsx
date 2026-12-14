"use client";

import { upload } from "@vercel/blob/client";
import { useEffect, useId, useRef, useState } from "react";
import { ImagePlus, Loader2, Star, X } from "lucide-react";
import { compressImage } from "@/lib/compress-image";
import { MAX_UPLOAD_BYTES, UPLOAD_TYPES } from "@/lib/uploads";
import { cn } from "@/lib/utils";

type Item = { key: string; url?: string; preview: string; progress: number; error?: boolean };

/**
 * Picks photos, compresses them in the browser and uploads them straight to
 * Vercel Blob. The form receives one hidden input per uploaded URL.
 * While uploads are running, a required hidden field blocks form submission.
 */
export function PhotoUploader({
  name,
  folder,
  max = 8,
  initial = [],
  label,
  hint,
  busyMessage = "Please wait until your photos finish uploading.",
}: {
  name: string;
  folder: "sell" | "vehicles";
  max?: number;
  initial?: string[];
  label: string;
  hint?: string;
  busyMessage?: string;
}) {
  const id = useId();
  const [items, setItems] = useState<Item[]>(() => initial.map((u) => ({ key: u, url: u, preview: u, progress: 100 })));
  const busyRef = useRef<HTMLInputElement>(null);
  const busy = items.some((i) => !i.url && !i.error);

  useEffect(() => {
    busyRef.current?.setCustomValidity(busy ? busyMessage : "");
  }, [busy, busyMessage]);

  const patch = (key: string, p: Partial<Item>) => setItems((all) => all.map((i) => (i.key === key ? { ...i, ...p } : i)));

  async function add(files: FileList | null) {
    if (!files) return;
    const room = max - items.length;
    const picked = Array.from(files).slice(0, Math.max(0, room));
    const fresh = picked.map((f) => ({ key: crypto.randomUUID(), preview: URL.createObjectURL(f), progress: 0, file: f }));
    setItems((all) => [...all, ...fresh.map(({ file: _f, ...i }) => i)]);
    await Promise.all(
      fresh.map(async ({ key, file }) => {
        try {
          const body = await compressImage(file);
          const type = body.type || file.type;
          if (!(UPLOAD_TYPES as readonly string[]).includes(type) || body.size > MAX_UPLOAD_BYTES) throw new Error("type");
          const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
          const blob = await upload(`${folder}/photo.${ext}`, body, {
            access: "public",
            contentType: type,
            handleUploadUrl: "/api/upload",
            onUploadProgress: ({ percentage }) => patch(key, { progress: percentage }),
          });
          patch(key, { url: blob.url, progress: 100 });
        } catch {
          patch(key, { error: true });
        }
      }),
    );
  }

  const remove = (key: string) => setItems((all) => all.filter((i) => i.key !== key));
  const makeCover = (key: string) => setItems((all) => [...all.filter((i) => i.key === key), ...all.filter((i) => i.key !== key)]);

  return (
    <div>
      <span className="field-label">{label}</span>
      {items.filter((i) => i.url).map((i) => <input key={i.key} type="hidden" name={name} value={i.url} />)}
      {/* Not readOnly: read-only fields are skipped by browser validation. */}
      <input ref={busyRef} aria-hidden tabIndex={-1} className="sr-only" value={busy ? "" : "ok"} onChange={() => {}} required />

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {items.map((i, n) => (
          <div key={i.key} className={cn("group relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted", i.error && "border-destructive")}>
            {/* eslint-disable-next-line @next/next/no-img-element -- blob: previews */}
            <img src={i.preview} alt="" className={cn("size-full object-cover", !i.url && "opacity-50")} />
            {!i.url && !i.error && (
              <div className="absolute inset-0 grid place-items-center bg-black/20 text-white">
                <span className="flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[11px]">
                  <Loader2 className="size-3 animate-spin" /> {Math.round(i.progress)}%
                </span>
              </div>
            )}
            {i.error && <p className="absolute inset-x-0 bottom-0 bg-destructive px-2 py-1 text-[11px] font-medium text-white">Upload failed</p>}
            {n === 0 && i.url && folder === "vehicles" && (
              <span className="absolute bottom-1.5 left-1.5 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-brand-foreground">Cover</span>
            )}
            <div className="absolute top-1.5 right-1.5 flex gap-1">
              {folder === "vehicles" && n > 0 && i.url && (
                <button type="button" onClick={() => makeCover(i.key)} aria-label="Use as cover photo" className="grid size-7 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80">
                  <Star className="size-3.5" />
                </button>
              )}
              <button type="button" onClick={() => remove(i.key)} aria-label="Remove photo" className="grid size-7 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80">
                <X className="size-3.5" />
              </button>
            </div>
          </div>
        ))}
        {items.length < max && (
          <label htmlFor={id} className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed bg-background text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:bg-accent">
            <ImagePlus className="size-5" />
            <span>{items.length}/{max}</span>
          </label>
        )}
      </div>
      <input
        id={id}
        type="file"
        accept={UPLOAD_TYPES.join(",")}
        multiple
        className="sr-only"
        onChange={(e) => {
          void add(e.target.files);
          e.target.value = "";
        }}
      />
      {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
