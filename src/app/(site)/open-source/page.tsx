import type { Metadata } from "next";
import { CallToAction, PageHero } from "@/components/page-blocks";
import { RepositoryGrid } from "@/components/repositories";

const title = "Open source · Polsar Studio";
const description = "Tools and libraries Polsar Studio has published on GitHub.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: "Polsar Studio", title, description, url: "/open-source" },
  twitter: { card: "summary_large_image", title, description },
};

export default function OpenSourcePage() {
  return (
    <main className="flex-1">
      <PageHero eyebrow="Open source" accent="sun" colors={["bg-sun", "bg-coral", "bg-sky"]} title="Built in the open" description="Tools and libraries we've published from our own work. Use them, fork them, tell us what breaks." />
      <section className="mx-auto max-w-7xl px-6 py-16 sm:py-32">
        <RepositoryGrid />
      </section>
      <CallToAction />
    </main>
  );
}
