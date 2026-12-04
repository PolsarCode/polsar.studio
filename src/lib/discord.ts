const TIMEOUT_MS = 10_000;
const MAX_RETRY_MS = 10_000;
const URL_PATTERN = /(https?:\/\/[^\s<]+)/;
const WEBHOOK_URL_PATTERN = /^https:\/\/(?:(?:canary|ptb)\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/;

export function isValidDiscordWebhookUrl(url: string): boolean {
  return WEBHOOK_URL_PATTERN.test(url);
}

export function escapeMarkdown(text: string): string {
  return text
    .split(URL_PATTERN)
    .map((part, index) => (index % 2 === 1 ? part : part.replace(/[\\*_~`|>#[\]<-]/g, "\\$&")))
    .join("");
}

export async function postToWebhook(url: string, body: object, retried = false): Promise<void> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (response.ok) return;
  if (response.status === 429 && !retried) {
    const error = await response.json().catch(() => ({}));
    const seconds = Number(error.retry_after);
    await new Promise((resolve) => setTimeout(resolve, Math.min((Number.isFinite(seconds) ? seconds : 1) * 1000, MAX_RETRY_MS)));
    return postToWebhook(url, body, true);
  }
  throw new Error(`Discord responded with ${response.status}`);
}
