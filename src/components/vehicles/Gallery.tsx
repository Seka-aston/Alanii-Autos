"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { VehicleImage } from "./VehicleImage";
import { cn } from "@/lib/utils";

/** Photo gallery: swipe on mobile, arrows + thumbnails on desktop. */
export function Gallery({ photos, alt }: { photos: string[]; alt: string }) {
  const [i, setI] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  if (!photos.length) return <VehicleImage photos={[]} alt={alt} className="aspect-[16/10] rounded-3xl" />;

  const go = (n: number) => {
    const el = track.current;
    if (!el) return;
    const next = (n + photos.length) % photos.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="space-y-3">
      <div className="group relative overflow-hidden rounded-3xl bg-muted">
        <div
          ref={track}
          className="snap-row flex aspect-[16/10] overflow-x-auto"
          onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        >
          {photos.map((src, n) => (
            <div key={src} className="relative h-full w-full shrink-0">
              <Image
                src={src}
                alt={`${alt} – photo ${n + 1}`}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                loading={n === 0 ? "eager" : "lazy"}
                fetchPriority={n === 0 ? "high" : undefined}
                className="object-cover"
              />
            </div>
          ))}
        </div>
        {photos.length > 1 && (
          <>
            <button
              aria-label="Previous photo"
              onClick={() => go(i - 1)}
              className="absolute top-1/2 left-4 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink opacity-0 shadow-lg backdrop-blur transition group-hover:opacity-100 sm:grid"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              aria-label="Next photo"
              onClick={() => go(i + 1)}
              className="absolute top-1/2 right-4 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink opacity-0 shadow-lg backdrop-blur transition group-hover:opacity-100 sm:grid"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
        <span className="absolute right-4 bottom-4 rounded-full bg-black/60 px-3 py-1 font-mono text-xs text-white backdrop-blur">
          {i + 1} / {photos.length}
        </span>
      </div>
      {photos.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {photos.map((src, n) => (
            <button
              key={src}
              onClick={() => go(n)}
              aria-label={`Show photo ${n + 1}`}
              className={cn(
                "relative aspect-[4/3] overflow-hidden rounded-xl ring-2 ring-offset-2 transition",
                n === i ? "ring-ink" : "opacity-70 ring-transparent hover:opacity-100",
              )}
            >
              <Image src={src} alt="" fill sizes="160px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
