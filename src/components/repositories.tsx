import { cacheLife, cacheTag } from "next/cache";
import { getGithubRepository, type GithubRepository } from "@/lib/github";
import { listRepositories, REPOSITORIES_TAG } from "@/lib/repositories";
import { PLACEHOLDER_REPOSITORIES, PLACEHOLDER_REPOSITORY_DETAILS } from "@/lib/placeholder-content";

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
        const details = PLACEHOLDER_REPOSITORY_DETAILS[index % PLACEHOLDER_REPOSITORY_DETAILS.length];
        const [owner, name] = repository.fullName.split("/");
        return (
          <li key={repository.fullName} className="scroll-rise min-w-0">
            <a href={repository.url} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-line bg-surface transition hover:-translate-y-1 hover:shadow-[0_12px_30px_-12px_rgb(46_41_37/0.25)]">
              <div aria-hidden="true" className={`relative h-28 overflow-hidden sm:h-36 ${COVER_COLORS[index % COVER_COLORS.length]}`}>
                {COVER_SHAPES[index % COVER_SHAPES.length]}
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
                <p className="text-sm text-muted">{owner}</p>
                <p className="-mt-2 font-display text-xl break-words underline-offset-4 group-hover:underline">{name}</p>
                {repository.description && <p className="text-[0.9375rem] text-muted break-words">{repository.description}</p>}
                <ul className="flex flex-wrap gap-2">
                  {details.topics.map((topic) => (
                    <li key={topic} className="rounded-full bg-background px-3 py-1 text-xs text-muted">
                      {topic}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto border-t border-line pt-4 text-sm text-muted">
                  <p className="flex flex-wrap gap-x-4 gap-y-1">
                    {repository.language && <span>{repository.language}</span>}
                    <span>★ {repository.stars}</span>
                    <span>{details.forks} forks</span>
                  </p>
                  <p className="mt-1.5 text-xs">{details.updated}</p>
                </div>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
