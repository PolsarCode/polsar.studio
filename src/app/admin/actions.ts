"use server";

import { FieldValue } from "firebase-admin/firestore";
import { updateTag } from "next/cache";
import { isHeadAdmin } from "@/lib/admin";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
import { isValidMemberId, MEMBERS_TAG, normalizeMemberDetails, type MemberDetails } from "@/lib/members";
import { normalizeRepositoryDetails, parseRepository, repositoryDocId, REPOSITORIES_TAG, type RepositoryDetails } from "@/lib/repositories";
import { isValidDiscordWebhookUrl } from "@/lib/discord";
import { isValidTagId, normalizeTagName, TAGS_TAG } from "@/lib/tags";
import { deleteMemberPhoto, existingMemberIds, existingTagIds, storeMemberPhoto } from "@/lib/member-server";
import { createMemberInvite, listMemberInviteExpiries } from "@/lib/member-invites";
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
  const url = await storeMemberPhoto(id, formData.get("photo"));
  updateTag(MEMBERS_TAG);
  return url;
}

export async function createMemberEditLink(idToken: string, id: string): Promise<{ token: string; expiresAt: string }> {
  await assertHeadAdmin(idToken);
  if (!isValidMemberId(id)) throw new Error("Invalid member");
  const member = await getAdminDb().doc(`members/${id}`).get();
  if (!member.exists) throw new Error("Member not found");
  return createMemberInvite(id);
}

export async function listMemberEditLinkExpiries(idToken: string): Promise<Record<string, string>> {
  await assertHeadAdmin(idToken);
  return listMemberInviteExpiries();
}

export async function removeMember(idToken: string, id: string): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!isValidMemberId(id)) throw new Error("Invalid member");
  const ref = getAdminDb().doc(`members/${id}`);
  const member = await ref.get();
  const db = getAdminDb();
  const credited = await db.collection("repositories").where("memberIds", "array-contains", id).get();
  const batch = db.batch();
  credited.docs.forEach((repository) => batch.update(repository.ref, { memberIds: FieldValue.arrayRemove(id) }));
  batch.delete(ref);
  await batch.commit();
  await deleteMemberPhoto(member.get("photoUrl"));
  updateTag(MEMBERS_TAG);
  if (!credited.empty) updateTag(REPOSITORIES_TAG);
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

export async function addRepository(idToken: string, input: string): Promise<void> {
  await assertHeadAdmin(idToken);
  const fullName = parseRepository(input);
  if (!fullName) throw new Error("Invalid repository");
  const repositories = getAdminDb().collection("repositories");
  const last = await repositories.orderBy("order", "desc").limit(1).get();
  await repositories.doc(repositoryDocId(fullName)).create({ fullName, ...(last.empty ? {} : { order: Number(last.docs[0].get("order")) + 1 }), createdAt: FieldValue.serverTimestamp() });
  updateTag(REPOSITORIES_TAG);
}

export async function removeRepository(idToken: string, input: string): Promise<void> {
  await assertHeadAdmin(idToken);
  const fullName = parseRepository(input);
  if (!fullName) throw new Error("Invalid repository");
  await getAdminDb().doc(`repositories/${repositoryDocId(fullName)}`).delete();
  updateTag(REPOSITORIES_TAG);
}

export async function reorderRepositories(idToken: string, fullNames: string[]): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!Array.isArray(fullNames)) throw new Error("Invalid order");
  const ids = fullNames.map((fullName) => {
    const parsed = typeof fullName === "string" ? parseRepository(fullName) : null;
    if (!parsed) throw new Error("Invalid order");
    return repositoryDocId(parsed);
  });
  if (new Set(ids).size !== ids.length) throw new Error("Invalid order");
  const db = getAdminDb();
  const existing = await db.collection("repositories").select().get();
  if (existing.size !== ids.length || !existing.docs.every((repository) => ids.includes(repository.id))) throw new Error("Repositories changed");
  const batch = db.batch();
  ids.forEach((id, index) => batch.update(db.doc(`repositories/${id}`), { order: index }));
  await batch.commit();
  updateTag(REPOSITORIES_TAG);
}

export async function addTag(idToken: string, name: string): Promise<void> {
  await assertHeadAdmin(idToken);
  const normalized = normalizeTagName(name);
  if (!normalized) throw new Error("Invalid tag");
  const tags = getAdminDb().collection("tags");
  const existing = await tags.get();
  if (existing.docs.some((tag) => String(tag.get("name") ?? "").toLowerCase() === normalized.toLowerCase())) throw new Error("Tag already exists");
  const highest = existing.docs.reduce<number | null>((max, tag) => {
    const order = tag.get("order");
    return typeof order === "number" && Number.isFinite(order) && (max === null || order > max) ? order : max;
  }, null);
  await tags.add({ name: normalized, ...(highest === null ? {} : { order: highest + 1 }), createdAt: FieldValue.serverTimestamp() });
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

export async function reorderTags(idToken: string, ids: string[]): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!Array.isArray(ids) || !ids.every(isValidTagId) || new Set(ids).size !== ids.length) throw new Error("Invalid order");
  const db = getAdminDb();
  const existing = await db.collection("tags").select().get();
  if (existing.size !== ids.length || !existing.docs.every((tag) => ids.includes(tag.id))) throw new Error("Tags changed");
  const batch = db.batch();
  ids.forEach((id, index) => batch.update(db.doc(`tags/${id}`), { order: index }));
  await batch.commit();
  updateTag(TAGS_TAG);
}

export async function setMemberHidden(idToken: string, id: string, hidden: boolean): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!isValidMemberId(id) || typeof hidden !== "boolean") throw new Error("Invalid member");
  await getAdminDb().doc(`members/${id}`).update({ hidden });
  updateTag(MEMBERS_TAG);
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

export async function setRepositoryMembers(idToken: string, input: string, memberIds: string[]): Promise<void> {
  await assertHeadAdmin(idToken);
  const fullName = parseRepository(input);
  if (!fullName) throw new Error("Invalid repository");
  await getAdminDb().doc(`repositories/${repositoryDocId(fullName)}`).update({ memberIds: await existingMemberIds(memberIds) });
  updateTag(REPOSITORIES_TAG);
}

export async function updateRepository(idToken: string, input: string, details: RepositoryDetails): Promise<RepositoryDetails> {
  await assertHeadAdmin(idToken);
  const fullName = parseRepository(input);
  if (!fullName) throw new Error("Invalid repository");
  const normalized = normalizeRepositoryDetails(details ?? {});
  if (!normalized) throw new Error("Invalid repository details");
  await getAdminDb().doc(`repositories/${repositoryDocId(fullName)}`).update(normalized);
  updateTag(REPOSITORIES_TAG);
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
