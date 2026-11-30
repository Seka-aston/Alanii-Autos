// Public business details. Edit via env vars (see .env.example).
export const site = {
  name: "Alanii Autos",
  tagline: "Rent | Sells | Spare parts",
  slogan: "Drive your next story.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  phone: process.env.NEXT_PUBLIC_PHONE ?? "+250789386488",
  officePhone: process.env.NEXT_PUBLIC_OFFICE_PHONE ?? "+250785530984",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "250789386488",
  towEmergency: process.env.NEXT_PUBLIC_TOW_EMERGENCY ?? "+250789386488",
  email: process.env.NEXT_PUBLIC_EMAIL ?? "alaniiautos@gmail.com",
  youtubeChannel:
    process.env.NEXT_PUBLIC_YOUTUBE_CHANNEL ?? "https://www.youtube.com/@AlaniiAutosOfficial",
  address: "Kigali, Rwanda",
  hours: "Mon–Sat 08:00–19:00 · Towing 24/7",
  socials: {
    instagram: "https://www.instagram.com/alaniiautos/",
    tiktok: "https://www.tiktok.com/@alaniiautos",
    youtube: process.env.NEXT_PUBLIC_YOUTUBE_CHANNEL ?? "https://www.youtube.com/@AlaniiAutosOfficial",
    facebook: "https://facebook.com/alaniiautos",
  },
  handle: "@alaniiautos",
} as const;

/** "+250789386488" → "+250 789 386 488" */
export function formatPhone(p: string) {
  const m = p.replace(/\s/g, "").match(/^\+250(\d{3})(\d{3})(\d{3})$/);
  return m ? `+250 ${m[1]} ${m[2]} ${m[3]}` : p;
}

export function whatsappLink(message?: string) {
  const q = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${site.whatsapp}${q}`;
}
