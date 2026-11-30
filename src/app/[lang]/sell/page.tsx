import { notFound } from "next/navigation";
import { SellForm } from "@/components/forms/SellForm";
import { PageHeader } from "@/components/ui/Section";
import { getDictionary, hasLocale } from "@/lib/i18n";

export const metadata = { title: "Sell my car in Rwanda – fast offer" };

export default async function SellPage({ params }: PageProps<"/[lang]/sell">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const s = dict.sell;
  return (
    <>
      <PageHeader title={s.title} intro={s.intro} />
      <div className="container-page grid gap-10 py-10 lg:grid-cols-[3fr_2fr]">
        <SellForm dict={dict} />
        <aside id="valuation" className="card h-fit bg-amber/15 p-5">
          <h2 className="text-xl">{s.valuationTitle}</h2>
          <p className="mt-2">{s.valuationBody}</p>
        </aside>
      </div>
    </>
  );
}
