import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import "../globals.css";
import { logout } from "@/actions/admin";

export const metadata: Metadata = { title: "Admin | Alanii Autos", robots: { index: false, follow: false } };

const nav = [
  ["/admin", "Requests"],
  ["/admin/vehicles", "Cars & trucks"],
  ["/admin/homepage", "Offer & budgets"],
  ["/admin/videos", "Videos"],
  ["/admin/stations", "EV stations"],
  ["/admin/services", "Services & tow areas"],
  ["/admin/alerts", "Team alerts"],
] as const;

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-surface font-sans antialiased">
        <header className="bg-ink text-white">
          <div className="container-page flex h-14 items-center justify-between">
            <Link href="/admin" className="flex items-center gap-2.5 font-semibold tracking-wide"><Image src="/brand/logo-mark-white.png" alt="" width={437} height={528} className="h-8 w-auto" />ALANII AUTOS <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-medium text-white/70">Admin</span></Link>
            <div className="flex items-center gap-4 text-sm">
              <Link href="/en" target="_blank">View site ↗</Link>
              <form action={logout}><button className="underline">Log out</button></form>
            </div>
          </div>
          <nav className="container-page snap-row flex gap-4 overflow-x-auto pb-3 text-sm">
            {nav.map(([href, label]) => (
              <Link key={href} href={href} className="whitespace-nowrap text-white/80 hover:text-amber">{label}</Link>
            ))}
          </nav>
        </header>
        <main className="container-page py-8">
          <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>{children}</Suspense>
        </main>
      </body>
    </html>
  );
}
