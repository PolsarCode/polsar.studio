import { cacheLife } from "next/cache";

export type GithubMember = { login: string; name: string; location: string; avatarUrl: string; url: string };

export async function getGithubMember(login: string): Promise<GithubMember> {
  "use cache";
  cacheLife("hours");
  const fallback = { login, name: login, location: "", avatarUrl: `https://avatars.githubusercontent.com/${login}`, url: `https://github.com/${login}` };
  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(login)}`, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) return fallback;
    const data = await response.json();
    return { login: data.login ?? login, name: data.name || data.login || login, location: data.location ?? "", avatarUrl: data.avatar_url ?? fallback.avatarUrl, url: data.html_url ?? fallback.url };
  } catch {
    return fallback;
  }
}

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
