"use client";

import { useState } from "react";
import { Phone, Truck, X } from "lucide-react";
import { WhatsappIcon } from "./SocialIcons";
import { formatPhone, site, whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Round WhatsApp / Call button, bottom-right on every page (brief §2, entry point 4). */
export function FloatingContact() {
  const [open, setOpen] = useState(false);
  const item = "flex h-11 items-center gap-2.5 rounded-full pr-5 pl-3 text-sm font-semibold shadow-lg shadow-black/10 transition hover:-translate-y-0.5";
  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-2.5 print:hidden">
      <div
        className={cn(
          "flex flex-col items-end gap-2 transition-all duration-200",
          open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0",
        )}
        aria-hidden={!open}
      >
        <a href={whatsappLink("Hello Alanii Autos")} target="_blank" rel="noopener" tabIndex={open ? 0 : -1} className={cn(item, "bg-[#25D366] text-white")}>
          <WhatsappIcon className="size-5" /> WhatsApp
        </a>
        <a href={`tel:${site.phone}`} tabIndex={open ? 0 : -1} className={cn(item, "bg-ink text-white")}>
          <Phone className="size-4" /> {formatPhone(site.phone)}
        </a>
        <a href={`tel:${site.towEmergency}`} tabIndex={open ? 0 : -1} className={cn(item, "bg-tow text-ink")}>
          <Truck className="size-4" /> Tow 24/7
        </a>
      </div>
      <button
        type="button"
        aria-label={open ? "Close contact options" : "Contact us"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="relative grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/30 transition hover:scale-105"
      >
        {!open && <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-20 [animation-duration:2.5s]" />}
        {open ? <X className="size-6" /> : <WhatsappIcon className="size-7" />}
      </button>
    </div>
  );
}
