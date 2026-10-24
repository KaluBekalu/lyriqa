// Cloudflare Turnstile verification for the submissions write path.
// Fail-closed: network errors, bad responses, and missing tokens all reject.
// Without TURNSTILE_SECRET (dev/CI) only the literal "test-token" passes,
// so tests never need the network; in production a missing secret is a
// loud misconfiguration, not an open gate.
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export const TEST_TOKEN = "test-token";

export async function verifyTurnstile(
  token: string,
  ip: string
): Promise<boolean> {
  if (!token) return false;

  const secret = process.env.TURNSTILE_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "TURNSTILE_SECRET is not set. Submissions must not run without the bot check in production."
      );
    }
    return token === TEST_TOKEN;
  }

  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
