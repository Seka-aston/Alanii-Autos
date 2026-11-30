import "server-only";

/**
 * Spam protection: a hidden honeypot field + Cloudflare Turnstile.
 * Turnstile is skipped when TURNSTILE_SECRET_KEY is unset (local dev).
 */
export async function verifyHuman(form: FormData): Promise<boolean> {
  if (String(form.get("website") ?? "") !== "") return false; // honeypot filled = bot

  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;

  const token = String(form.get("cf-turnstile-response") ?? "");
  if (!token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token }),
  });
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}
