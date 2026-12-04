import { cacheLife } from "next/cache";

export type GithubMember = { login: string; name: string; bio: string; avatarUrl: string; url: string };

export async function getGithubMember(login: string): Promise<GithubMember> {
  "use cache";
  cacheLife("hours");
  const fallback = { login, name: login, bio: "", avatarUrl: `https://avatars.githubusercontent.com/${login}`, url: `https://github.com/${login}` };
  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(login)}`, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) return fallback;
    const data = await response.json();
    return { login: data.login ?? login, name: data.name || data.login || login, bio: data.bio ?? "", avatarUrl: data.avatar_url ?? fallback.avatarUrl, url: data.html_url ?? fallback.url };
  } catch {
    return fallback;
  }
}
