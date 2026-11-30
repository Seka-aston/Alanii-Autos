import { NextResponse, type NextRequest } from "next/server";

const locales = ["en", "fr", "rw", "zh"];
const defaultLocale = "en";

function preferredLocale(req: NextRequest) {
  const header = req.headers.get("accept-language") ?? "";
  for (const part of header.split(",")) {
    const code = part.split(";")[0].trim().slice(0, 2).toLowerCase();
    if (locales.includes(code)) return code;
  }
  return defaultLocale;
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Optimistic admin gate (real check is requireAdmin() in each page/action).
  if (pathname.startsWith("/admin")) {
    if (pathname !== "/admin/login" && !req.cookies.has("aa_admin")) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    return;
  }

  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return;

  const url = req.nextUrl.clone();
  url.pathname = `/${preferredLocale(req)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, API routes, uploads and any file with an extension.
  matcher: ["/((?!_next|api|uploads|brand|favicon.ico|sitemap.xml|robots.txt|.*\\..*).*)"],
};
