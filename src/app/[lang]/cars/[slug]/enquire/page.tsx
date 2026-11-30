import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Price } from "@/components/currency/CurrencyProvider";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { Skeleton } from "@/components/ui/Section";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";
import { paths } from "@/lib/paths";
import { getVehicle } from "@/lib/queries";
import { vehicleTitle } from "@/lib/utils";

export const metadata = { title: "Enquiry", robots: { index: false } };

export default function EnquirePage(props: PageProps<"/[lang]/cars/[slug]/enquire">) {
  return (
    <div className="container-page max-w-2xl py-10">
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Enquire {...props} />
      </Suspense>
    </div>
  );
}

async function Enquire({ params, searchParams }: PageProps<"/[lang]/cars/[slug]/enquire">) {
  const [{ lang: l, slug }, sp] = await Promise.all([params, searchParams]);
  const lang: Locale = hasLocale(l) ? l : "en";
  const v = await getVehicle(slug);
  if (!v) notFound();
  const dict = await getDictionary(lang);
  const kind = sp.kind === "export" ? "export" : "enquiry";
  const e = dict.enquiry;

  return (
    <>
      <h1>{kind === "export" ? e.exportTitle : e.title}</h1>
      {kind === "export" && <p className="mt-2 text-lg text-muted-foreground">{e.exportIntro}</p>}
      <Link href={paths.car(lang, v.slug)} className="card my-6 flex items-center justify-between p-4">
        <span className="font-bold">{vehicleTitle(v)}</span>
        <Price rwf={v.priceRwf} className="font-bold" />
      </Link>
      <EnquiryForm dict={dict} vehicleSlug={v.slug} kind={kind} />
    </>
  );
}
