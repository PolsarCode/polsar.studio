import type { Metadata } from "next";
import { CallToAction, PageHero } from "@/components/page-blocks";
import { RepositoryGrid } from "@/components/repositories";

const title = "Open source · Polsar Studio";
const description = "Products and apps Polsar Studio has built, with the code on GitHub.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: "Polsar Studio", title, description, url: "/open-source" },
  twitter: { card: "summary_large_image", title, description },
};

export default function OpenSourcePage() {
  return (
    <main className="flex-1">
      <PageHero eyebrow="Open source" accent="sun" colors={["bg-sun", "bg-coral", "bg-sky"]} title="Built in the open" description="Products and apps we've built and shipped. The code is on GitHub, so you can see exactly how we work." />
      <section className="mx-auto max-w-7xl px-6 py-16 sm:py-32">
        <RepositoryGrid filterable />
      </section>
      <CallToAction />
    </main>
  );
}
