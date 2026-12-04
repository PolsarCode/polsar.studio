import { cacheLife, cacheTag } from "next/cache";
import { getGithubRepository } from "@/lib/github";
import { listRepositories, REPOSITORIES_TAG } from "@/lib/repositories";

async function getRepositoryNames(): Promise<string[]> {
  "use cache";
  cacheTag(REPOSITORIES_TAG);
  cacheLife("hours");
  try {
    return await listRepositories();
  } catch {
    return [];
  }
}

export async function Repositories() {
  const repositories = await Promise.all((await getRepositoryNames()).map(getGithubRepository));
  if (repositories.length === 0) return null;
  return (
    <section id="repositories" className="w-full max-w-4xl scroll-mt-16 px-6 py-16">
      <h2 className="text-center text-sm font-semibold uppercase tracking-widest text-zinc-500">Repositories</h2>
      <ul className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),17rem))] justify-center gap-4">
        {repositories.map((repository) => (
          <li key={repository.fullName} className="min-w-0">
            <a href={repository.url} target="_blank" rel="noopener noreferrer" className="flex h-full flex-col gap-3 rounded-2xl border border-zinc-200 p-6 text-left transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600">
              <p className="font-semibold break-words">{repository.fullName}</p>
              {repository.description && <p className="text-sm text-zinc-600 break-words dark:text-zinc-400">{repository.description}</p>}
              <p className="mt-auto flex gap-4 text-sm text-zinc-500">
                {repository.language && <span>{repository.language}</span>}
                <span>★ {repository.stars}</span>
              </p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
