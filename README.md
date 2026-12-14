# Alanii Autos website

Mobile-first website for **Alanii Autos**, a Kigali car business that sells, rents, tows and services cars.
It's built from the *Alanii Autos Website Design Brief* (22 Nov 2026).

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · Prisma 7 + Postgres (Neon) · Vercel Blob for photos · hosted on Vercel · Leaflet + OpenStreetMap · Zod.

> `AGENTS.md` is written by Next.js. This Next.js version changes APIs (for example, `middleware` is now `proxy`, and `cacheComponents` is on).
> Read `node_modules/next/dist/docs/` before changing routing or caching code.

## Quick start

```bash
cp .env.example .env        # site settings, ADMIN_PASSWORD, SESSION_SECRET
vercel link                 # once: link this folder to the Vercel project
vercel env pull .env.local  # database + Blob credentials for development
npm install                 # also runs `prisma generate`
npm run dev                 # http://localhost:3000 → redirects to /en
```

Admin is at **/admin** and uses the password in `ADMIN_PASSWORD`.

### Hosting

- **Vercel** project `alanii-autos`, connected to GitHub: every push to `main` deploys to production, other branches get preview URLs. Functions run in `fra1` (Frankfurt), next to the database (`vercel.json`).
- **Database:** Neon Postgres via the Vercel integration (`DATABASE_URL` pooled for the app, `DATABASE_URL_UNPOOLED` for migrations). The `vercel-build` script runs `prisma migrate deploy` before every build, so committed migrations apply automatically.
- **Photos:** Vercel Blob. Browsers compress photos and upload them directly (`/api/upload` issues tokens; `vehicles/` uploads need an admin session). Seed cars use files in `public/cars/`.
- **Env vars** live in Vercel → Project → Settings → Environment Variables. Change them there, then redeploy.

> ⚠️ `db:seed` / `db:reset` replace **all** data. The seed refuses to run once real customer requests exist (override with `SEED_FORCE=1`). Check which database `.env.local` points at before running them.

| Script | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck` / `lint` | `tsc --noEmit` / ESLint |
| `npm run db:migrate` | Create a new migration after changing `schema.prisma` (commit it; Vercel applies it) |
| `npm run db:seed` / `db:reset` | Seed sample data / wipe and reseed |
| `npm run db:studio` | Prisma Studio (raw DB browser) |
| `npm run import:stations -- file.csv [--approve]` | Bulk-import EV stations from CSV |

## Brief → code map

| Brief | Where |
| --- | --- |
| §1 Brand colours (black, white, amber, navy, EV green) | `src/app/globals.css` (`@theme` tokens + `btn-*`, `card`, `chip`, `field` utilities) |
| §1 Currency: RWF default, USD/CNY switch | `src/lib/currency.ts`, `components/currency/CurrencyProvider.tsx` (`<Price rwf>`). Prices are stored in RWF only. |
| §2 Five entry points: menu, hero tabs, service cards, floating button, footer | `components/layout/Header.tsx`, `home/HeroTabs.tsx`, `home/HomeSections.tsx#ServicesSection`, `layout/FloatingContact.tsx`, `layout/Footer.tsx` |
| §3 Hero slider (max 5, 5 s, swipe), category chips (Trucks highlighted), offer of the week | `home/HeroSlider.tsx`, `HomeSections.tsx`, `app/[lang]/page.tsx` |
| §4 Budget cards, latest arrivals, "Electric is trending", trucks row + Export enquiry | `app/[lang]/page.tsx`, `HomeSections.tsx#BudgetCards`, `vehicles/VehicleCard.tsx` |
| §5 Four service cards + user journeys | `HomeSections.tsx#ServicesSection`, form pages below |
| §6 Navy video section, video grid with filters, own video page with embed, Subscribe, Request a quote | `HomeSections.tsx#LatestVideos`, `app/[lang]/videos/**` |
| §7 EV map: filters, pins, nearby list by distance, Get directions, Add-a-station form → admin approval, CSV import | `app/[lang]/ev-map`, `components/ev/*`, `forms/StationForm.tsx`, `scripts/import-stations.ts` |
| §8 Car list with filters + sort, detail page (gallery, sticky mobile contact bar, specs, similar cars, favourite, share, export enquiry) | `app/[lang]/cars/**`, `components/vehicles/*`, `lib/vehicle-filters.ts` |
| §9 Tow, mobile service, sell (8 photos), content quote: no account, thank-you + WhatsApp, hours, tow emergency number, captcha, admin dashboard New/Called/Done | `components/forms/*`, `actions/leads.ts`, `lib/notify.ts`, `lib/captcha.ts`, `app/admin/page.tsx` |
| §10 Admin for cars, trucks, offers, videos (paste YouTube link), EV stations, services, budget bands | `app/admin/**`, `actions/admin.ts` |
| §10 Languages EN / FR / RW / ZH | `src/dictionaries/*.json`, `lib/i18n.ts`. English is the base, and missing keys fall back to it. |
| §10 SEO (titles, descriptions, clean URLs, sitemap, GA), HTTPS, privacy + cookie notice | `generateMetadata` per page, JSON-LD (Car, VideoObject, FAQPage), `app/sitemap.ts`, `app/robots.ts`, GA via `NEXT_PUBLIC_GA_ID`, `app/[lang]/privacy`, `layout/CookieNotice.tsx` |

## How it works

- **Routes.** Every public page lives under `/[lang]` (`en`, `fr`, `rw`, `zh`). `src/proxy.ts` redirects `/` and unprefixed paths to the visitor's language. `/admin` has its own root layout and isn't translated.
- **Data and caching.** Public reads are in `src/lib/queries.ts` as `"use cache"` functions with tags. Admin server actions call `updateTag()`, so edits show up on the next page load. Anything that reads request data (`searchParams`, `params` for slugs, cookies, `usePathname`) sits inside `<Suspense>`. The build fails if this rule is broken.
- **Leads.** Every form submission writes a `Lead` row (type + status + JSON `data`) and then calls `notifyTeam()`. That sends WhatsApp (Meta Cloud API) and email (Resend). Without API keys it logs to the console, and a failed notification never loses the lead.
- **Spam.** Every form has a honeypot field. Cloudflare Turnstile switches on when the `TURNSTILE_*` env vars are set.
- **Admin auth.** One password, stored as an HMAC-signed httpOnly cookie (`lib/auth.ts`). `proxy.ts` only does a quick redirect; every admin page and action calls `requireAdmin()`.

## Before launch (TODO)

1. ~~Brand assets~~ Done (logo, favicon). An OG share image is still to do.
2. **Real content.** Replace all seed data: cars, the **placeholder YouTube IDs**, and the **demo EV stations**. Fill in the real address, phones and socials in `.env` and `lib/site.ts`.
3. ~~Production DB~~ Done: Neon Postgres.
4. ~~Photo storage~~ Done: Vercel Blob with in-browser compression.
5. **WhatsApp.** Register a message template in Meta Business. Free-form text only reaches the team inside a 24 h window.
6. **Translations.** French covers the main UI. Kinyarwanda is a **draft that needs native review**. Chinese covers navigation, trucks and export. All remaining strings fall back to English.
7. **Currency rates.** `NEXT_PUBLIC_RATE_USD` / `NEXT_PUBLIC_RATE_CNY` are fixed numbers. Consider a daily FX job or an admin setting.
8. **Legal.** Have the privacy policy reviewed (Rwanda Law No. 058/2021 on personal data).
9. **Admin.** Add per-user accounts (e.g. Auth.js) when more than one staff member needs access.

### Nice to have (from the brief, later)

Compare two cars, a finance/lease calculator, reviews and testimonials, a blog, and live chat. Saved favourites already exist on the device; a synced version comes later.

## Note on generated files

`prisma init` added Prisma's agent skills (`.agents/`, `.claude/skills/`, `.windsurf/`, `skills-lock.json`).
They're optional. Delete them if you don't want them in the repo.
