import { createHash } from "node:crypto";
import { getAdminDb } from "@/lib/firebase-admin";

export async function takeRateLimit(bucket: string, key: string, limit: number, windowMs: number): Promise<boolean> {
  const id = createHash("sha256").update(`${bucket}:${key}`).digest("hex");
  const ref = getAdminDb().doc(`rateLimits/${id}`);
  return getAdminDb().runTransaction(async (transaction) => {
    const now = Date.now();
    const snapshot = await transaction.get(ref);
    const stored: unknown = snapshot.get("hits");
    const hits = (Array.isArray(stored) ? stored : []).filter((hit): hit is number => typeof hit === "number" && now - hit < windowMs);
    if (hits.length >= limit) return false;
    transaction.set(ref, { hits: [...hits, now], expiresAt: new Date(now + windowMs) });
    return true;
  });
}
