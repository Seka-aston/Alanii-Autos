import Image from "next/image";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { LanguageLinks } from "./Header";
import { InstagramIcon, TiktokIcon, YoutubeIcon } from "./SocialIcons";
import type { Dictionary } from "@/lib/i18n";
import { paths } from "@/lib/paths";
import { formatPhone, site } from "@/lib/site";

export const socialLinks = [
  { href: site.socials.youtube, label: "YouTube", Icon: YoutubeIcon },
  { href: site.socials.instagram, label: "Instagram", Icon: InstagramIcon },
  { href: site.socials.tiktok, label: "TikTok", Icon: TiktokIcon },
] as const;

export function Footer({ lang, dict }: { lang: string; dict: Dictionary }) {
  const { nav, footer } = dict;
  const link = "text-sm text-white/60 transition-colors hover:text-white";
  return (
    <footer className="relative mt-24 overflow-hidden bg-ink pb-28 text-white sm:pb-10">
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      <div className="container-page relative grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="space-y-6">
          <Link href={paths.home(lang)} aria-label="Alanii Autos home" className="inline-block">
            <Image src="/brand/logo-full-white.png" alt="Alanii Autos" width={706} height={688} className="h-28 w-auto" />
          </Link>
          <p className="max-w-xs text-sm text-white/55">
            {site.slogan} New and used cars, rentals, spare parts, towing and mobile service in Kigali.
          </p>
          <div className="flex gap-2">
            {socialLinks.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener"
                aria-label={label}
                className="grid size-10 place-items-center rounded-full border border-white/10 bg-white/5 text-white/80 transition hover:border-brand hover:bg-brand hover:text-ink"
              >
                <Icon className="size-[18px]" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="eyebrow mb-4 text-white/40">{footer.services}</h3>
          <ul className="space-y-2.5">
            <li><Link className={link} href={paths.cars(lang)}>{nav.buy}</Link></li>
            <li><Link className={link} href={paths.cars(lang, { type: "trucks" })}>{dict.categories.trucks}</Link></li>
            <li><Link className={link} href={paths.sell(lang)}>{nav.sell}</Link></li>
            <li><Link className={link} href={paths.tow(lang)}>{nav.tow}</Link></li>
            <li><Link className={link} href={paths.service(lang)}>{nav.service}</Link></li>
            <li><Link className={link} href={paths.videos(lang)}>{nav.content}</Link></li>
            <li><Link className={link} href={paths.evMap(lang)}>{nav.evMap}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="eyebrow mb-4 text-white/40">{footer.company}</h3>
          <ul className="space-y-2.5">
            <li><Link className={link} href={paths.about(lang)}>{footer.about}</Link></li>
            <li><Link className={link} href={paths.contact(lang)}>{nav.contact}</Link></li>
            <li><Link className={link} href={paths.faq(lang)}>{footer.faq}</Link></li>
            <li><Link className={link} href={paths.privacy(lang)}>{footer.privacy}</Link></li>
            <li><Link className={link} href={`/${lang}/photo-credits`}>Photo credits</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="eyebrow mb-4 text-white/40">{nav.contact}</h3>
          <ul className="space-y-3 text-sm text-white/70">
            <li><a href={`tel:${site.phone}`} className="flex items-center gap-3 hover:text-white"><Phone className="size-4 text-brand" />{formatPhone(site.phone)}</a></li>
            <li><a href={`tel:${site.officePhone}`} className="flex items-center gap-3 hover:text-white"><Phone className="size-4 text-white/30" />{formatPhone(site.officePhone)} (office)</a></li>
            <li><a href={`mailto:${site.email}`} className="flex items-center gap-3 hover:text-white"><Mail className="size-4 text-white/30" />{site.email}</a></li>
            <li className="flex items-center gap-3"><MapPin className="size-4 text-white/30" />{site.address}</li>
            <li className="flex items-center gap-3"><Clock className="size-4 text-white/30" />{site.hours}</li>
          </ul>
        </div>
      </div>
      <div className="container-page relative flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
        <span>© {site.name}. {footer.rights}</span>
        <LanguageLinks lang={lang} />
      </div>
    </footer>
  );
}
