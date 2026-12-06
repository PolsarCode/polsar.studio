import { cacheLife, cacheTag } from "next/cache";
import { getGithubRepository, type GithubRepository } from "@/lib/github";
import { listRepositoryProfiles, REPOSITORIES_TAG, type RepositoryProfile } from "@/lib/repositories";
import { getCachedTags } from "@/lib/cached-tags";
import { resolveTagNames } from "@/lib/tags";
import { TagList } from "@/components/tag-list";
import { TagFilter } from "@/components/tag-filter";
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

export type Repository = GithubRepository & { tags: string[] };

async function getRepositoryProfiles(): Promise<RepositoryProfile[]> {
  "use cache";
  cacheTag(REPOSITORIES_TAG);
  cacheLife("hours");
  try {
    return await listRepositoryProfiles();
  } catch {
    return [];
  }
}

export async function getRepositories(): Promise<Repository[]> {
  const [profiles, tags] = await Promise.all([getRepositoryProfiles(), getCachedTags()]);
  const repositories = await Promise.all(profiles.map(async ({ fullName, tagIds }) => ({ ...(await getGithubRepository(fullName)), tags: resolveTagNames(tagIds, tags) })));
  return repositories.length > 0 ? repositories : PLACEHOLDER_REPOSITORIES.map((repository) => ({ ...repository, tags: [] }));
}

export async function RepositoryGrid({ limit, filterable = false }: { limit?: number; filterable?: boolean }) {
  const repositories = (await getRepositories()).slice(0, limit);
  const cards = repositories.map((repository, index) => {
    const name = repository.fullName.split("/")[1];
    const tags = repository.tags.length > 0 ? repository.tags : [...new Set([repository.language, ...repository.topics].filter((tag): tag is string => Boolean(tag)))];
    return (
      <li key={repository.fullName} className="scroll-rise min-w-0">
        <div className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-line bg-surface transition hover:-translate-y-1 hover:shadow-[0_12px_30px_-12px_rgb(46_41_37/0.25)]">
          <div aria-hidden="true" className={`relative h-28 overflow-hidden sm:h-36 ${COVER_COLORS[index % COVER_COLORS.length]}`}>
            {COVER_SHAPES[index % COVER_SHAPES.length]}
          </div>
          <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
            <a href={repository.url} target="_blank" rel="noopener noreferrer" className="font-display text-xl break-words underline-offset-4 group-hover:underline after:absolute after:inset-0 after:content-['']">
              {name}
            </a>
            {repository.description && <p className="text-[0.9375rem] text-muted break-words">{repository.description}</p>}
            <TagList tags={tags} tone="surface" className="relative z-10" />
            <p className="mt-auto pt-2 text-sm font-semibold">
              View on GitHub <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
            </p>
          </div>
        </div>
      </li>
    );
  });
  if (filterable) {
    const order = (await getCachedTags()).map((tag) => tag.name);
    const rank = (tag: string) => (order.includes(tag) ? order.indexOf(tag) : order.length);
    const tags = [...new Set(repositories.flatMap((repository) => repository.tags))].sort((a, b) => rank(a) - rank(b));
    return <TagFilter tags={tags} itemTags={repositories.map((repository) => repository.tags)} items={cards} className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-5 sm:gap-6" />;
  }
  return <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-5 sm:gap-6">{cards}</ul>;
}
