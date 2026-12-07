import Image from "next/image";
import { cacheLife, cacheTag } from "next/cache";
import { getGithubRepository, type GithubRepository } from "@/lib/github";
import { listRepositoryProfiles, REPOSITORIES_TAG, type RepositoryProfile } from "@/lib/repositories";
import { getCachedTags } from "@/lib/cached-tags";
import { resolveTagNames } from "@/lib/tags";
import { TagList } from "@/components/tag-list";
import { TagFilter } from "@/components/tag-filter";
import { getMembers, type Member } from "@/components/members";
import { RepositoryDetails } from "@/components/repository-details";
import { initials } from "@/lib/members";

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

export type Repository = GithubRepository & { tags: string[]; members: Member[]; name: string; website: string };

async function getRepositoryProfiles(): Promise<RepositoryProfile[]> {
  "use cache";
  cacheTag(REPOSITORIES_TAG);
  try {
    const result = await listRepositoryProfiles();
    cacheLife("hours");
    return result;
  } catch {
    cacheLife("minutes");
    return [];
  }
}

export async function getRepositories(): Promise<Repository[]> {
  const [profiles, tags, members] = await Promise.all([getRepositoryProfiles(), getCachedTags(), getMembers()]);
  return Promise.all(
    profiles.map(async ({ fullName, tagIds, memberIds, name, website }) => ({
      ...(await getGithubRepository(fullName)),
      tags: resolveTagNames(tagIds, tags),
      members: members.filter((member) => memberIds.includes(member.id)),
      name,
      website,
    })),
  );
}

export async function RepositoryGrid({ limit, filterable = false }: { limit?: number; filterable?: boolean }) {
  const repositories = (await getRepositories()).slice(0, limit);
  if (repositories.length === 0) return <p className="text-muted">No repositories yet.</p>;
  const cards = repositories.map((repository, index) => {
    const [owner, repositoryName] = repository.fullName.split("/");
    const name = repository.name || repositoryName;
    const coverClass = COVER_COLORS[index % COVER_COLORS.length];
    const cover = (
      <>
        {COVER_SHAPES[index % COVER_SHAPES.length]}
        <Image src={`https://opengraph.githubassets.com/1/${repository.fullName}`} alt="" fill sizes="(min-width: 640px) 36rem, 100vw" className="object-cover" />
      </>
    );
    const tags = repository.tags.length > 0 ? repository.tags : [...new Set([repository.language, ...repository.topics].filter((tag): tag is string => Boolean(tag)))];
    return (
      <li key={repository.fullName} className="scroll-rise min-w-0">
        <div className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-line bg-surface transition duration-300 hover:scale-[1.02] hover:shadow-[0_12px_30px_-12px_rgb(46_41_37/0.25)]">
          <div aria-hidden="true" className={`relative aspect-[1200/630] overflow-hidden ${coverClass}`}>
            {cover}
          </div>
          <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
            <RepositoryDetails name={name} owner={owner} description={repository.description} url={repository.url} tags={tags} members={repository.members} website={repository.website} coverClass={coverClass} cover={cover} />
            {repository.description && <p className="text-[0.9375rem] text-muted break-words">{repository.description}</p>}
            <TagList tags={tags} tone="surface" title={name} visible={1} className="relative z-10" />
            <div className="mt-auto flex items-center justify-between gap-3 pt-2">
              <p className="text-sm font-semibold">
                View details <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
              </p>
              <MemberStack members={repository.members} />
            </div>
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

const STACK_LIMIT = 4;

function MemberStack({ members }: { members: Member[] }) {
  if (members.length === 0) return null;
  const shown = members.slice(0, STACK_LIMIT);
  const extra = members.length - shown.length;
  return (
    <ul aria-label={`Built by ${members.map((member) => member.name).join(", ")}`} className="flex shrink-0 -space-x-2">
      {shown.map((member, index) => (
        <li key={member.id} title={member.name} className="relative size-8 overflow-hidden rounded-full bg-line ring-2 ring-surface">
          {member.avatarUrl ? (
            <Image src={member.avatarUrl} alt={member.name} fill sizes="2rem" className="object-cover" />
          ) : (
            <span role="img" aria-label={member.name} className={`flex size-full items-center justify-center text-[0.625rem] font-semibold text-[#2e2925] ${COVER_COLORS[index % COVER_COLORS.length]}`}>
              {initials(member.name)}
            </span>
          )}
        </li>
      ))}
      {extra > 0 && (
        <li title={members.slice(STACK_LIMIT).map((member) => member.name).join(", ")} className="flex size-8 items-center justify-center rounded-full bg-background text-[0.625rem] font-semibold text-muted ring-2 ring-surface">
          +{extra}
        </li>
      )}
    </ul>
  );
}
