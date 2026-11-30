import Image from "next/image";
import { CarFront } from "lucide-react";
import { asStringArray, cn } from "@/lib/utils";

/** First photo of a vehicle, or a branded placeholder until real photos are uploaded. */
export function VehicleImage({
  photos,
  alt,
  className,
  imgClassName,
  sizes = "(max-width: 640px) 100vw, 33vw",
  eager,
}: {
  photos: unknown;
  alt: string;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  /** Load immediately (above the fold). */
  eager?: boolean;
}) {
  const src = asStringArray(photos)[0];
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          className={cn("object-cover", imgClassName)}
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-zinc-100 to-zinc-200 text-zinc-400">
          <CarFront className="size-1/4 stroke-1" aria-hidden />
          <span className="sr-only">{alt}</span>
        </div>
      )}
    </div>
  );
}
