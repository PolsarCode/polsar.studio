import { collection, getDocs, orderBy, query } from "firebase/firestore/lite";
import { getFirebaseDb } from "@/lib/firebase";

export const MEMBERS_TAG = "members";

const GITHUB_LOGIN_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;

export function isValidGithubLogin(login: string): boolean {
  return GITHUB_LOGIN_PATTERN.test(login);
}

export const MEMBER_POSITION_MAX_LENGTH = 60;

export type MemberProfile = { login: string; position: string };

export function normalizeMemberPosition(position: unknown): string | null {
  if (typeof position !== "string") return null;
  const trimmed = position.trim();
  return trimmed.length <= MEMBER_POSITION_MAX_LENGTH ? trimmed : null;
}

export async function listMembers(): Promise<MemberProfile[]> {
  const snapshot = await getDocs(query(collection(getFirebaseDb(), "members"), orderBy("createdAt")));
  return snapshot.docs.map((member) => ({
    login: member.get("login") as string,
    position: normalizeMemberPosition(member.get("position")) ?? "",
  }));
}
