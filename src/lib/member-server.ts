import { del, put } from "@vercel/blob";
import sharp from "sharp";
import { getAdminDb } from "@/lib/firebase-admin";
import { MEMBER_PHOTO_HEIGHT, MEMBER_PHOTO_MAX_BYTES, MEMBER_PHOTO_WIDTH, normalizeMemberIds } from "@/lib/members";
import { normalizeTagIds } from "@/lib/tags";

const MEMBER_PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export async function storeMemberPhoto(id: string, photo: FormDataEntryValue | null): Promise<string> {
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
  return url;
}

export async function deleteMemberPhoto(url: unknown): Promise<void> {
  if (typeof url !== "string" || !url) return;
  await del(url).catch(() => undefined);
}

export async function existingTagIds(tagIds: unknown): Promise<string[]> {
  const normalized = normalizeTagIds(tagIds);
  if (!normalized) throw new Error("Invalid tags");
  if (normalized.length === 0) return normalized;
  const db = getAdminDb();
  const tags = await db.getAll(...normalized.map((id) => db.doc(`tags/${id}`)));
  if (tags.some((tag) => !tag.exists)) throw new Error("Unknown tag");
  return normalized;
}

export async function existingMemberIds(memberIds: unknown): Promise<string[]> {
  const normalized = normalizeMemberIds(memberIds);
  if (!normalized) throw new Error("Invalid members");
  if (normalized.length === 0) return normalized;
  const db = getAdminDb();
  const members = await db.getAll(...normalized.map((id) => db.doc(`members/${id}`)));
  if (members.some((member) => !member.exists)) throw new Error("Unknown member");
  return normalized;
}
