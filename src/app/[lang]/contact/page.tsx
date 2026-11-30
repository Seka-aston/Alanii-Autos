import { notFound } from "next/navigation";
import { ContactForm } from "@/components/forms/EnquiryForm";
import { PageHeader } from "@/components/ui/Section";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { site, whatsappLink } from "@/lib/site";

export const metadata = { title: "Contact" };

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  return (
    <>
      <PageHeader title={dict.contact.title} intro={dict.contact.intro} />
      <div className="container-page grid gap-10 py-10 lg:grid-cols-2">
        <div className="space-y-4">
          <a href={whatsappLink()} className="btn w-full bg-[#25D366] text-white sm:w-auto" target="_blank" rel="noopener">WhatsApp</a>
          <dl className="card space-y-3 p-5">
            <div><dt className="text-sm text-muted-foreground">Phone</dt><dd><a href={`tel:${site.phone}`} className="font-bold">{site.phone}</a></dd></div>
            <div><dt className="text-sm text-muted-foreground">{dict.forms.emergency}</dt><dd><a href={`tel:${site.towEmergency}`} className="font-bold">{site.towEmergency}</a></dd></div>
            <div><dt className="text-sm text-muted-foreground">Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
            <div><dt className="text-sm text-muted-foreground">Address</dt><dd>{site.address}</dd></div>
            <div><dt className="text-sm text-muted-foreground">{dict.forms.hours}</dt><dd>{site.hours}</dd></div>
          </dl>
        </div>
        <ContactForm dict={dict} />
      </div>
    </>
  );
}
