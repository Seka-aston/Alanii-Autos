import { PageHeader } from "@/components/ui/Section";
import { site } from "@/lib/site";

export const metadata = { title: "Privacy policy" };

// TODO(legal): replace with a reviewed policy (Rwanda Law No. 058/2021 on personal data protection).
export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy policy" />
      <div className="container-page max-w-3xl space-y-4 py-10">
        <p>
          {site.name} collects the details you send through our forms (name, phone, location, vehicle details and photos)
          only to answer your request. We share them with our team by WhatsApp and email and do not sell them.
        </p>
        <p>We use cookies for analytics and to remember your language and currency.</p>
        <p>To see or delete your data, contact <a className="underline" href={`mailto:${site.email}`}>{site.email}</a>.</p>
      </div>
    </>
  );
}
