import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/Section";
import { getDictionary, hasLocale } from "@/lib/i18n";

export const metadata = { title: "About us" };

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  return (
    <>
      <PageHeader title={dict.about.title} />
      <div className="container-page max-w-3xl space-y-4 py-10 text-lg">
        <p>{dict.about.body}</p>
        {/* TODO(content): team photos, story, showroom address + map, testimonials (nice-to-have). */}
      </div>
    </>
  );
}
