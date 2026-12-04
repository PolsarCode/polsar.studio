import { cacheLife, cacheTag } from "next/cache";
import { SectionHeading } from "@/components/section-heading";
import { getGithubRepository } from "@/lib/github";
import { listRepositories, REPOSITORIES_TAG } from "@/lib/repositories";

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  Rust: "#dea584",
  Go: "#00add8",
  Swift: "#f05138",
  Kotlin: "#a97bff",
  Java: "#b07219",
  Dart: "#00b4ab",
  Ruby: "#701516",
  PHP: "#4f5d95",
  "C#": "#178600",
  "C++": "#f34b7d",
  C: "#555555",
  HTML: "#e34c26",
  CSS: "#663399",
  Shell: "#89e051",
  Vue: "#41b883",
  Svelte: "#ff3e00",
};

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
    <section id="repositories" className="mx-auto w-full max-w-6xl scroll-mt-16 px-6 py-24">
      <SectionHeading accent="amber" eyebrow="Open source" title="Built in the open" description="Projects we've published on GitHub." />
      <ul className="mt-12 grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),17rem))] justify-center gap-4">
        {repositories.map((repository) => (
          <li key={repository.fullName} className="min-w-0">
            <a href={repository.url} target="_blank" rel="noopener noreferrer" className="flex h-full flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-6 dark:bg-zinc-900/40 text-left transition-colors hover:border-amber-500/60 hover:shadow-lg hover:shadow-amber-500/10 dark:border-zinc-800 dark:hover:border-amber-400/50">
              <p className="font-semibold break-words">{repository.fullName}</p>
              {repository.description && <p className="text-sm text-zinc-600 break-words dark:text-zinc-400">{repository.description}</p>}
              <p className="mt-auto flex gap-4 text-sm text-zinc-500">
                {repository.language && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full" style={{ backgroundColor: LANGUAGE_COLORS[repository.language] ?? "#a1a1aa" }} aria-hidden="true" />
                    {repository.language}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <span className="text-amber-500" aria-hidden="true">★</span>
                  {repository.stars}
                </span>
              </p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
