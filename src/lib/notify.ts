import "server-only";
import type { LeadType } from "@/generated/prisma/enums";
import { site } from "@/lib/site";

/**
 * Team alerts for new requests: WhatsApp (Meta Cloud API) + email (Resend).
 *
 * Env (all optional; a channel without its keys is skipped and logged):
 *   WHATSAPP_TOKEN            permanent System User token
 *   WHATSAPP_PHONE_NUMBER_ID  the sending number's ID (Meta → WhatsApp → API setup)
 *   WHATSAPP_TEAM_NUMBER      who receives alerts, digits only, comma-separated
 *   WHATSAPP_TEMPLATE         approved template name (e.g. "new_request"); without it,
 *                             plain text is sent, which WhatsApp only delivers if the
 *                             recipient messaged the business number in the last 24 h
 *   WHATSAPP_TEMPLATE_LANG    template language code (default "en")
 *   RESEND_API_KEY            Resend API key
 *   TEAM_EMAIL                who receives alerts, comma-separated
 *   EMAIL_FROM                sender; must be on a domain verified in Resend
 *                             (default: Resend's test sender, which can only email
 *                             the address the Resend account was created with)
 */

export type LeadSummary = {
  id: string;
  type: LeadType;
  name: string;
  phone: string;
  email?: string | null;
  data: Record<string, unknown>;
};

export type ChannelResult = { channel: "whatsapp" | "email"; status: "sent" | "skipped" | "failed"; detail?: string };

const titles: Record<LeadType, string> = {
  TOW: "🚨 New TOW request",
  SERVICE: "🔧 New mobile service booking",
  SELL: "🚗 New car offered to us (Sell my car)",
  QUOTE: "🎬 New content quote request",
  ENQUIRY: "💬 New car enquiry",
  EXPORT: "🚢 New EXPORT enquiry",
  STATION: "⚡ New EV station submitted",
  CONTACT: "✉️ New contact message",
};

const labels: Record<string, string> = {
  makeModelYear: "Car",
  mileageKm: "Mileage (km)",
  priceWantedRwf: "Price wanted (RWF)",
  vehicleSlug: "Car",
  vehicleType: "Vehicle",
  carModel: "Car",
  pickup: "Pick-up",
  dropoff: "Drop-off",
  stationName: "Station",
  photos: "Photos",
  when: "When",
  where: "Where",
};

// Internal / noisy fields that don't help the person calling the customer back.
const HIDDEN = new Set(["name", "phone", "email", "lat", "lng", "pickupLat", "pickupLng"]);

const label = (k: string) => labels[k] ?? k.charAt(0).toUpperCase() + k.slice(1).replace(/([A-Z])/g, " $1").toLowerCase();

function details(lead: LeadSummary): Array<[string, string]> {
  const rows: Array<[string, string]> = [];
  for (const [k, v] of Object.entries(lead.data)) {
    if (HIDDEN.has(k) || v === undefined || v === null || v === "") continue;
    if (k === "photos" && Array.isArray(v)) rows.push([label(k), `${v.length} photo(s), see admin`]);
    else rows.push([label(k), Array.isArray(v) ? v.join(", ") : String(v)]);
  }
  const lat = lead.data.pickupLat ?? lead.data.lat;
  const lng = lead.data.pickupLng ?? lead.data.lng;
  if (lat && lng) rows.push(["Map", `https://maps.google.com/?q=${lat},${lng}`]);
  return rows;
}

const adminUrl = (lead: LeadSummary) => `${site.url}/admin/requests/${lead.id}`;
const list = (v?: string) => (v ?? "").split(",").map((s) => s.trim()).filter(Boolean);

export function toText(lead: LeadSummary) {
  return [
    titles[lead.type],
    `Name: ${lead.name}`,
    `Phone: ${lead.phone}`,
    lead.email ? `Email: ${lead.email}` : null,
    ...details(lead).map(([k, v]) => `${k}: ${v}`),
    `Open: ${adminUrl(lead)}`,
  ]
    .filter(Boolean)
    .join("\n");
}

// WhatsApp template parameters may not contain newlines, tabs or 4+ spaces, max 1024 chars.
const param = (s: string, max = 900) => s.replace(/[\t\r\n]+/g, " · ").replace(/ {4,}/g, "   ").trim().slice(0, max) || "-";

async function sendWhatsApp(lead: LeadSummary): Promise<ChannelResult> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const recipients = list(process.env.WHATSAPP_TEAM_NUMBER).map((n) => n.replace(/\D/g, ""));
  if (!token || !phoneId || !recipients.length) {
    console.info("[notify:whatsapp:skipped]\n" + toText(lead));
    return { channel: "whatsapp", status: "skipped", detail: "WHATSAPP_* env vars not set" };
  }
  const template = process.env.WHATSAPP_TEMPLATE;
  // Template body (create it in Meta exactly like this, category Utility, name new_request).
  // Meta rejects templates that start or end with a variable, hence the fixed first/last lines.
  //   New website request: {{1}}
  //   Name: {{2}}
  //   Phone: {{3}}
  //   Details: {{4}}
  //   Open in admin: {{5}}
  //   Please call the customer back quickly.
  const message = template
    ? {
        type: "template",
        template: {
          name: template,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
          components: [
            {
              type: "body",
              parameters: [
                titles[lead.type],
                lead.name,
                lead.phone,
                details(lead).map(([k, v]) => `${k}: ${v}`).join(" · ") || "No other details",
                adminUrl(lead),
              ].map((text) => ({ type: "text", text: param(text) })),
            },
          ],
        },
      }
    : { type: "text", text: { body: toText(lead) } };

  const errors: string[] = [];
  await Promise.all(
    recipients.map(async (to) => {
      try {
        const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ messaging_product: "whatsapp", to, ...message }),
          signal: AbortSignal.timeout(10_000),
        });
        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
          errors.push(`${to}: ${res.status} ${body?.error?.message ?? ""}`.trim());
        }
      } catch (e) {
        errors.push(`${to}: ${(e as Error).message}`);
      }
    }),
  );
  if (errors.length) console.error("[notify:whatsapp] failed", errors);
  return errors.length
    ? { channel: "whatsapp", status: "failed", detail: errors.join("; ") }
    : { channel: "whatsapp", status: "sent", detail: `${recipients.length} recipient(s)${template ? "" : " (plain text: 24 h window only)"}` };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function toHtml(lead: LeadSummary) {
  const rows: Array<[string, string]> = [
    ["Name", lead.name],
    ["Phone", lead.phone],
    ...(lead.email ? ([["Email", lead.email]] as Array<[string, string]>) : []),
    ...details(lead),
  ];
  const tel = lead.phone.replace(/[^\d+]/g, "");
  const wa = tel.replace(/\D/g, "");
  return `<!doctype html><html><body style="margin:0;background:#f4f4f5;font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#0b0b0d">
<div style="max-width:560px;margin:0 auto;padding:24px">
  <div style="background:#0b0b0d;color:#fff;border-radius:16px 16px 0 0;padding:20px 24px">
    <div style="font-size:12px;letter-spacing:.15em;color:#f5b700;font-weight:700">ALANII AUTOS</div>
    <div style="font-size:20px;font-weight:700;margin-top:6px">${esc(titles[lead.type])}</div>
  </div>
  <div style="background:#fff;border-radius:0 0 16px 16px;padding:8px 24px 24px">
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      ${rows
        .map(
          ([k, v]) =>
            `<tr><td style="padding:10px 12px 10px 0;color:#71717a;vertical-align:top;white-space:nowrap;border-bottom:1px solid #f4f4f5">${esc(k)}</td><td style="padding:10px 0;border-bottom:1px solid #f4f4f5">${
              /^https?:\/\//.test(v) ? `<a href="${esc(v)}" style="color:#0b0b0d">${esc(v)}</a>` : esc(v).replace(/\n/g, "<br>")
            }</td></tr>`,
        )
        .join("")}
    </table>
    <div style="margin-top:20px">
      <a href="tel:${esc(tel)}" style="display:inline-block;background:#0b0b0d;color:#fff;text-decoration:none;padding:10px 18px;border-radius:999px;font-weight:600;font-size:14px;margin:0 6px 8px 0">Call ${esc(lead.name)}</a>
      <a href="https://wa.me/${esc(wa)}" style="display:inline-block;background:#25D366;color:#fff;text-decoration:none;padding:10px 18px;border-radius:999px;font-weight:600;font-size:14px;margin:0 6px 8px 0">WhatsApp</a>
      <a href="${esc(adminUrl(lead))}" style="display:inline-block;background:#f5b700;color:#0b0b0d;text-decoration:none;padding:10px 18px;border-radius:999px;font-weight:600;font-size:14px;margin:0 0 8px 0">Open in admin</a>
    </div>
  </div>
</div></body></html>`;
}

async function sendEmail(lead: LeadSummary): Promise<ChannelResult> {
  const key = process.env.RESEND_API_KEY;
  const to = list(process.env.TEAM_EMAIL);
  if (!key || !to.length) {
    console.info(`[notify:email:skipped] ${titles[lead.type]}`);
    return { channel: "email", status: "skipped", detail: "RESEND_API_KEY / TEAM_EMAIL not set" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "Alanii Autos <onboarding@resend.dev>",
        to,
        reply_to: lead.email || undefined,
        subject: `${titles[lead.type]}: ${lead.name}`,
        text: toText(lead),
        html: toHtml(lead),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { message?: string } | null;
      const detail = `${res.status} ${body?.message ?? ""}`.trim();
      console.error("[notify:email] failed", detail);
      return { channel: "email", status: "failed", detail };
    }
    return { channel: "email", status: "sent", detail: to.join(", ") };
  } catch (e) {
    console.error("[notify:email] failed", e);
    return { channel: "email", status: "failed", detail: (e as Error).message };
  }
}

/** Fan out a new lead to the team. Never throws: a failed alert must not lose the lead. */
export async function notifyTeam(lead: LeadSummary): Promise<ChannelResult[]> {
  const results = await Promise.allSettled([sendWhatsApp(lead), sendEmail(lead)]);
  return results.map((r, i) =>
    r.status === "fulfilled" ? r.value : { channel: i ? "email" : "whatsapp", status: "failed", detail: String(r.reason) },
  );
}
