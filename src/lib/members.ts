import { collection, getDocs, orderBy, query } from "firebase/firestore/lite";
import { getFirebaseDb } from "@/lib/firebase";
import { readTagIds } from "@/lib/tags";

export const MEMBERS_TAG = "members";

const GITHUB_LOGIN_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const LINKEDIN_USERNAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{2,99}$/;
const MEMBER_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;

export function isValidGithubLogin(login: string): boolean {
  return GITHUB_LOGIN_PATTERN.test(login);
}

export function isValidMemberId(id: unknown): id is string {
  return typeof id === "string" && MEMBER_ID_PATTERN.test(id);
}

export const MEMBER_NAME_MAX_LENGTH = 80;
export const MEMBER_POSITION_MAX_LENGTH = 60;
export const MEMBER_PHOTO_MAX_BYTES = 4 * 1024 * 1024;
export const MEMBER_PHOTO_WIDTH = 1080;
export const MEMBER_PHOTO_HEIGHT = 1350;

export type MemberDetails = { name: string; position: string; linkedin: string; github: string; website: string };

export type MemberProfile = MemberDetails & { id: string; photoUrl: string; tagIds: string[] };

export function normalizeMemberName(name: unknown): string | null {
  if (typeof name !== "string") return null;
  const trimmed = name.trim();
  return trimmed.length > 0 && trimmed.length <= MEMBER_NAME_MAX_LENGTH ? trimmed : null;
}

export function normalizeMemberPosition(position: unknown): string | null {
  if (typeof position !== "string") return null;
  const trimmed = position.trim();
  return trimmed.length <= MEMBER_POSITION_MAX_LENGTH ? trimmed : null;
}

export function normalizeLinkedinUsername(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const username = input
    .trim()
    .replace(/^(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/in\//i, "")
    .replace(/[/?#].*$/, "")
    .replace(/^@/, "");
  if (!username) return "";
  return LINKEDIN_USERNAME_PATTERN.test(username) ? username : null;
}

export function normalizeGithubLogin(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const login = input
    .trim()
    .replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i, "")
    .replace(/[/?#].*$/, "")
    .replace(/^@/, "");
  if (!login) return "";
  return isValidGithubLogin(login) ? login : null;
}

export const MEMBER_WEBSITE_MAX_LENGTH = 200;

export function normalizeWebsite(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed) return "";
  if (trimmed.length > MEMBER_WEBSITE_MAX_LENGTH) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".") ? url.href : null;
  } catch {
    return null;
  }
}

export function normalizeMemberDetails(details: Partial<Record<keyof MemberDetails, unknown>>): MemberDetails | null {
  const name = normalizeMemberName(details.name);
  const position = normalizeMemberPosition(details.position ?? "");
  const linkedin = normalizeLinkedinUsername(details.linkedin ?? "");
  const github = normalizeGithubLogin(details.github ?? "");
  const website = normalizeWebsite(details.website ?? "");
  if (name === null || position === null || linkedin === null || github === null || website === null) return null;
  return { name, position, linkedin, github, website };
}

export function linkedinProfileUrl(username: string): string {
  return `https://www.linkedin.com/in/${username}`;
}

export function githubProfileUrl(login: string): string {
  return `https://github.com/${login}`;
}

export function memberPhotoUrl({ photoUrl, github }: Pick<MemberProfile, "photoUrl" | "github">): string {
  return photoUrl || (github ? `https://avatars.githubusercontent.com/${github}` : "");
}

export async function listMembers(): Promise<MemberProfile[]> {
  const snapshot = await getDocs(query(collection(getFirebaseDb(), "members"), orderBy("createdAt")));
  const rank = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : Infinity);
  const sorted = snapshot.docs.map((member) => ({ member, rank: rank(member.get("order")) })).sort((a, b) => (a.rank === b.rank ? 0 : a.rank < b.rank ? -1 : 1));
  return sorted.map(({ member }) => ({
    id: member.id,
    name: normalizeMemberName(member.get("name")) ?? "",
    position: normalizeMemberPosition(member.get("position")) ?? "",
    linkedin: normalizeLinkedinUsername(member.get("linkedin") ?? "") ?? "",
    github: normalizeGithubLogin(member.get("github") ?? member.get("login") ?? "") ?? "",
    website: normalizeWebsite(member.get("website") ?? "") ?? "",
    photoUrl: typeof member.get("photoUrl") === "string" ? member.get("photoUrl") : "",
    tagIds: readTagIds(member.get("tagIds")),
  }));
}
