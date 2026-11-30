import { notFound } from "next/navigation";
import { ServiceForm } from "@/components/forms/ServiceForm";
import { PageHeader } from "@/components/ui/Section";
import { formatPrice } from "@/lib/currency";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { getMobileServices } from "@/lib/queries";

export const metadata = { title: "Mobile car service – a mechanic comes to you" };

export default async function MobileServicePage({ params }: PageProps<"/[lang]/mobile-service">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, services] = await Promise.all([getDictionary(lang), getMobileServices()]);
  const s = dict.service;
  return (
    <>
      <PageHeader title={s.title} intro={s.intro} tone="tow" />
      <div className="container-page grid gap-10 py-10 lg:grid-cols-2">
        <section id="services">
          <h2 className="mb-4">{s.listTitle}</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {services.map((x) => (
              <li key={x.id} className="card p-4">
                <h3>{x.name}</h3>
                {x.description && <p className="text-sm text-muted-foreground">{x.description}</p>}
                {x.fromPriceRwf && <p className="mt-2 text-sm font-bold">{dict.tow.from} {formatPrice(x.fromPriceRwf)}</p>}
              </li>
            ))}
          </ul>
        </section>
        <ServiceForm dict={dict} services={services.map((x) => x.name)} />
      </div>
    </>
  );
}
