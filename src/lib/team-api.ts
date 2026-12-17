import { cacheLife } from "next/cache";

export type TeamTag = { id: string; name: string };
export type TeamPerson = { id: string; name: string; jobTitle: string; department: string; pictureUrl: string | null; linkedin: string; github: string; website: string; tags: string[] };
export type TeamRepository = { id: string; fullName: string; name: string; website: string; tags: string[]; members: { id: string; name: string; jobTitle: string }[]; description: string; language: string | null; coverUrl: string | null };

const TIMEOUT_MS = 8000;

async function read<T>(path: string): Promise<T[]> {
  "use cache";
  const key = process.env.TEAM_API_KEY;
  const base = (process.env.TEAM_API_URL || "https://team.polsar.studio").replace(/\/+$/, "");
  try {
    if (!key) throw new Error("TEAM_API_KEY is not set");
    const response = await fetch(`${base}/api/v1${path}`, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) throw new Error(`Polsar Team answered ${response.status}`);
    const { items } = (await response.json()) as { items: T[] };
    cacheLife("minutes");
    return items;
  } catch (error) {
    console.error(`Could not read ${path} from Polsar Team:`, error instanceof Error ? error.message : "unknown error");
    cacheLife("minutes");
    return [];
  }
}

export const getPeople = () => read<TeamPerson>("/people");
export const getTeamRepositories = () => read<TeamRepository>("/repositories");
export const getTags = () => read<TeamTag>("/tags");
