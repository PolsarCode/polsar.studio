import { collection, getDocs, orderBy, query } from "firebase/firestore/lite";
import { getFirebaseDb } from "@/lib/firebase";
import { readTagIds } from "@/lib/tags";
import { normalizeMemberName, normalizeMemberPosition, normalizeLinkedinUsername, normalizeGithubLogin, normalizeWebsite, type MemberProfile } from "@/lib/member-details";

export * from "@/lib/member-details";

export const MEMBERS_TAG = "members";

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
    hidden: member.get("hidden") === true,
  }));
}
