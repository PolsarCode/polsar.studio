import { collection, getDocs, orderBy, query } from "firebase/firestore/lite";
import { getFirebaseDb } from "@/lib/firebase";

export const MEMBERS_TAG = "members";

const GITHUB_LOGIN_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;

export function isValidGithubLogin(login: string): boolean {
  return GITHUB_LOGIN_PATTERN.test(login);
}

export async function listMemberLogins(): Promise<string[]> {
  const snapshot = await getDocs(query(collection(getFirebaseDb(), "members"), orderBy("createdAt")));
  return snapshot.docs.map((member) => member.get("login") as string);
}
