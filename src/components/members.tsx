import Image from "next/image";
import { cacheLife, cacheTag } from "next/cache";
import { githubProfileUrl, linkedinProfileUrl, listMembers, memberPhotoUrl, MEMBERS_TAG, type MemberProfile } from "@/lib/members";
import { getCachedTags } from "@/lib/cached-tags";
import { resolveTagNames } from "@/lib/tags";
import { TagList } from "@/components/tag-list";
import { TagFilter } from "@/components/tag-filter";

const TILE_COLORS = ["bg-sky", "bg-mint", "bg-grape", "bg-coral", "bg-sun", "bg-rose"];

export type Member = { id: string; name: string; position: string; avatarUrl: string; linkedinUrl: string; githubUrl: string; websiteUrl: string; tags: string[] };

async function getMemberProfiles(): Promise<MemberProfile[]> {
  "use cache";
  cacheTag(MEMBERS_TAG);
  try {
    const result = await listMembers();
    cacheLife("hours");
    return result;
  } catch {
    cacheLife("minutes");
    return [];
  }
}

export async function getMembers(): Promise<Member[]> {
  const [profiles, tags] = await Promise.all([getMemberProfiles(), getCachedTags()]);
  return profiles.map(({ id, name, position, linkedin, github, website, photoUrl, tagIds }) => ({
    id,
    name,
    position,
    avatarUrl: memberPhotoUrl({ photoUrl, github }),
    linkedinUrl: linkedin ? linkedinProfileUrl(linkedin) : "",
    githubUrl: github ? githubProfileUrl(github) : "",
    websiteUrl: website,
    tags: resolveTagNames(tagIds, tags),
  }));
}

function initials(name: string) {
  return name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
}

export async function MemberGrid({ limit, filterable = false }: { limit?: number; filterable?: boolean }) {
  const members = (await getMembers()).slice(0, limit);
  if (members.length === 0) return <p className="text-muted">No members yet.</p>;
  const cards = members.map((member, index) => {
    return (
      <li key={member.id} className="scroll-rise min-w-0">
        <div className="group flex h-full flex-col">
          <div className={`relative aspect-[4/5] overflow-hidden rounded-3xl transition duration-300 hover:scale-[1.02] hover:shadow-[0_12px_30px_-12px_rgb(46_41_37/0.25)] ${member.avatarUrl ? "bg-line" : TILE_COLORS[index % TILE_COLORS.length]}`}>
            {member.avatarUrl ? (
              <Image src={member.avatarUrl} alt={member.name} fill sizes="(min-width: 1024px) 20rem, 50vw" className="object-cover" />
            ) : (
              <div role="img" aria-label={member.name} className="flex size-full justify-center pt-[24%] font-display text-5xl text-[#2e2925] sm:text-6xl">
                {initials(member.name)}
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/45 to-transparent p-3 pt-16 text-white sm:p-5 sm:pt-24">
              <p className="font-display text-lg leading-tight break-words sm:text-2xl">{member.name}</p>
              {member.position && <p className="mt-1 text-xs font-medium break-words text-white/90 sm:text-sm">{member.position}</p>}
              <TagList tags={member.tags} tone="overlay" title={member.name} visible={1} className="mt-2" />
              {(member.linkedinUrl || member.githubUrl || member.websiteUrl) && (
                <div className="mt-2 flex gap-1.5 sm:mt-3 sm:gap-2">
                  {member.linkedinUrl && <SocialLink href={member.linkedinUrl} label={`${member.name} on LinkedIn`} icon={LINKEDIN_ICON} />}
                  {member.githubUrl && <SocialLink href={member.githubUrl} label={`${member.name} on GitHub`} icon={GITHUB_ICON} />}
                  {member.websiteUrl && <SocialLink href={member.websiteUrl} label={`${member.name}'s website`} icon={WEBSITE_ICON} outline />}
                </div>
              )}
            </div>
          </div>
        </div>
      </li>
    );
  });
  if (filterable) {
    const order = (await getCachedTags()).map((tag) => tag.name);
    const rank = (tag: string) => (order.includes(tag) ? order.indexOf(tag) : order.length);
    const tags = [...new Set(members.flatMap((member) => member.tags))].sort((a, b) => rank(a) - rank(b));
    return <TagFilter tags={tags} itemTags={members.map((member) => member.tags)} items={cards} className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4" />;
  }
  return <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">{cards}</ul>;
}

const LINKEDIN_ICON = "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z";
const GITHUB_ICON = "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12";

const WEBSITE_ICON = "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20";

function SocialLink({ href, label, icon, outline = false }: { href: string; label: string; icon: string; outline?: boolean }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="flex size-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#2e2925] focus-visible:bg-white focus-visible:text-[#2e2925] sm:size-9">
      <svg viewBox="0 0 24 24" fill={outline ? "none" : "currentColor"} stroke={outline ? "currentColor" : undefined} strokeWidth={outline ? 2 : undefined} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4">
        <path d={icon} />
      </svg>
    </a>
  );
}
