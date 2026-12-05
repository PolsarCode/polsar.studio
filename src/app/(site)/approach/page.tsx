import type { Metadata } from "next";
import { CallToAction, PageHero } from "@/components/page-blocks";
import { SectionHeading } from "@/components/section-heading";
import { PRINCIPLES, STEPS } from "@/lib/site-content";

const title = "Approach · Polsar Studio";
const description = "How Polsar Studio takes AI projects from discovery to production.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: "Polsar Studio", title, description, url: "/approach" },
  twitter: { card: "summary_large_image", title, description },
};

export default function ApproachPage() {
  return (
    <main className="flex-1">
      <PageHero eyebrow="Our approach" accent="mint" colors={["bg-mint", "bg-sun", "bg-sky"]} title="Prototype fast, ship carefully" description="AI projects fail when they stay demos. Ours are built to reach production, and to keep working once they get there." />
      <section className="mx-auto max-w-7xl px-6 py-16 sm:py-32">
        <ol className="relative flex flex-col gap-14 sm:gap-20">
          {STEPS.map(({ title, description, color, duration }, index) => (
            <li key={title} className="grid items-center gap-6 sm:gap-10 md:grid-cols-2">
              <div className={`relative aspect-[4/3] overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] ${color} ${index % 2 === 1 ? "md:order-2" : ""} scroll-reveal`}>
                <div aria-hidden="true" className="scroll-spin absolute top-1/2 left-1/2 size-1/2 -translate-1/2 rounded-[2rem] bg-white/40" />
                <div aria-hidden="true" className="scroll-parallax absolute right-[10%] bottom-[10%] size-1/4 rounded-full bg-white/55 [--parallax:3rem]" />
                <span className="absolute top-5 left-6 font-display text-6xl sm:top-8 sm:left-8 sm:text-8xl text-[#2e2925]/80">{index + 1}</span>
              </div>
              <div className={index % 2 === 1 ? "scroll-from-left" : "scroll-from-right"}>
                <p className="text-sm font-semibold tracking-widest text-muted uppercase">{duration}</p>
                <h2 className="mt-2 text-[2.25rem] leading-tight sm:mt-3 sm:text-5xl">{title}</h2>
                <p className="mt-4 max-w-md text-base text-muted sm:mt-5 sm:text-lg">{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="bg-band">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-32">
          <SectionHeading accent="coral" eyebrow="What we believe" title="A few things we won't compromise on" />
          <ul className="mt-10 grid gap-x-10 gap-y-10 sm:mt-14 sm:grid-cols-2 sm:gap-y-12">
            {PRINCIPLES.map(({ title, description }) => (
              <li key={title} className="scroll-rise border-t-2 border-foreground pt-6">
                <h3 className="text-2xl">{title}</h3>
                <p className="mt-3 text-muted">{description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CallToAction />
    </main>
  );
}
