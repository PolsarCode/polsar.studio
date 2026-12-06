import { createHash, randomBytes } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";

export const MEMBER_INVITE_DAYS = 7;

const INVITE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

function inviteRef(token: string) {
  return getAdminDb().doc(`memberInvites/${createHash("sha256").update(token).digest("hex")}`);
}

export async function createMemberInvite(memberId: string): Promise<{ token: string; expiresAt: string }> {
  const db = getAdminDb();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = Timestamp.fromMillis(Date.now() + MEMBER_INVITE_DAYS * 24 * 60 * 60 * 1000);
  const previous = await db.collection("memberInvites").where("memberId", "==", memberId).get();
  const batch = db.batch();
  previous.docs.forEach((invite) => batch.delete(invite.ref));
  batch.set(inviteRef(token), { memberId, expiresAt, createdAt: FieldValue.serverTimestamp() });
  await batch.commit();
  return { token, expiresAt: expiresAt.toDate().toISOString() };
}

export async function listMemberInviteExpiries(): Promise<Record<string, string>> {
  const invites = await getAdminDb().collection("memberInvites").get();
  const expiries: Record<string, string> = {};
  invites.docs.forEach((invite) => {
    const memberId = invite.get("memberId");
    const expiresAt = invite.get("expiresAt");
    if (typeof memberId !== "string" || !(expiresAt instanceof Timestamp)) return;
    const iso = expiresAt.toDate().toISOString();
    if (!expiries[memberId] || expiries[memberId] < iso) expiries[memberId] = iso;
  });
  return expiries;
}

export async function resolveMemberInvite(token: unknown): Promise<string | null> {
  if (typeof token !== "string" || !INVITE_TOKEN_PATTERN.test(token)) return null;
  const invite = await inviteRef(token).get();
  const memberId = invite.get("memberId");
  const expiresAt = invite.get("expiresAt");
  if (!invite.exists || typeof memberId !== "string" || !(expiresAt instanceof Timestamp) || expiresAt.toMillis() <= Date.now()) return null;
  const member = await getAdminDb().doc(`members/${memberId}`).get();
  return member.exists ? memberId : null;
}
