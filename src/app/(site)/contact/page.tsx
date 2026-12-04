import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";

const title = "Contact · Polsar Studio";
const description = "Tell Polsar Studio about your AI project.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: "Polsar Studio", title, description, url: "/contact" },
  twitter: { card: "summary_large_image", title, description },
};

const NEXT_STEPS = [
  { title: "We read your message", description: "A real person on the team reads every message, not a bot.", color: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  { title: "We reply by email", description: "With questions, first thoughts, or a time to talk it through.", color: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
  { title: "We scope it together", description: "If it's a fit, we agree on a first milestone you can judge us by.", color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
];

export default function ContactPage() {
  return (
    <main className="relative isolate flex-1 overflow-hidden">
      <div aria-hidden="true" className="absolute top-0 left-1/4 -z-10 h-96 w-[40rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-brand/20 blur-3xl" />
      <div aria-hidden="true" className="absolute top-40 right-0 -z-10 size-96 rounded-full bg-violet-500/15 blur-3xl" />
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 sm:py-28 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">Contact</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Let&apos;s talk about{" "}
            <span className="bg-linear-to-r from-brand via-violet-500 to-cyan-400 bg-clip-text text-transparent">your project</span>
          </h1>
          <p className="mt-5 text-lg text-pretty text-zinc-600 dark:text-zinc-400">Whether it&apos;s a new AI product, an agent for your team, or a feature in something you already run, tell us what you have in mind.</p>
          <h2 className="mt-12 text-sm font-semibold">What happens next</h2>
          <ol className="mt-5 flex flex-col gap-5">
            {NEXT_STEPS.map(({ title, description, color }, index) => (
              <li key={title} className="flex gap-4">
                <span className={`flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-sm font-semibold ${color}`}>{index + 1}</span>
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white/80 p-6 shadow-xl shadow-zinc-900/5 backdrop-blur sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/70 dark:shadow-black/20">
          <ContactForm />
        </div>
      </div>
    </main>
  );
}
