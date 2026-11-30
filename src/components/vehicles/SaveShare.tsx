"use client";

import { useEffect, useState } from "react";
import { Heart, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

const KEY = "aa_favourites";

/** "Save to favourites" heart (stored on this device) + native Share. */
export function SaveShare({ slug, title, labels }: { slug: string; title: string; labels: { save: string; saved: string; share: string; copied: string } }) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const list: string[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read favourites after mount
      setSaved(list.includes(slug));
    } catch {}
  }, [slug]);

  const toggle = () => {
    try {
      const list: string[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      const next = saved ? list.filter((s) => s !== slug) : [...list, slug];
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    setSaved(!saved);
  };

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex gap-2">
      <button onClick={toggle} aria-pressed={saved} className="btn-ghost h-10">
        <Heart className={cn("size-4", saved && "fill-red-500 text-red-500")} /> {saved ? labels.saved : labels.save}
      </button>
      <button onClick={share} className="btn-ghost h-10">
        <Share2 className="size-4" /> {copied ? labels.copied : labels.share}
      </button>
    </div>
  );
}
