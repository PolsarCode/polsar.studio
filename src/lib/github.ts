import { cacheLife } from "next/cache";

export type GithubRepository = { fullName: string; description: string; url: string; language: string | null; topics: string[] };

export async function getGithubRepository(fullName: string): Promise<GithubRepository> {
  "use cache";
  cacheLife("hours");
  const fallback = { fullName, description: "", url: `https://github.com/${fullName}`, language: null, topics: [] };
  try {
    const response = await fetch(`https://api.github.com/repos/${fullName.split("/").map(encodeURIComponent).join("/")}`, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) return fallback;
    const data = await response.json();
    return { fullName: data.full_name ?? fullName, description: data.description ?? "", url: data.html_url ?? fallback.url, language: data.language ?? null, topics: Array.isArray(data.topics) ? data.topics : [] };
  } catch {
    return fallback;
  }
}
