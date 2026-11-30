"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, PlayCircle } from "lucide-react";
import { Price } from "@/components/currency/CurrencyProvider";
import { asStringArray, cn } from "@/lib/utils";

export type Slide = {
  slug: string;
  title: string;
  meta: string;
  priceRwf: number;
  photos: unknown;
  href: string;
  videoHref?: string;
};

const INTERVAL = 6500;

/**
 * Full-bleed hero: featured cars cross-fade behind the headline + search.
 * `children` is the left-hand content (rendered on the server).
 */
export function HeroSlider({
  slides,
  viewLabel,
  featuredLabel,
  videoLabel,
  children,
}: {
  slides: Slide[];
  viewLabel: string;
  featuredLabel: string;
  videoLabel: string;
  children: React.ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const go = useCallback((i: number) => count && setIndex((i + count) % count), [count]);

  useEffect(() => {
    if (paused || count < 2) return;
    const id = setTimeout(() => go(index + 1), INTERVAL);
    return () => clearTimeout(id);
  }, [index, paused, count, go]);

  const current = slides[index];

  return (
    <section className="relative isolate overflow-hidden bg-ink text-white" aria-roledescription="carousel">
      {/* Background photos */}
      <div className="absolute inset-0 -z-10">
        {slides.map((s, i) => {
          const photo = asStringArray(s.photos)[0];
          if (!photo) return null;
          return (
            <div
              key={s.slug}
              className={cn("absolute inset-0 transition-opacity duration-[1400ms] ease-out", i === index ? "opacity-100" : "opacity-0")}
              aria-hidden={i !== index}
            >
              <Image
                src={photo}
                alt=""
                fill
                sizes="100vw"
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : undefined}
                className={cn("object-cover", i === index && "animate-ken-burns")}
                key={i === index ? `active-${index}` : s.slug}
              />
            </div>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/60" />
        <div className="bg-grid absolute inset-0 opacity-60 [mask-image:linear-gradient(to_right,black,transparent_60%)]" />
      </div>

      <div className="container-page grid grid-cols-1 items-center gap-10 py-12 sm:py-16 lg:min-h-[min(860px,calc(100svh-72px))] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:py-20">
        <div className="min-w-0">{children}</div>

        {/* Featured car card */}
        {current && (
          <div
            className="flex min-w-0 flex-col justify-end self-end lg:items-end"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between">
                <span className="eyebrow text-brand">{featuredLabel}</span>
                <span className="font-mono text-xs text-white/50">
                  {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                </span>
              </div>
              <div key={current.slug} className="animate-fade-up">
                <p className="mt-3 text-2xl font-semibold tracking-tight">{current.title}</p>
                <p className="mt-1 text-sm text-white/60">{current.meta}</p>
                <p className="mt-4 font-mono text-3xl font-semibold tracking-tight text-white">
                  <Price rwf={current.priceRwf} />
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href={current.href} className="btn-amber group">
                  {viewLabel} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                {current.videoHref && (
                  <Link href={current.videoHref} className="btn border border-white/15 text-white hover:bg-white/10">
                    <PlayCircle className="size-4 text-red-400" /> {videoLabel}
                  </Link>
                )}
              </div>

              {count > 1 && (
                <div className="mt-6 flex items-center gap-3">
                  <div className="flex flex-1 gap-1.5">
                    {slides.map((s, i) => (
                      <button
                        key={s.slug}
                        aria-label={`Show ${s.title}`}
                        aria-current={i === index}
                        onClick={() => go(i)}
                        className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/15"
                      >
                        <span
                          className={cn(
                            "absolute inset-y-0 left-0 rounded-full bg-brand",
                            i < index && "w-full",
                            i > index && "w-0",
                          )}
                          style={
                            i === index
                              ? { width: "100%", transition: paused ? "none" : `width ${INTERVAL}ms linear`, animation: paused ? undefined : `hero-progress ${INTERVAL}ms linear` }
                              : undefined
                          }
                        />
                      </button>
                    ))}
                  </div>
                  <button aria-label="Previous car" onClick={() => go(index - 1)} className="grid size-9 place-items-center rounded-full border border-white/15 hover:bg-white/10">
                    <ChevronLeft className="size-4" />
                  </button>
                  <button aria-label="Next car" onClick={() => go(index + 1)} className="grid size-9 place-items-center rounded-full border border-white/15 hover:bg-white/10">
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes hero-progress{from{width:0}to{width:100%}}`}</style>
    </section>
  );
}
