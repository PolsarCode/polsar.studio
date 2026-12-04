import Image from "next/image";
import { cacheLife, cacheTag } from "next/cache";
import { SectionHeading } from "@/components/section-heading";
import { getGithubMember } from "@/lib/github";
import { listMemberLogins, MEMBERS_TAG } from "@/lib/members";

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

export async function Members() {
  const members = await Promise.all((await getMemberLogins()).map(getGithubMember));
  if (members.length === 0) return null;
  return (
    <section id="members" className="mx-auto w-full max-w-6xl scroll-mt-16 px-6 py-24">
      <SectionHeading accent="emerald" eyebrow="Team" title="The people behind the studio" description="A small team of engineers who design, build and ship the work ourselves." />
      <ul className="mt-12 grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),17rem))] justify-center gap-4">
        {members.map((member) => (
          <li key={member.login} className="min-w-0">
            <a href={member.url} target="_blank" rel="noopener noreferrer" className="flex h-full flex-col items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-6 dark:bg-zinc-900/40 text-center transition-colors hover:border-emerald-500/60 hover:shadow-lg hover:shadow-emerald-500/10 dark:border-zinc-800 dark:hover:border-emerald-400/50">
              <Image src={member.avatarUrl} alt={member.name} width={80} height={80} className="rounded-full ring-4 ring-emerald-500/15" />
              <div className="min-w-0">
                <p className="font-semibold break-words">{member.name}</p>
                <p className="text-sm text-zinc-500 break-words">@{member.login}</p>
              </div>
              {member.bio && <p className="text-sm text-zinc-600 break-words dark:text-zinc-400">{member.bio}</p>}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
