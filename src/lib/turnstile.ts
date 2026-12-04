const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TIMEOUT_MS = 5000;

export type TurnstileResult = "passed" | "failed" | "unavailable";

export async function verifyTurnstile(token: string, remoteIp: string | null): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return "passed";
  if (!token) return "failed";
  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, response: token, ...(remoteIp && { remoteip: remoteIp }) }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    const result: { success?: boolean } = await response.json();
    return result.success === true ? "passed" : "failed";
  } catch {
    return "unavailable";
  }
}
