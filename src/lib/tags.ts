import { collection, getDocs, orderBy, query } from "firebase/firestore/lite";
import { getFirebaseDb } from "@/lib/firebase";

export const TAGS_TAG = "tags";
export const TAG_NAME_MAX_LENGTH = 40;

const TAG_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const MAX_TAGS_PER_ITEM = 50;

export type Tag = { id: string; name: string; locked: boolean };

export function isValidTagId(id: unknown): id is string {
  return typeof id === "string" && TAG_ID_PATTERN.test(id);
}

export function normalizeTagName(name: unknown): string | null {
  if (typeof name !== "string") return null;
  const normalized = name.trim().replace(/\s+/g, " ");
  return normalized.length > 0 && normalized.length <= TAG_NAME_MAX_LENGTH ? normalized : null;
}

export function normalizeTagIds(ids: unknown): string[] | null {
  if (!Array.isArray(ids) || !ids.every(isValidTagId)) return null;
  const unique = [...new Set(ids)];
  return unique.length <= MAX_TAGS_PER_ITEM ? unique : null;
}

export function readTagIds(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter(isValidTagId))] : [];
}

export function resolveTagNames(tagIds: string[], tags: Tag[]): string[] {
  const selected = new Set(tagIds);
  return tags.filter((tag) => selected.has(tag.id)).map((tag) => tag.name);
}

export async function listTags(): Promise<Tag[]> {
  const snapshot = await getDocs(query(collection(getFirebaseDb(), "tags"), orderBy("createdAt")));
  const rank = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : Infinity);
  const sorted = snapshot.docs.map((tag) => ({ tag, rank: rank(tag.get("order")) })).sort((a, b) => (a.rank === b.rank ? 0 : a.rank < b.rank ? -1 : 1));
  return sorted.map(({ tag }) => ({ id: tag.id, name: normalizeTagName(tag.get("name")) ?? "", locked: tag.get("locked") === true })).filter((tag) => tag.name);
}
