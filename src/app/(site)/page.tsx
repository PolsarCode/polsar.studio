import Link from "next/link";
import type { ReactNode } from "react";
import { Members } from "@/components/members";
import { Repositories } from "@/components/repositories";
import { SectionHeading } from "@/components/section-heading";

const ACCENTS = {
  blue: { chip: "bg-blue-500/10 text-blue-600 dark:text-blue-400", hover: "hover:border-blue-500/50 hover:shadow-blue-500/10" },
  violet: { chip: "bg-violet-500/10 text-violet-600 dark:text-violet-400", hover: "hover:border-violet-500/50 hover:shadow-violet-500/10" },
  emerald: { chip: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400", hover: "hover:border-emerald-500/50 hover:shadow-emerald-500/10" },
  cyan: { chip: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400", hover: "hover:border-cyan-500/50 hover:shadow-cyan-500/10" },
  rose: { chip: "bg-rose-500/10 text-rose-600 dark:text-rose-400", hover: "hover:border-rose-500/50 hover:shadow-rose-500/10" },
  amber: { chip: "bg-amber-500/10 text-amber-600 dark:text-amber-400", hover: "hover:border-amber-500/50 hover:shadow-amber-500/10" },
};

const SERVICES: { title: string; description: string; accent: keyof typeof ACCENTS; icon: ReactNode }[] = [
  {
    title: "AI product development",
    accent: "blue",
    description: "From idea to shipped product. We design and build web and mobile apps with AI at the core, not bolted on.",
    icon: <path d="M12 3l1.9 5.8L20 10.7l-5.1 3.7 1.9 5.9L12 16.6l-4.8 3.7 1.9-5.9L4 10.7l6.1-1.9L12 3Z" />,
  },
  {
    title: "Agents & automation",
    accent: "violet",
    description: "Agents that use your tools and data to take real work off your team's plate, with humans in the loop where it matters.",
    icon: <path d="M12 8V4H8m-4 8h16M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Zm3 6h.01M15 14h.01" />,
  },
  {
    title: "Knowledge & search",
    accent: "emerald",
    description: "Retrieval over your documents, tickets and code, so answers come from your sources and cite them.",
    icon: <path d="M21 21l-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z" />,
  },
  {
    title: "LLM integration",
    accent: "cyan",
    description: "Add AI features to the product you already have: model selection, prompts, tool use, streaming and cost control.",
    icon: <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />,
  },
  {
    title: "Evaluation & reliability",
    accent: "rose",
    description: "Test suites, evals and monitoring that tell you when quality slips, before your users do.",
    icon: <path d="M9 12l2 2 4-4M12 3l7 3v6c0 4.5-3 8.3-7 9-4-.7-7-4.5-7-9V6l7-3Z" />,
  },
  {
    title: "Strategy & prototyping",
    accent: "amber",
    description: "Not sure where AI fits? We find the use cases worth building and prove them with a working prototype.",
    icon: <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2Z" />,
  },
];

const STEPS = [
  { title: "Discover", color: "from-blue-500 to-cyan-400", description: "We learn your workflow, your data and what success looks like, then pick the problem worth solving first." },
  { title: "Prototype", color: "from-violet-500 to-fuchsia-400", description: "A working prototype on real data within weeks, so decisions are based on results, not slides." },
  { title: "Build", color: "from-emerald-500 to-teal-400", description: "We turn what works into production software: secure, tested, observable and built to scale." },
  { title: "Operate", color: "from-amber-500 to-orange-400", description: "Models and usage change. We monitor, evaluate and improve the system after launch." },
];

export default function Home() {
  return (
    <main className="flex-1">
      <section className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(113_113_122/0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgb(113_113_122/0.12)_1px,transparent_1px)] mask-[radial-gradient(ellipse_at_top,black_30%,transparent_70%)] bg-size-[48px_48px]" />
        <div aria-hidden="true" className="absolute top-0 left-1/2 -z-10 h-96 w-[48rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-brand/25 blur-3xl" />
        <div aria-hidden="true" className="absolute top-24 left-[10%] -z-10 size-72 rounded-full bg-violet-500/20 blur-3xl" />
        <div aria-hidden="true" className="absolute top-32 right-[10%] -z-10 size-72 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="mx-auto flex max-w-4xl flex-col items-center px-6 pt-24 pb-28 text-center sm:pt-32 sm:pb-36">
          <p className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/70 px-3 py-1 text-sm text-zinc-600 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand/60" />
              <span className="relative inline-flex size-2 rounded-full bg-brand" />
            </span>
            AI product studio
          </p>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            We build AI products that <span className="bg-linear-to-r from-brand via-violet-500 to-cyan-400 bg-clip-text text-transparent">actually ship</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-pretty text-zinc-600 sm:text-xl dark:text-zinc-400">
            Polsar Studio designs, builds and runs AI-powered software, from agents and automations to full products, with the engineering discipline to keep them working in production.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="inline-flex h-11 items-center rounded-md bg-linear-to-r from-brand to-violet-600 px-6 text-sm font-medium text-white shadow-lg shadow-brand/25 transition hover:brightness-110">
              Start a project
            </Link>
            <Link href="/#services" className="inline-flex h-11 items-center rounded-md border border-zinc-300 bg-white/70 px-6 text-sm font-medium backdrop-blur transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900/70 dark:hover:bg-zinc-800">
              What we do
            </Link>
          </div>
        </div>
      </section>

      <section id="services" className="mx-auto max-w-6xl scroll-mt-16 px-6 py-24">
        <SectionHeading eyebrow="Services" title="AI work, end to end" description="We take on the whole job, or the part you need help with." />
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map(({ title, description, accent, icon }) => (
            <li key={title} className={`rounded-2xl border border-zinc-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900/40 ${ACCENTS[accent].hover}`}>
              <div className={`flex size-10 items-center justify-center rounded-lg ${ACCENTS[accent].chip}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-5">
                  {icon}
                </svg>
              </div>
              <h3 className="mt-5 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="approach" className="relative isolate scroll-mt-16 overflow-hidden border-y border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/30">
        <div aria-hidden="true" className="absolute -right-24 -bottom-24 -z-10 size-96 rounded-full bg-violet-500/10 blur-3xl" />
        <div aria-hidden="true" className="absolute -top-24 -left-24 -z-10 size-96 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="mx-auto max-w-6xl px-6 py-24">
          <SectionHeading accent="violet" eyebrow="Approach" title="Prototype fast, ship carefully" description="AI projects fail when they stay demos. Ours are built to reach production." />
          <ol className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ title, description, color }, index) => (
              <li key={title} className="relative rounded-2xl border border-zinc-200 bg-white/70 p-6 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/60">
                <div className={`h-1 w-12 rounded-full bg-linear-to-r ${color}`} aria-hidden="true" />
                <p className={`mt-4 bg-linear-to-r ${color} bg-clip-text font-mono text-sm font-semibold text-transparent`}>{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Members />
      <Repositories />

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="relative isolate overflow-hidden rounded-3xl bg-ink px-6 py-16 text-center sm:px-16">
          <div aria-hidden="true" className="absolute -top-24 left-1/4 -z-10 h-64 w-[28rem] -translate-x-1/2 rounded-full bg-brand/50 blur-3xl" />
          <div aria-hidden="true" className="absolute right-0 -bottom-24 -z-10 h-64 w-[28rem] rounded-full bg-violet-500/40 blur-3xl" />
          <div aria-hidden="true" className="absolute top-1/2 left-0 -z-10 size-48 rounded-full bg-cyan-400/20 blur-3xl" />
          <h2 className="text-3xl font-semibold tracking-tight text-balance text-white sm:text-4xl">Have an AI idea? Let&apos;s build it.</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-pretty text-zinc-300">Tell us what you&apos;re working on. We&apos;ll get back to you about what it would take.</p>
          <Link href="/contact" className="mt-8 inline-flex h-11 items-center rounded-md bg-white px-6 text-sm font-medium text-ink transition-colors hover:bg-zinc-200">
            Get in touch
          </Link>
        </div>
      </section>
    </main>
  );
}
