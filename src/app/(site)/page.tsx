import Link from "next/link";
import { ChatDemo } from "@/components/chat-demo";
import { MemberEditModal } from "@/components/member-edit-modal";
import { MemberGrid } from "@/components/members";
import { Blobs, CallToAction, Marquee } from "@/components/page-blocks";
import { RepositoryGrid } from "@/components/repositories";
import { Eyebrow, SectionHeading } from "@/components/section-heading";
import { TechStack } from "@/components/tech-stack";
import { SERVICES, STEPS } from "@/lib/site-content";

export default function Home() {
  return (
    <main className="flex-1">
      <section className="relative isolate overflow-hidden">
        <Blobs />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 pt-14 pb-16 sm:gap-16 sm:pt-28 sm:pb-32 lg:grid-cols-[1.1fr_1fr]">
          <div className="enter">
            <Eyebrow accent="grape">AI product studio</Eyebrow>
            <h1 className="mt-5 text-[2.75rem] leading-[1.05] text-balance sm:mt-6 sm:text-7xl">
              When AI has to work, <em className="italic">craft</em> matters.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-pretty text-muted sm:mt-6 sm:text-xl">
              Polsar Studio designs, builds and runs AI-powered software, from agents and automations to full products, with the care to keep them working in production.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 sm:mt-10 sm:gap-4">
              <Link href="/contact" className="button">
                Start a project
              </Link>
              <Link href="/services" className="button button-secondary">
                What we do
              </Link>
            </div>
          </div>
          <ChatDemo />
        </div>
      </section>

      <Marquee />

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-16 sm:gap-14 sm:py-32 lg:grid-cols-[1fr_1.4fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading accent="sky" eyebrow="Our services" title="AI work, end to end" description="We take on the whole job, or the part you need help with." />
          <Link href="/services" className="button button-secondary mt-8">
            All services
          </Link>
        </div>
        <ol className="border-t border-line">
          {SERVICES.map(({ title, description, color }, index) => (
            <li key={title} className="scroll-from-right border-b border-line">
              <Link href="/services" className="group flex gap-4 py-6 sm:gap-6 sm:py-8">
                <span className={`flex size-10 shrink-0 sm:size-12 items-center justify-center rounded-full font-display text-lg text-[#2e2925] transition-transform duration-300 group-hover:scale-125 group-hover:rotate-12 ${color}`}>{index + 1}</span>
                <span>
                  <span className="block font-display text-xl underline-offset-4 group-hover:underline sm:text-3xl">{title}</span>
                  <span className="mt-2 block text-[0.9375rem] text-muted sm:text-base">{description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="relative isolate overflow-hidden bg-band">
        <div aria-hidden="true" className="scroll-spin absolute -top-20 right-[8%] -z-10 size-48 rounded-[3rem] bg-coral/70 dark:opacity-30" />
        <div aria-hidden="true" className="scroll-parallax absolute bottom-0 -left-16 -z-10 size-72 rounded-full bg-mint/70 [--parallax:-6rem] dark:opacity-30" />
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-32">
          <SectionHeading accent="mint" eyebrow="Our approach" title="Prototype fast, ship carefully" description="AI projects fail when they stay demos. Ours are built to reach production." />
          <ol className="mt-12 grid gap-10 sm:mt-16 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ title, description, color }, index) => (
              <li key={title} className="scroll-step">
                <div aria-hidden="true" className={`scroll-step-bar h-2 rounded-full ${color}`} />
                <p className="mt-6 text-sm font-semibold tracking-widest text-muted uppercase">Step {index + 1}</p>
                <h3 className="mt-2 text-3xl">{title}</h3>
                <p className="mt-3 text-muted">{description}</p>
              </li>
            ))}
          </ol>
          <Link href="/approach" className="button button-secondary mt-12 sm:mt-14">
            How we work
          </Link>
        </div>
      </section>

      <TechStack />

      <section className="mx-auto max-w-7xl px-6 py-16 sm:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6 sm:gap-8">
          <SectionHeading accent="rose" eyebrow="Our team" title="The people behind the studio" description="A small team of engineers who design, build and ship the work ourselves." />
          <Link href="/team" className="button button-secondary">
            Meet the team
          </Link>
        </div>
        <div className="mt-10 sm:mt-14">
          <MemberGrid limit={4} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-8">
        <div className="flex flex-wrap items-end justify-between gap-6 sm:gap-8">
          <SectionHeading accent="sun" eyebrow="Open source" title="Built in the open" description="Products and apps we've built, with the code on GitHub." />
          <Link href="/open-source" className="button button-secondary">
            All projects
          </Link>
        </div>
        <div className="mt-10 sm:mt-14">
          <RepositoryGrid limit={3} />
        </div>
      </section>

      <CallToAction />
      <MemberEditModal />
    </main>
  );
}
