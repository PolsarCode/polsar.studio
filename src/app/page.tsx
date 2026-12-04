import Link from "next/link";
import { Members } from "@/components/members";
import { Repositories } from "@/components/repositories";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Polsar Studio</h1>
      <p className="text-zinc-500">Coming soon.</p>
      <Members />
      <Repositories />
      <Link href="/contact" className="rounded-full border border-zinc-300 px-5 py-2 text-sm font-medium transition-colors hover:border-zinc-500 dark:border-zinc-700 dark:hover:border-zinc-500">
        Contact us
      </Link>
    </main>
  );
}
