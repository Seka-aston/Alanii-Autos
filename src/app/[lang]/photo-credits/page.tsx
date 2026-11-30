import Image from "next/image";
import { PageHeader } from "@/components/ui/Section";
import credits from "@/lib/photo-credits.json";

export const metadata = { title: "Photo credits", robots: { index: false } };

/**
 * Attribution for the openly licensed reference photos used on demo listings
 * (Wikimedia Commons). Remove entries as the team replaces them with its own photos.
 */
export default function PhotoCreditsPage() {
  return (
    <>
      <PageHeader
        title="Photo credits"
        intro="Some listing photos are reference images of the same model from Wikimedia Commons, used under their open licences until our own photos are uploaded."
      />
      <div className="container-page py-12">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {credits.map((c) => (
            <li key={c.file} className="flex gap-3 rounded-2xl border bg-card p-3">
              <Image src={`/${c.file}`} alt="" width={96} height={72} className="aspect-[4/3] h-[72px] w-24 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0 text-sm">
                <a href={c.source} target="_blank" rel="noopener" className="block truncate font-medium underline-offset-4 hover:underline">
                  {decodeURIComponent(c.source.split("File:")[1] ?? c.file).replaceAll("_", " ")}
                </a>
                <p className="truncate text-muted-foreground">{c.author}</p>
                <p className="text-xs text-muted-foreground">{c.license}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
