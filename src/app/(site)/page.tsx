import { Members } from "@/components/members";
import { Repositories } from "@/components/repositories";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="sr-only">Polsar Studio</h1>
      <Members />
      <Repositories />
    </main>
  );
}
