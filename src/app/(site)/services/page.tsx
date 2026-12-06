import type { Metadata } from "next";
import { CallToAction, PageHero } from "@/components/page-blocks";
import { TechStack } from "@/components/tech-stack";
import { SERVICES } from "@/lib/site-content";

const title = "Services · Polsar Studio";
const description = "AI product development, agents, retrieval, LLM integration, evaluation and strategy.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: "Polsar Studio", title, description, url: "/services" },
  twitter: { card: "summary_large_image", title, description },
};

export default function ServicesPage() {
  return (
    <main className="flex-1">
      <PageHero eyebrow="Our services" accent="sky" colors={["bg-sky", "bg-mint", "bg-rose"]} title="AI work, end to end" description="We take on the whole job, or the part you need help with. Every engagement is run by the people who build it." />
      <section className="mx-auto max-w-7xl px-6 py-16 sm:py-32">
        <ul className="grid gap-5 sm:gap-6 md:grid-cols-2">
          {SERVICES.map(({ title, description, color, includes }, index) => (
            <li key={title} className={`group relative isolate overflow-hidden rounded-[2rem] border border-line bg-surface p-6 sm:p-10 ${index % 2 === 0 ? "scroll-from-left" : "scroll-from-right"}`}>
              <div aria-hidden="true" className={`absolute -top-16 -right-16 -z-10 size-48 rounded-full transition-transform duration-500 group-hover:scale-[9] ${color}`} />
              <p className="text-sm font-semibold tracking-widest text-muted uppercase group-hover:text-[#2e2925]/70">0{index + 1}</p>
              <h2 className="mt-3 text-[1.75rem] leading-tight text-balance sm:mt-4 group-hover:text-[#2e2925] sm:text-4xl">{title}</h2>
              <p className="mt-4 max-w-md text-muted group-hover:text-[#2e2925]/80">{description}</p>
              <ul className="mt-6 flex flex-wrap gap-2 sm:mt-8">
                {includes.map((item) => (
                  <li key={item} className="rounded-full border border-line px-3 py-1 text-xs sm:px-3.5 sm:py-1.5 sm:text-sm group-hover:border-[#2e2925]/20 group-hover:text-[#2e2925]">
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>
      <div className="border-t border-line">
        <TechStack />
      </div>
      <CallToAction title="Not sure which of these you need?" description="Most projects mix a few. Tell us the problem and we'll suggest where to start." />
    </main>
  );
}
