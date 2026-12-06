"use server";

import { del, put } from "@vercel/blob";
import { FieldValue } from "firebase-admin/firestore";
import sharp from "sharp";
import { updateTag } from "next/cache";
import { isHeadAdmin } from "@/lib/admin";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
import { isValidMemberId, MEMBER_PHOTO_HEIGHT, MEMBER_PHOTO_MAX_BYTES, MEMBER_PHOTO_WIDTH, MEMBERS_TAG, normalizeMemberDetails, type MemberDetails } from "@/lib/members";
import { parseRepository, repositoryDocId, REPOSITORIES_TAG } from "@/lib/repositories";
import { isValidDiscordWebhookUrl } from "@/lib/discord";
import { isValidTagId, normalizeTagIds, normalizeTagName, TAGS_TAG } from "@/lib/tags";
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

export async function addMember(idToken: string, name: string, position: string): Promise<void> {
  await assertHeadAdmin(idToken);
  const details = normalizeMemberDetails({ name, position });
  if (!details) throw new Error("Invalid member");
  const members = getAdminDb().collection("members");
  const last = await members.orderBy("order", "desc").limit(1).get();
  await members.add({ name: details.name, position: details.position, ...(last.empty ? {} : { order: Number(last.docs[0].get("order")) + 1 }), createdAt: FieldValue.serverTimestamp() });
  updateTag(MEMBERS_TAG);
}

export async function updateMember(idToken: string, id: string, input: MemberDetails): Promise<MemberDetails> {
  await assertHeadAdmin(idToken);
  if (!isValidMemberId(id)) throw new Error("Invalid member");
  const details = normalizeMemberDetails(input ?? {});
  if (!details) throw new Error("Invalid member details");
  await getAdminDb().doc(`members/${id}`).update({ ...details, login: FieldValue.delete(), tags: FieldValue.delete() });
  updateTag(MEMBERS_TAG);
  return details;
}

export async function uploadMemberPhoto(idToken: string, id: string, formData: FormData): Promise<string> {
  await assertHeadAdmin(idToken);
  if (!isValidMemberId(id)) throw new Error("Invalid member");
  const photo = formData.get("photo");
  if (!(photo instanceof File) || !MEMBER_PHOTO_TYPES.has(photo.type) || photo.size === 0 || photo.size > MEMBER_PHOTO_MAX_BYTES) throw new Error("Invalid photo");
  const ref = getAdminDb().doc(`members/${id}`);
  const member = await ref.get();
  if (!member.exists) throw new Error("Member not found");
  const optimized = await sharp(Buffer.from(await photo.arrayBuffer()))
    .rotate()
    .resize({ width: MEMBER_PHOTO_WIDTH, height: MEMBER_PHOTO_HEIGHT, fit: "outside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer()
    .catch(() => {
      throw new Error("Invalid photo");
    });
  const { url } = await put(`members/${id}.webp`, optimized, { access: "public", addRandomSuffix: true, contentType: "image/webp" });
  await ref.update({ photoUrl: url });
  await deleteMemberPhoto(member.get("photoUrl"));
  updateTag(MEMBERS_TAG);
  return url;
}

export async function removeMember(idToken: string, id: string): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!isValidMemberId(id)) throw new Error("Invalid member");
  const ref = getAdminDb().doc(`members/${id}`);
  const member = await ref.get();
  await ref.delete();
  await deleteMemberPhoto(member.get("photoUrl"));
  updateTag(MEMBERS_TAG);
}

export async function reorderMembers(idToken: string, ids: string[]): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!Array.isArray(ids) || !ids.every(isValidMemberId) || new Set(ids).size !== ids.length) throw new Error("Invalid order");
  const db = getAdminDb();
  const existing = await db.collection("members").select().get();
  if (existing.size !== ids.length || !existing.docs.every((member) => ids.includes(member.id))) throw new Error("Members changed");
  const batch = db.batch();
  ids.forEach((id, index) => batch.update(db.doc(`members/${id}`), { order: index }));
  await batch.commit();
  updateTag(MEMBERS_TAG);
}

const MEMBER_PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

async function deleteMemberPhoto(url: unknown): Promise<void> {
  if (typeof url !== "string" || !url) return;
  await del(url).catch(() => undefined);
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

export async function addTag(idToken: string, name: string): Promise<void> {
  await assertHeadAdmin(idToken);
  const normalized = normalizeTagName(name);
  if (!normalized) throw new Error("Invalid tag");
  const tags = getAdminDb().collection("tags");
  const existing = await tags.get();
  if (existing.docs.some((tag) => String(tag.get("name") ?? "").toLowerCase() === normalized.toLowerCase())) throw new Error("Tag already exists");
  await tags.add({ name: normalized, createdAt: FieldValue.serverTimestamp() });
  updateTag(TAGS_TAG);
}

export async function removeTag(idToken: string, id: string): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!isValidTagId(id)) throw new Error("Invalid tag");
  const db = getAdminDb();
  const tag = await db.doc(`tags/${id}`).get();
  if (tag.get("locked") === true) throw new Error("Tag is locked");
  const batch = db.batch();
  for (const collectionName of ["members", "repositories"]) {
    const tagged = await db.collection(collectionName).where("tagIds", "array-contains", id).get();
    tagged.docs.forEach((item) => batch.update(item.ref, { tagIds: FieldValue.arrayRemove(id) }));
  }
  batch.delete(db.doc(`tags/${id}`));
  await batch.commit();
  updateTag(TAGS_TAG);
  updateTag(MEMBERS_TAG);
  updateTag(REPOSITORIES_TAG);
}

export async function setMemberTags(idToken: string, id: string, tagIds: string[]): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!isValidMemberId(id)) throw new Error("Invalid member");
  await getAdminDb().doc(`members/${id}`).update({ tagIds: await existingTagIds(tagIds) });
  updateTag(MEMBERS_TAG);
}

export async function setRepositoryTags(idToken: string, input: string, tagIds: string[]): Promise<void> {
  await assertHeadAdmin(idToken);
  const fullName = parseRepository(input);
  if (!fullName) throw new Error("Invalid repository");
  await getAdminDb().doc(`repositories/${repositoryDocId(fullName)}`).update({ tagIds: await existingTagIds(tagIds) });
  updateTag(REPOSITORIES_TAG);
}

async function existingTagIds(tagIds: unknown): Promise<string[]> {
  const normalized = normalizeTagIds(tagIds);
  if (!normalized) throw new Error("Invalid tags");
  if (normalized.length === 0) return normalized;
  const db = getAdminDb();
  const tags = await db.getAll(...normalized.map((id) => db.doc(`tags/${id}`)));
  if (tags.some((tag) => !tag.exists)) throw new Error("Unknown tag");
  return normalized;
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
