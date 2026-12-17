"use server";

import { isHeadAdmin } from "@/lib/admin";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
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

export type ContactFolder = "inbox" | "archived" | "hidden";

export type ContactMessage = { id: string; name: string; email: string; message: string; createdAt: string | null; discord: string; read: boolean; folder: ContactFolder };

const CONTACT_ID_PATTERN = /^[A-Za-z0-9]{1,64}$/;
const CONTACT_FOLDERS: ContactFolder[] = ["inbox", "archived", "hidden"];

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
    read: contact.get("read") === true,
    folder: CONTACT_FOLDERS.includes(contact.get("folder")) ? contact.get("folder") : "inbox",
  }));
}

export async function updateContactMessages(idToken: string, ids: string[], change: { read?: boolean; folder?: ContactFolder }): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 500 || !ids.every((id) => typeof id === "string" && CONTACT_ID_PATTERN.test(id))) throw new Error("Invalid messages");
  const update: { read?: boolean; folder?: ContactFolder } = {};
  if (typeof change?.read === "boolean") update.read = change.read;
  if (change?.folder !== undefined) {
    if (!CONTACT_FOLDERS.includes(change.folder)) throw new Error("Invalid folder");
    update.folder = change.folder;
  }
  if (Object.keys(update).length === 0) throw new Error("Nothing to update");
  const db = getAdminDb();
  const batch = db.batch();
  ids.forEach((id) => batch.update(db.doc(`contacts/${id}`), update));
  await batch.commit();
}

export async function deleteContactMessage(idToken: string, id: string): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!CONTACT_ID_PATTERN.test(id)) throw new Error("Invalid message");
  await getAdminDb().doc(`contacts/${id}`).delete();
}
