"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { verifyTurnstile } from "@/lib/turnstile";

export type ContactState = { status: "idle" | "sent" | "error"; message?: string };

const LIMITS = { name: 100, email: 254, message: 5000 };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_FILL_MS = 3000;
const MAX_LINKS = 2;
const TIMEOUT_MS = 10_000;
const FAILED = "Could not send your message. Try again later.";
const LINK_PATTERN = /https?:\/\/|www\./gi;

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

  const secret = process.env.WEBSITE_SECRET;
  const base = process.env.TEAM_API_URL?.replace(/\/+$/, "");
  if (!secret || !base) {
    console.error(`${secret ? "TEAM_API_URL" : "WEBSITE_SECRET"} is not set, so contact messages cannot be delivered.`);
    return { status: "error", message: FAILED };
  }
  try {
    const response = await fetch(`${base}/api/v1/website/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({ key: randomUUID(), name, email, message, ip: ip ?? "unknown" }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (response.status === 429) return { status: "error", message: "You’ve sent several messages recently. Try again later." };
    if (!response.ok) {
      console.error("Polsar Team did not accept a contact message", { status: response.status });
      return { status: "error", message: FAILED };
    }
  } catch (error) {
    console.error("Polsar Team could not be reached for a contact message", error instanceof Error ? error.name : "unknown error");
    return { status: "error", message: FAILED };
  }

  return { status: "sent" };
}
