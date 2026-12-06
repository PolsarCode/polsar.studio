import Image from "next/image";
import type { ReactNode } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { getGithubMember } from "@/lib/github";
import { linkedinProfileUrl, listMembers, MEMBERS_TAG, type MemberProfile } from "@/lib/members";
import { PLACEHOLDER_MEMBERS } from "@/lib/placeholder-content";

const TILE_COLORS = ["bg-sky", "bg-mint", "bg-grape", "bg-coral", "bg-sun", "bg-rose"];

export type Member = { id: string; name: string; position: string; location: string; avatarUrl: string; url: string };

async function getMemberProfiles(): Promise<MemberProfile[]> {
  "use cache";
  cacheTag(MEMBERS_TAG);
  cacheLife("hours");
  try {
    return await listMembers();
  } catch {
    return [];
  }
}

export async function getMembers(): Promise<Member[]> {
  const members = await Promise.all(
    (await getMemberProfiles()).map(async ({ id, name, position, linkedin, github, photoUrl }) => {
      const githubMember = github ? await getGithubMember(github) : null;
      return {
        id,
        name: name || githubMember?.name || "",
        position,
        location: githubMember?.location ?? "",
        avatarUrl: photoUrl || githubMember?.avatarUrl || "",
        url: linkedin ? linkedinProfileUrl(linkedin) : (githubMember?.url ?? ""),
      };
    }),
  );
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
        return (
          <li key={member.id} className="scroll-rise min-w-0">
            <MemberLink url={member.url}>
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
                  {member.position && <p className="mt-1 text-xs font-medium break-words text-white/90 sm:text-sm">{member.position}</p>}
                  {member.location && <p className="mt-0.5 text-xs break-words text-white/70 sm:text-sm">{member.location}</p>}
                </div>
              </div>
            </MemberLink>
          </li>
        );
      })}
    </ul>
  );
}

function MemberLink({ url, children }: { url: string; children: ReactNode }) {
  const className = "group flex h-full flex-col";
  return url ? (
    <a href={url} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <div className={className}>{children}</div>
  );
}
