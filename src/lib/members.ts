import { collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp, setDoc } from "firebase/firestore/lite";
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

export async function addMember(login: string): Promise<void> {
  await setDoc(doc(getFirebaseDb(), "members", login.toLowerCase()), { login, createdAt: serverTimestamp() });
}

export async function removeMember(login: string): Promise<void> {
  await deleteDoc(doc(getFirebaseDb(), "members", login.toLowerCase()));
}
