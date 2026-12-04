"use server";

import { createHash } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { headers } from "next/headers";
import { escapeMarkdown, postToWebhook, webhookName } from "@/lib/discord";
import { getAdminDb } from "@/lib/firebase-admin";
import { takeRateLimit } from "@/lib/rate-limit";
import { getDiscordWebhookUrl } from "@/lib/settings";
import { verifyTurnstile } from "@/lib/turnstile";

export type ContactState = { status: "idle" | "sent" | "error"; message?: string };

const LIMITS = { name: 100, email: 254, message: 5000 };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMBED_COLOR = 0x18181b;
const MIN_FILL_MS = 3000;
const MAX_LINKS = 2;
const RATE_LIMIT = { limit: 3, windowMs: 60 * 60 * 1000 };
const LINK_PATTERN = /https?:\/\/|www\./gi;

function gravatarUrl(email: string, name: string): string {
  const hash = createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
  return `https://gravatar.com/avatar/${hash}?s=256&d=initials&name=${encodeURIComponent(name)}`;
}

async function clientIp(): Promise<string | null> {
  const headerList = await headers();
  return headerList.get("x-real-ip") ?? headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
}

function field(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function submitContact(_previous: ContactState, formData: FormData): Promise<ContactState> {
  if (field(formData, "website")) return { status: "sent" };

  const name = field(formData, "name");
  const email = field(formData, "email");
  const message = field(formData, "message");

  if (!name || name.length > LIMITS.name) return { status: "error", message: "Enter your name." };
  if (!EMAIL_PATTERN.test(email) || email.length > LIMITS.email) return { status: "error", message: "Enter a valid email address." };
  if (!message || message.length > LIMITS.message) return { status: "error", message: `Enter a message up to ${LIMITS.message} characters.` };

  const startedAt = Number(field(formData, "startedAt"));
  if (!Number.isFinite(startedAt) || startedAt <= 0 || Date.now() - startedAt < MIN_FILL_MS) return { status: "error", message: "That was quick! Wait a moment and try again." };
  if ((message.match(LINK_PATTERN)?.length ?? 0) > MAX_LINKS) return { status: "error", message: `Include at most ${MAX_LINKS} links.` };

  const ip = await clientIp();
  const turnstile = await verifyTurnstile(field(formData, "turnstileToken"), ip);
  if (turnstile === "unavailable") return { status: "error", message: "We couldn’t check that you’re human right now. Try again in a moment." };
  if (turnstile === "failed") return { status: "error", message: "We couldn’t check that you’re human. Try again." };

  try {
    if (!(await takeRateLimit("contact", ip ?? "unknown", RATE_LIMIT.limit, RATE_LIMIT.windowMs))) {
      return { status: "error", message: "You’ve sent several messages recently. Try again later." };
    }
  } catch {
    return { status: "error", message: "Could not send your message. Try again later." };
  }

  let contact;
  try {
    contact = await getAdminDb().collection("contacts").add({ name, email, message, createdAt: FieldValue.serverTimestamp(), discord: "pending" });
  } catch {
    return { status: "error", message: "Could not send your message. Try again later." };
  }

  const webhookUrl = await getDiscordWebhookUrl().catch(() => null);
  if (webhookUrl) {
    try {
      await postToWebhook(webhookUrl, {
        username: webhookName(email, webhookName(name, "Polsar Studio")),
        avatar_url: gravatarUrl(email, name),
        allowed_mentions: { parse: [] },
        embeds: [
          {
            title: "New contact message",
            color: EMBED_COLOR,
            fields: [
              { name: "Name", value: escapeMarkdown(name), inline: true },
              { name: "Email", value: escapeMarkdown(email), inline: true },
            ],
            description: escapeMarkdown(message).slice(0, 4096),
            footer: { text: contact.id },
            timestamp: new Date().toISOString(),
          },
        ],
      });
      await contact.update({ discord: "sent" });
    } catch {
      await contact.update({ discord: "failed" }).catch(() => {});
    }
  } else {
    await contact.update({ discord: "skipped" }).catch(() => {});
  }

  return { status: "sent" };
}
