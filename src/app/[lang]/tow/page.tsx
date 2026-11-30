import { notFound } from "next/navigation";
import { TowForm } from "@/components/forms/TowForm";
import { PageHeader } from "@/components/ui/Section";
import { formatPrice } from "@/lib/currency";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { getTowAreas } from "@/lib/queries";
import { site } from "@/lib/site";

export const metadata = { title: "Request a tow in Kigali – 24/7 towing" };

export default async function TowPage({ params }: PageProps<"/[lang]/tow">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, areas] = await Promise.all([getDictionary(lang), getTowAreas()]);
  const t = dict.tow;
  return (
    <>
      <PageHeader title={t.title} intro={t.intro} tone="tow" />
      <div className="container-page grid gap-10 py-10 lg:grid-cols-[3fr_2fr]">
        <TowForm dict={dict} />
        <aside className="space-y-6">
          <a href={`tel:${site.towEmergency}`} className="card block bg-ink p-5 text-white">
            <p className="text-sm text-white/70">{dict.forms.emergency}</p>
            <p className="text-2xl font-extrabold text-tow">{site.towEmergency}</p>
          </a>
          <section id="areas" className="card p-5">
            <h2 className="mb-4 text-xl">{t.areasTitle}</h2>
            <ul className="divide-y divide-line">
              {areas.map((a) => (
                <li key={a.id} className="flex justify-between gap-4 py-3">
                  <span>
                    <span className="font-semibold">{a.name}</span>
                    {a.note && <span className="block text-sm text-muted-foreground">{a.note}</span>}
                  </span>
                  {a.fromPriceRwf && <span className="text-sm whitespace-nowrap">{t.from} {formatPrice(a.fromPriceRwf)}</span>}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </>
  );
}
