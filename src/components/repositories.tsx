import { cacheLife, cacheTag } from "next/cache";
import { getGithubRepository, type GithubRepository } from "@/lib/github";
import { listRepositories, REPOSITORIES_TAG } from "@/lib/repositories";
import { PLACEHOLDER_REPOSITORIES } from "@/lib/placeholder-content";

const COVER_COLORS = ["bg-mint", "bg-sky", "bg-coral", "bg-grape", "bg-sun", "bg-rose"];

const COVER_SHAPES = [
  <>
    <div className="absolute -bottom-10 -left-6 size-36 rounded-full bg-white/45" />
    <div className="absolute top-5 right-6 h-16 w-24 rounded-full bg-white/30" />
  </>,
  <>
    <div className="absolute top-0 right-0 size-28 rounded-bl-full bg-white/45" />
    <div className="absolute bottom-5 left-6 h-10 w-32 rounded-full bg-white/30" />
  </>,
  <>
    <div className="absolute top-1/2 left-1/2 size-28 -translate-x-1/2 -translate-y-1/2 rounded-[2rem] bg-white/40 rotate-12" />
    <div className="absolute right-6 bottom-4 size-10 rounded-full bg-white/50" />
  </>,
];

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

export async function getRepositories(): Promise<GithubRepository[]> {
  const repositories = await Promise.all((await getRepositoryNames()).map(getGithubRepository));
  return repositories.length > 0 ? repositories : PLACEHOLDER_REPOSITORIES;
}

export async function RepositoryGrid({ limit }: { limit?: number }) {
  const repositories = (await getRepositories()).slice(0, limit);
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-5 sm:gap-6">
      {repositories.map((repository, index) => {
        const name = repository.fullName.split("/")[1];
        const tags = [...new Set([repository.language, ...repository.topics].filter((tag): tag is string => Boolean(tag)))].slice(0, 4);
        return (
          <li key={repository.fullName} className="scroll-rise min-w-0">
            <a href={repository.url} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-line bg-surface transition hover:-translate-y-1 hover:shadow-[0_12px_30px_-12px_rgb(46_41_37/0.25)]">
              <div aria-hidden="true" className={`relative h-28 overflow-hidden sm:h-36 ${COVER_COLORS[index % COVER_COLORS.length]}`}>
                {COVER_SHAPES[index % COVER_SHAPES.length]}
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
                <p className="font-display text-xl break-words underline-offset-4 group-hover:underline">{name}</p>
                {repository.description && <p className="text-[0.9375rem] text-muted break-words">{repository.description}</p>}
                {tags.length > 0 && (
                  <ul className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <li key={tag} className="rounded-full bg-background px-3 py-1 text-xs text-muted">
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-auto pt-2 text-sm font-semibold">
                  View on GitHub <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                </p>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
