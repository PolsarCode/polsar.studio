import type { Metadata } from "next";
import { MemberGrid } from "@/components/members";
import { CallToAction, PageHero } from "@/components/page-blocks";

const title = "Team · Polsar Studio";
const description = "Meet the engineers and designers behind Polsar Studio.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: "Polsar Studio", title, description, url: "/team" },
  twitter: { card: "summary_large_image", title, description },
};

export default function TeamPage() {
  return (
    <main className="flex-1">
      <PageHero eyebrow="Our team" accent="rose" colors={["bg-rose", "bg-grape", "bg-mint"]} title="The people behind the studio" description="A small team of engineers and designers who design, build and ship the work ourselves. No hand-offs, no layers." />
      <section className="mx-auto max-w-7xl px-6 py-16 sm:py-32">
        <MemberGrid filterable />
      </section>
      <CallToAction title="Want to work with us?" description="Tell us about your project and you'll hear back from someone on this page." />
    </main>
  );
}
