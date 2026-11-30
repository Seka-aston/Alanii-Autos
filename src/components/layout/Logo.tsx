import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Alanii Autos logo: "A" mark (car + handshake) with the wordmark. */
export function Logo({
  href,
  compact = false,
  tone = "light",
  className,
}: {
  href: string;
  compact?: boolean;
  /** "light" = white logo for dark backgrounds, "dark" = black logo for light backgrounds. */
  tone?: "light" | "dark";
  className?: string;
}) {
  const white = tone === "light";
  return (
    <Link
      href={href}
      className={cn("group flex items-center gap-2.5", white ? "text-white" : "text-foreground", className)}
      aria-label="Alanii Autos home"
    >
      <Image
        src={white ? "/brand/logo-mark-white.png" : "/brand/logo-mark.png"}
        alt=""
        width={437}
        height={528}
        loading="eager"
        className="h-9 w-auto transition-transform duration-300 group-hover:-translate-y-0.5"
      />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-[15px] font-bold tracking-[0.08em]">ALANII AUTOS</span>
          <span className={cn("mt-1 text-[9px] font-medium tracking-[0.28em]", white ? "text-white/55" : "text-muted-foreground")}>
            RENT · SELLS · SPARE PARTS
          </span>
        </span>
      )}
    </Link>
  );
}
