import Image from "next/image";
import { cacheLife, cacheTag } from "next/cache";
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
    <section id="members" className="w-full max-w-4xl scroll-mt-16 px-6 py-16">
      <h2 className="text-center text-sm font-semibold uppercase tracking-widest text-zinc-500">Members</h2>
      <ul className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),17rem))] justify-center gap-4">
        {members.map((member) => (
          <li key={member.login} className="min-w-0">
            <a href={member.url} target="_blank" rel="noopener noreferrer" className="flex h-full flex-col items-center gap-3 rounded-2xl border border-zinc-200 p-6 text-center transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600">
              <Image src={member.avatarUrl} alt={member.name} width={80} height={80} className="rounded-full" />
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
