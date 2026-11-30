import { notFound } from "next/navigation";
import { QuoteForm } from "@/components/forms/QuoteForm";
import { PageHeader } from "@/components/ui/Section";
import { getDictionary, hasLocale } from "@/lib/i18n";

export const metadata = { title: "Car content creation – get a quote" };

export default async function QuotePage({ params }: PageProps<"/[lang]/quote">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  return (
    <>
      <PageHeader title={dict.quote.title} intro={dict.quote.intro} tone="navy" />
      <div className="container-page max-w-2xl py-10">
        <QuoteForm dict={dict} />
      </div>
    </>
  );
}
