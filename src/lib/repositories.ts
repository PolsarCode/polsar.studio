import { collection, getDocs, orderBy, query } from "firebase/firestore/lite";
import { getFirebaseDb } from "@/lib/firebase";
import { isValidGithubLogin, normalizeWebsite, readMemberIds } from "@/lib/members";
import { readTagIds } from "@/lib/tags";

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

export const REPOSITORY_NAME_MAX_LENGTH = 80;

export type RepositoryDetails = { name: string; website: string };

export function normalizeRepositoryDetails(details: Partial<Record<keyof RepositoryDetails, unknown>>): RepositoryDetails | null {
  if (typeof details.name !== "string") return null;
  const name = details.name.trim();
  const website = normalizeWebsite(details.website ?? "");
  if (name.length > REPOSITORY_NAME_MAX_LENGTH || website === null) return null;
  return { name, website };
}

export type RepositoryProfile = { fullName: string; tagIds: string[]; memberIds: string[] } & RepositoryDetails;

export async function listRepositoryProfiles(): Promise<RepositoryProfile[]> {
  const snapshot = await getDocs(query(collection(getFirebaseDb(), "repositories"), orderBy("createdAt")));
  const rank = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : Infinity);
  const sorted = snapshot.docs.map((repository) => ({ repository, rank: rank(repository.get("order")) })).sort((a, b) => (a.rank === b.rank ? 0 : a.rank < b.rank ? -1 : 1));
  return sorted.map(({ repository }) => ({ fullName: repository.get("fullName") as string, tagIds: readTagIds(repository.get("tagIds")), memberIds: readMemberIds(repository.get("memberIds")), ...(normalizeRepositoryDetails({ name: repository.get("name") ?? "", website: repository.get("website") ?? "" }) ?? { name: "", website: "" }) }));
}
