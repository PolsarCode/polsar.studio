import Image from "next/image";
import { cacheLife, cacheTag } from "next/cache";
import { getGithubMember, type GithubMember } from "@/lib/github";
import { listMemberLogins, MEMBERS_TAG } from "@/lib/members";
import { PLACEHOLDER_MEMBER_DETAILS, PLACEHOLDER_MEMBERS } from "@/lib/placeholder-content";

const TILE_COLORS = ["bg-sky", "bg-mint", "bg-grape", "bg-coral", "bg-sun", "bg-rose"];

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

function initials(name: string) {
  return name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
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
              <div className={`relative aspect-[4/5] overflow-hidden rounded-3xl ${member.avatarUrl ? "bg-line" : TILE_COLORS[index % TILE_COLORS.length]}`}>
                {member.avatarUrl ? (
                  <Image src={member.avatarUrl} alt={member.name} fill sizes="(min-width: 1024px) 20rem, 50vw" className="object-cover transition duration-500 group-hover:scale-105" />
                ) : (
                  <div role="img" aria-label={member.name} className="flex size-full justify-center pt-[24%] font-display text-5xl text-[#2e2925] sm:text-6xl">
                    {initials(member.name)}
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/45 to-transparent p-3 pt-16 text-white sm:p-5 sm:pt-24">
                  <p className="font-display text-lg leading-tight break-words underline-offset-4 group-hover:underline sm:text-2xl">{member.name}</p>
                  <p className="mt-1 text-xs font-medium text-white/90 sm:text-sm">{details.role}</p>
                  <p className="mt-0.5 text-xs break-words text-white/70 sm:text-sm">
                    @{member.login}
                    <span className="hidden sm:inline"> · {details.location}</span>
                  </p>
                  <ul className="mt-3 hidden flex-wrap gap-1.5 sm:flex">
                    {details.focus.map((focus) => (
                      <li key={focus} className="rounded-full bg-white/15 px-2.5 py-1 text-xs backdrop-blur-sm">
                        {focus}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
