import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Section({
  title,
  eyebrow,
  subtitle,
  action,
  className,
  titleClassName,
  children,
}: {
  title?: string;
  eyebrow?: string;
  subtitle?: string;
  action?: { href: string; label: string };
  className?: string;
  titleClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("container-page py-14 sm:py-20", className)}>
      {(title || action) && (
        <div className="mb-8 flex items-end justify-between gap-6 sm:mb-10">
          <div className="max-w-2xl">
            {eyebrow && <p className="eyebrow mb-3 text-amber-600">{eyebrow}</p>}
            {title && <h2 className={titleClassName}>{title}</h2>}
            {subtitle && <p className="mt-3 text-base text-muted-foreground sm:text-lg">{subtitle}</p>}
          </div>
          {action && (
            <Link
              href={action.href}
              className="group hidden shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors hover:bg-accent sm:inline-flex"
            >
              {action.label}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>
      )}
      {children}
      {action && (
        <Link href={action.href} className="btn-ghost mt-6 w-full sm:hidden">
          {action.label} <ArrowRight className="size-4" />
        </Link>
      )}
    </section>
  );
}

export function PageHeader({ title, intro, tone = "dark" }: { title: string; intro?: string; tone?: "dark" | "ev" | "navy" | "tow" }) {
  const accent = {
    dark: "from-brand/25",
    navy: "from-brand/25",
    ev: "from-emerald-500/30",
    tow: "from-orange-500/35",
  }[tone];
  return (
    <div className="relative overflow-hidden bg-ink text-white">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
      <div className={cn("pointer-events-none absolute -top-40 -left-40 size-[36rem] rounded-full bg-gradient-to-br to-transparent blur-3xl", accent)} />
      <div className="container-page relative py-14 sm:py-20">
        <h1 className="animate-fade-up max-w-3xl">{title}</h1>
        {intro && <p className="animate-fade-up mt-4 max-w-2xl text-lg text-white/65 [animation-delay:80ms]">{intro}</p>}
      </div>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-2xl bg-muted", className)} />;
}
