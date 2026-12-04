import { Members } from "@/components/members";
import { Repositories } from "@/components/repositories";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Polsar Studio</h1>
      <p className="text-zinc-500">Coming soon.</p>
      <Members />
      <Repositories />
    </main>
  );
}
