"use server";

import { updateTag } from "next/cache";
import { isHeadAdmin } from "@/lib/admin";
import { MEMBERS_TAG } from "@/lib/members";

async function emailFromIdToken(idToken: string): Promise<string | null> {
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${process.env.NEXT_PUBLIC_FIREBASE_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
    cache: "no-store",
  });
  if (!response.ok) return null;
  const data = await response.json();
  return data.users?.[0]?.email ?? null;
}

export async function refreshMembers(idToken: string): Promise<void> {
  const email = await emailFromIdToken(idToken);
  if (!isHeadAdmin(email, process.env.HEAD_ADMIN)) throw new Error("Forbidden");
  updateTag(MEMBERS_TAG);
}
