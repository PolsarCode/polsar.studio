"use server";

import { FieldValue } from "firebase-admin/firestore";
import { updateTag } from "next/cache";
import { isHeadAdmin } from "@/lib/admin";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
import { isValidGithubLogin, MEMBERS_TAG, normalizeMemberPosition } from "@/lib/members";
import { parseRepository, repositoryDocId, REPOSITORIES_TAG } from "@/lib/repositories";
import { isValidDiscordWebhookUrl } from "@/lib/discord";
import { getDiscordWebhookUrl, setDiscordWebhookUrl } from "@/lib/settings";

async function assertHeadAdmin(idToken: string): Promise<void> {
  const decoded = await getAdminAuth().verifyIdToken(idToken).catch(() => null);
  if (!decoded || !isHeadAdmin(decoded.email, process.env.HEAD_ADMIN)) throw new Error("Forbidden");
}

export async function signInHeadAdmin(password: string): Promise<string> {
  const email = process.env.HEAD_ADMIN?.trim();
  if (!email || typeof password !== "string" || !password) throw new Error("Invalid password");
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${process.env.NEXT_PUBLIC_FIREBASE_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, returnSecureToken: false }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Invalid password");
  const { localId } = await response.json();
  return getAdminAuth().createCustomToken(localId);
}

export async function verifyHeadAdmin(idToken: string): Promise<boolean> {
  return assertHeadAdmin(idToken).then(
    () => true,
    () => false,
  );
}

export async function addMember(idToken: string, login: string): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!isValidGithubLogin(login)) throw new Error("Invalid GitHub username");
  await getAdminDb().doc(`members/${login.toLowerCase()}`).create({ login, createdAt: FieldValue.serverTimestamp() });
  updateTag(MEMBERS_TAG);
}

export async function updateMember(idToken: string, login: string, position: string): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!isValidGithubLogin(login)) throw new Error("Invalid GitHub username");
  const normalizedPosition = normalizeMemberPosition(position);
  if (normalizedPosition === null) throw new Error("Invalid position");
  await getAdminDb().doc(`members/${login.toLowerCase()}`).update({ position: normalizedPosition, tags: FieldValue.delete() });
  updateTag(MEMBERS_TAG);
}

export async function removeMember(idToken: string, login: string): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!isValidGithubLogin(login)) throw new Error("Invalid GitHub username");
  await getAdminDb().doc(`members/${login.toLowerCase()}`).delete();
  updateTag(MEMBERS_TAG);
}

export async function addRepository(idToken: string, input: string): Promise<void> {
  await assertHeadAdmin(idToken);
  const fullName = parseRepository(input);
  if (!fullName) throw new Error("Invalid repository");
  await getAdminDb().doc(`repositories/${repositoryDocId(fullName)}`).create({ fullName, createdAt: FieldValue.serverTimestamp() });
  updateTag(REPOSITORIES_TAG);
}

export async function removeRepository(idToken: string, input: string): Promise<void> {
  await assertHeadAdmin(idToken);
  const fullName = parseRepository(input);
  if (!fullName) throw new Error("Invalid repository");
  await getAdminDb().doc(`repositories/${repositoryDocId(fullName)}`).delete();
  updateTag(REPOSITORIES_TAG);
}

export async function hasDiscordWebhook(idToken: string): Promise<boolean> {
  await assertHeadAdmin(idToken);
  return (await getDiscordWebhookUrl()) !== null;
}

export async function saveDiscordWebhook(idToken: string, url: string | null): Promise<void> {
  await assertHeadAdmin(idToken);
  const trimmed = url?.trim() || null;
  if (trimmed && !isValidDiscordWebhookUrl(trimmed)) throw new Error("Invalid Discord webhook URL");
  await setDiscordWebhookUrl(trimmed);
}

export type ContactMessage = { id: string; name: string; email: string; message: string; createdAt: string | null; discord: string };

export async function listContactMessages(idToken: string): Promise<ContactMessage[]> {
  await assertHeadAdmin(idToken);
  const snapshot = await getAdminDb().collection("contacts").orderBy("createdAt", "desc").limit(200).get();
  return snapshot.docs.map((contact) => ({
    id: contact.id,
    name: String(contact.get("name") ?? ""),
    email: String(contact.get("email") ?? ""),
    message: String(contact.get("message") ?? ""),
    createdAt: contact.get("createdAt")?.toDate().toISOString() ?? null,
    discord: String(contact.get("discord") ?? ""),
  }));
}

export async function deleteContactMessage(idToken: string, id: string): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!/^[A-Za-z0-9]{1,64}$/.test(id)) throw new Error("Invalid message");
  await getAdminDb().doc(`contacts/${id}`).delete();
}
