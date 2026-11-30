"use client";

import Image from "next/image";
import { useState } from "react";
import { Play } from "lucide-react";
import { youtubeEmbed, youtubeThumb } from "@/lib/youtube";

/** Thumbnail + play button; loads the YouTube player only when clicked. */
export function YouTubeFacade({ id, title }: { id: string; title: string }) {
  const [play, setPlay] = useState(false);
  if (play) {
    return (
      <iframe
        src={`${youtubeEmbed(id)}?autoplay=1&rel=0`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="h-full w-full"
      />
    );
  }
  return (
    <button type="button" onClick={() => setPlay(true)} className="group relative h-full w-full" aria-label={`Play: ${title}`}>
      <Image
        src={`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`}
        onError={(e) => ((e.currentTarget as HTMLImageElement).src = youtubeThumb(id))}
        alt=""
        fill
        unoptimized
        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
      <span className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/10" />
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid size-20 place-items-center rounded-full bg-red-600 text-white shadow-2xl shadow-red-900/50 transition-transform duration-300 group-hover:scale-110">
          <Play className="size-8 translate-x-0.5 fill-current" />
        </span>
      </span>
    </button>
  );
}
