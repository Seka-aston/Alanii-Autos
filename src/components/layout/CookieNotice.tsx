"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "aa_cookie_ok";

export function CookieNotice({ text, accept, more, privacyHref }: { text: string; accept: string; more: string; privacyHref: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read consent after mount
      setShow(localStorage.getItem(KEY) !== "1");
    } catch {}
  }, []);
  if (!show) return null;
  return (
    <div role="region" aria-label="Cookie notice" className="animate-fade-up fixed bottom-4 left-4 right-24 z-40 flex items-center gap-3 rounded-2xl border border-white/10 bg-ink/95 p-3 pl-4 text-xs text-white/80 shadow-2xl shadow-black/30 backdrop-blur-xl sm:right-auto sm:bottom-6 sm:left-6 sm:max-w-md sm:text-sm">
      <p className="min-w-0 flex-1">
        {text} <Link href={privacyHref} className="text-white underline underline-offset-2">{more}</Link>
      </p>
      <button
        className="btn-amber h-9 shrink-0 px-4"
        onClick={() => {
          try { localStorage.setItem(KEY, "1"); } catch {}
          setShow(false);
        }}
      >
        {accept}
      </button>
    </div>
  );
}
