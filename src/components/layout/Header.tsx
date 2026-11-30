"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Menu, MessageCircle, Phone } from "lucide-react";
import { Logo } from "./Logo";
import { CurrencySwitcher } from "@/components/currency/CurrencyProvider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { paths } from "@/lib/paths";
import { formatPhone, site, whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

type NavDict = {
  buy: string; sell: string; tow: string; service: string; content: string;
  evMap: string; contact: string; whatsapp: string; menu: string; close: string;
};

const LOCALES = [
  ["en", "EN"],
  ["fr", "FR"],
  ["rw", "RW"],
  ["zh", "中文"],
] as const;

export function Header({ lang, nav }: { lang: string; nav: NavDict }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const links: Links = [
    [paths.cars(lang), nav.buy],
    [paths.sell(lang), nav.sell],
    [paths.tow(lang), nav.tow],
    [paths.service(lang), nav.service],
    [paths.videos(lang), nav.content],
    [paths.evMap(lang), nav.evMap],
    [paths.contact(lang), nav.contact],
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-40 text-white transition-[background-color,box-shadow,backdrop-filter] duration-300",
        scrolled ? "bg-ink/80 shadow-[0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl" : "bg-ink",
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <Logo href={paths.home(lang)} />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          <Suspense fallback={<NavLinks links={links} />}>
            <ActiveNavLinks links={links} />
          </Suspense>
        </nav>

        <div className="flex items-center gap-2">
          <CurrencySwitcher className="hidden h-9 rounded-full border border-white/10 bg-white/5 pl-3.5 text-sm font-medium text-white outline-none hover:bg-white/10 sm:block" />
          <Button asChild size="sm" className="hidden h-9 rounded-full bg-brand px-4 font-semibold text-brand-foreground hover:bg-brand/90 sm:inline-flex">
            <a href={whatsappLink()} target="_blank" rel="noopener">
              <MessageCircle /> {nav.whatsapp}
            </a>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full text-white hover:bg-white/10 hover:text-white lg:hidden" aria-label={nav.menu}>
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86%] max-w-sm border-white/10 bg-ink text-white">
              <SheetHeader className="border-b border-white/10 pb-4">
                <SheetTitle className="sr-only">{nav.menu}</SheetTitle>
                <Logo href={paths.home(lang)} />
              </SheetHeader>
              <ul className="flex flex-col px-4">
                {links.map(([href, label]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between border-b border-white/5 py-4 text-lg font-medium text-white/90 hover:text-brand"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-auto space-y-4 p-4">
                <div className="flex items-center justify-between">
                  <LanguageLinks lang={lang} />
                  <CurrencySwitcher className="h-9 rounded-full border border-white/10 bg-white/5 pl-3.5 text-sm font-medium text-white outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <a href={whatsappLink()} target="_blank" rel="noopener" className="btn-amber">
                    <MessageCircle className="size-4" /> {nav.whatsapp}
                  </a>
                  <a href={`tel:${site.phone}`} className="btn border border-white/15 text-white hover:bg-white/10">
                    <Phone className="size-4" /> {formatPhone(site.phone).slice(5)}
                  </a>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

type Links = ReadonlyArray<readonly [string, string]>;

function NavLinks({ links, pathname }: { links: Links; pathname?: string }) {
  return links.map(([href, label]) => {
    const active = pathname?.startsWith(href.split("?")[0]);
    return (
      <Link
        key={href}
        href={href}
        className={cn(
          "relative rounded-full px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:text-white",
          active && "bg-white/10 text-white",
        )}
      >
        {label}
      </Link>
    );
  });
}

// usePathname() is request data: keep it inside <Suspense> so pages can prerender.
function ActiveNavLinks({ links }: { links: Links }) {
  return <NavLinks links={links} pathname={usePathname()} />;
}

function LangList({ lang, hrefFor }: { lang: string; hrefFor: (code: string) => string }) {
  return (
    <div className="flex gap-1 text-sm">
      {LOCALES.map(([code, label]) => (
        <Link
          key={code}
          href={hrefFor(code)}
          className={cn(
            "rounded-full px-2.5 py-1 text-white/60 transition-colors hover:text-white",
            code === lang && "bg-white/10 font-semibold text-white",
          )}
        >
          {label}
        </Link>
      ))}
    </div>
  );
}

function LangListForPath({ lang }: { lang: string }) {
  const pathname = usePathname();
  return <LangList lang={lang} hrefFor={(code) => pathname.replace(/^\/[^/]+/, `/${code}`)} />;
}

/** Language switch that keeps the visitor on the same page. */
export function LanguageLinks({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<LangList lang={lang} hrefFor={(code) => `/${code}`} />}>
      <LangListForPath lang={lang} />
    </Suspense>
  );
}
