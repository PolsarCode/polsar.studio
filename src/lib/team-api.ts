import { cacheLife } from "next/cache";

export type TeamTag = { id: string; name: string };
export type TeamPerson = { id: string; name: string; jobTitle: string; department: string; pictureUrl: string | null; linkedin: string; github: string; website: string; tags: string[] };
export type TeamRepository = { id: string; fullName: string; name: string; website: string; tags: string[]; members: { id: string; name: string; jobTitle: string }[]; description: string; language: string | null; topics?: string[]; coverUrl: string | null };

const TIMEOUT_MS = 8000;

async function read<T>(path: string): Promise<T[]> {
  "use cache";
  const base = process.env.TEAM_API_URL?.replace(/\/+$/, "");
  if (!base) {
    console.error(`TEAM_API_URL is not set, so ${path} cannot be read from Polsar Team.`);
    cacheLife("minutes");
    return [];
  }
  try {
    const response = await fetch(`${base}/api/v1${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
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
