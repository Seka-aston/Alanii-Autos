import "server-only";
import type { LeadType } from "@/generated/prisma/enums";
import { site } from "@/lib/site";

type LeadSummary = {
  id: string;
  type: LeadType;
  name: string;
  phone: string;
  email?: string | null;
  data: Record<string, unknown>;
};

const titles: Record<LeadType, string> = {
  TOW: "🚨 New TOW request",
  SERVICE: "🔧 New mobile service booking",
  SELL: "🚗 New car to buy (Sell my car)",
  QUOTE: "🎬 New content quote request",
  ENQUIRY: "💬 New car enquiry",
  EXPORT: "🚢 New EXPORT enquiry",
  STATION: "⚡ New EV station submitted",
  CONTACT: "✉️ New contact message",
};

function toText(lead: LeadSummary) {
  const lines = Object.entries(lead.data)
    .filter(([, v]) => v !== undefined && v !== "" && v !== null)
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`);
  return [
    titles[lead.type],
    `Name: ${lead.name}`,
    `Phone: ${lead.phone}`,
    lead.email ? `Email: ${lead.email}` : null,
    ...lines,
    `Admin: ${site.url}/admin/requests/${lead.id}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** WhatsApp Cloud API. Note: free-form text only works inside a 24h session;
 *  for production, register a message template and send that instead. */
async function sendWhatsApp(text: string) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const to = process.env.WHATSAPP_TEAM_NUMBER;
  if (!token || !phoneId || !to) {
    console.info("[notify:whatsapp:dev]\n" + text);
    return;
  }
  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: text } }),
  });
  if (!res.ok) console.error("[notify:whatsapp] failed", res.status, await res.text());
}

async function sendEmail(subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.TEAM_EMAIL;
  if (!key || !to) {
    console.info(`[notify:email:dev] ${subject}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text }),
  });
  if (!res.ok) console.error("[notify:email] failed", res.status, await res.text());
}

/** Fan out a new lead to the team. Never throws: a failed alert must not lose the lead. */
export async function notifyTeam(lead: LeadSummary) {
  const text = toText(lead);
  await Promise.allSettled([sendWhatsApp(text), sendEmail(titles[lead.type], text)]);
}
