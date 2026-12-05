import Image from "next/image";
import { cacheLife, cacheTag } from "next/cache";
import { getGithubMember, type GithubMember } from "@/lib/github";
import { listMemberLogins, MEMBERS_TAG } from "@/lib/members";
import { PLACEHOLDER_MEMBER_DETAILS, PLACEHOLDER_MEMBERS } from "@/lib/placeholder-content";

export const TILE_COLORS = ["bg-sky", "bg-mint", "bg-grape", "bg-coral", "bg-sun", "bg-rose"];

async function getMemberLogins(): Promise<string[]> {
  "use cache";
  cacheTag(MEMBERS_TAG);
  cacheLife("hours");
  try {
    return await listMemberLogins();
  } catch {
    return [];
  }
}

export async function getMembers(): Promise<GithubMember[]> {
  const members = await Promise.all((await getMemberLogins()).map(getGithubMember));
  return members.length > 0 ? members : PLACEHOLDER_MEMBERS;
}

export function MemberPortrait({ member, className = "" }: { member: GithubMember; className?: string }) {
  if (member.avatarUrl) {
    return <Image src={member.avatarUrl} alt={member.name} width={320} height={320} className={`rounded-full object-cover ${className}`} />;
  }
  const initials = member.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div role="img" aria-label={member.name} className={`flex items-center justify-center rounded-full bg-white/70 font-display text-[#2e2925] ${className}`}>
      {initials}
    </div>
  );
}

export async function MemberGrid({ limit }: { limit?: number }) {
  const members = (await getMembers()).slice(0, limit);
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
      {members.map((member, index) => {
        const details = PLACEHOLDER_MEMBER_DETAILS[index % PLACEHOLDER_MEMBER_DETAILS.length];
        return (
          <li key={member.login} className="scroll-rise min-w-0">
            <a href={member.url} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col">
              <div className={`relative aspect-[4/5] overflow-hidden rounded-3xl sm:rounded-[2rem] ${TILE_COLORS[index % TILE_COLORS.length]}`}>
                <div aria-hidden="true" className="absolute -top-1/4 -left-1/4 size-3/4 rounded-full bg-white/35" />
                <div aria-hidden="true" className="absolute right-0 bottom-0 h-1/3 w-1/2 rounded-tl-[2rem] bg-white/25" />
                <MemberPortrait member={member} className="absolute top-1/2 left-1/2 size-[64%] -translate-x-1/2 -translate-y-1/2 text-3xl transition duration-300 group-hover:scale-105 sm:text-4xl" />
              </div>
              <p className="mt-4 font-display text-lg leading-tight break-words sm:mt-5 sm:text-xl underline-offset-4 group-hover:underline">{member.name}</p>
              <p className="mt-1 text-sm font-medium">{details.role}</p>
              <p className="mt-0.5 text-sm text-muted break-words">
                @{member.login}
                <span className="hidden sm:inline"> · {details.location}</span>
              </p>
              {member.bio && <p className="mt-3 hidden text-[0.9375rem] text-muted break-words sm:block">{member.bio}</p>}
              <ul className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
                {details.focus.map((focus) => (
                  <li key={focus} className="rounded-full border border-line px-2.5 py-1 text-xs text-muted sm:px-3">
                    {focus}
                  </li>
                ))}
              </ul>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
