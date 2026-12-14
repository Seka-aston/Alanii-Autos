import { requireAdmin } from "@/lib/auth";
import { TestAlertButton } from "./TestAlertButton";

const mask = (v?: string) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean).join(", ") : undefined);

/** Shows which alert channels are configured (never the secrets) and sends a test. */
export default async function AlertsPage() {
  await requireAdmin();
  const e = process.env;
  const channels = [
    {
      name: "WhatsApp",
      ready: !!(e.WHATSAPP_TOKEN && e.WHATSAPP_PHONE_NUMBER_ID && e.WHATSAPP_TEAM_NUMBER),
      rows: [
        ["Access token", e.WHATSAPP_TOKEN ? "Set" : undefined],
        ["Sender phone number ID", e.WHATSAPP_PHONE_NUMBER_ID],
        ["Team numbers", mask(e.WHATSAPP_TEAM_NUMBER)],
        ["Template", e.WHATSAPP_TEMPLATE ? `${e.WHATSAPP_TEMPLATE} (${e.WHATSAPP_TEMPLATE_LANG || "en"})` : "None: plain text, only delivered within 24 h of the team messaging the business number"],
      ],
    },
    {
      name: "Email",
      ready: !!(e.RESEND_API_KEY && e.TEAM_EMAIL),
      rows: [
        ["Resend API key", e.RESEND_API_KEY ? "Set" : undefined],
        ["Team emails", mask(e.TEAM_EMAIL)],
        ["From", e.EMAIL_FROM || "Alanii Autos <onboarding@resend.dev> (test sender)"],
      ],
    },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl">Team alerts</h1>
        <p className="mt-1 text-muted-foreground">Every form on the site (tow, service, sell, enquiries…) alerts the team on WhatsApp and by email.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {channels.map((c) => (
          <div key={c.name} className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg">{c.name}</h2>
              <span className={c.ready ? "rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800" : "rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground"}>
                {c.ready ? "Configured" : "Not set up"}
              </span>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              {c.rows.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="break-words font-medium">{v ?? <span className="text-destructive">Missing</span>}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <TestAlertButton />
      <p className="text-xs text-muted-foreground">Settings live in Vercel → alanii-autos → Settings → Environment Variables. After changing them, redeploy.</p>
    </div>
  );
}
