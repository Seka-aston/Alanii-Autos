import { notFound } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { PageHeader } from "@/components/ui/Section";
import { getDictionary, hasLocale } from "@/lib/i18n";

export const metadata = { title: "FAQ" };

// TODO(content): move FAQs into the admin (or dictionaries) once the client supplies them.
const faqs = [
  ["Do I need an account to request a tow or a service?", "No. Fill in the short form and we call you back, usually within 15 minutes."],
  ["Which currencies do you show?", "Prices are in Rwandan francs (RWF). Use the switch in the menu to see USD or CNY estimates."],
  ["Do you export trucks and cars?", "Yes. Use the “Export enquiry” button on any truck listing and we will quote paperwork and shipping."],
  ["How do I add my charging station to the EV map?", "Use the “Add a new charging station” form on the EV map page. We review and publish within 48 hours."],
];

export default async function FaqPage({ params }: PageProps<"/[lang]/faq">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <>
      <PageHeader title={dict.faq.title} />
      <div className="container-page max-w-3xl space-y-3 py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {faqs.map(([q, a]) => (
          <details key={q} className="group card p-5">
            <summary className="flex cursor-pointer items-center justify-between gap-4 text-lg font-semibold">
              {q}
              <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-3 leading-relaxed text-muted-foreground">{a}</p>
          </details>
        ))}
      </div>
    </>
  );
}
