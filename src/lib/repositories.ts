import { collection, getDocs, orderBy, query } from "firebase/firestore/lite";
import { getFirebaseDb } from "@/lib/firebase";
import { isValidGithubLogin } from "@/lib/members";

export const REPOSITORIES_TAG = "repositories";

const GITHUB_REPO_NAME_PATTERN = /^[A-Za-z0-9._-]{1,100}$/;

export function parseRepository(input: string): string | null {
  const match = /^(?:https?:\/\/github\.com\/)?([^/\s]+)\/([^/\s]+?)(?:\.git)?\/?$/i.exec(input.trim());
  if (!match) return null;
  const [, owner, name] = match;
  if (!isValidGithubLogin(owner) || !GITHUB_REPO_NAME_PATTERN.test(name) || name === "." || name === "..") return null;
  return `${owner}/${name}`;
}

export function repositoryDocId(fullName: string): string {
  return fullName.toLowerCase().replace("/", "_");
}

export async function listRepositories(): Promise<string[]> {
  const snapshot = await getDocs(query(collection(getFirebaseDb(), "repositories"), orderBy("createdAt")));
  return snapshot.docs.map((repository) => repository.get("fullName") as string);
}
