import Link from "next/link";
import { Eyebrow, type Accent } from "@/components/section-heading";
import { MARQUEE_WORDS } from "@/lib/site-content";

export function Blobs({ colors = ["bg-sky", "bg-grape", "bg-sun"] }: { colors?: [string, string, string] | string[] }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className={`drift-a absolute -top-24 -left-20 size-[28rem] opacity-70 blur-2xl dark:opacity-25 ${colors[0]}`} />
      <div className={`drift-a drift-slow absolute top-10 right-[-8rem] size-[32rem] opacity-60 blur-2xl dark:opacity-20 ${colors[1]}`} />
      <div className={`drift-b absolute -bottom-40 left-1/3 size-[24rem] rounded-full opacity-60 blur-2xl dark:opacity-20 ${colors[2]}`} />
    </div>
  );
}

export function PageHero({ eyebrow, title, description, accent = "sky", colors }: { eyebrow: string; title: string; description: string; accent?: Accent; colors?: string[] }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      <Blobs colors={colors} />
      <div className="enter mx-auto max-w-7xl px-6 pt-14 pb-14 sm:pt-32 sm:pb-28">
        <Eyebrow accent={accent}>{eyebrow}</Eyebrow>
        <h1 className="mt-5 max-w-4xl text-[2.75rem] leading-[1.05] text-balance sm:mt-6 sm:text-7xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-pretty text-muted sm:mt-6 sm:text-xl">{description}</p>
      </div>
    </section>
  );
}

export function Marquee() {
  return (
    <div aria-hidden="true" className="group overflow-hidden border-y border-line py-6 sm:py-8">
      <div className="ticker flex w-max font-display text-4xl whitespace-nowrap group-hover:[animation-play-state:paused] sm:text-7xl">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center gap-10 pr-10">
            {MARQUEE_WORDS.map((word, index) => (
              <span key={word} className="flex items-center gap-10">
                {word}
                <span className={`inline-block size-6 rounded-full sm:size-9 ${["bg-sky", "bg-mint", "bg-coral", "bg-grape", "bg-sun"][index % 5]}`} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CallToAction({ title = "What does success look like for your AI project?", description = "Tell us what you're working on. We'll get back to you about what it would take." }: { title?: string; description?: string }) {
  return (
    <section className="px-4 py-16 sm:px-6 sm:py-32">
      <div className="scroll-tint relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-grape px-6 py-14 text-center sm:rounded-[2.5rem] text-[#2e2925] sm:px-16 sm:py-28">
        <div aria-hidden="true" className="scroll-spin absolute -top-16 -left-16 -z-10 size-56 rounded-[3rem] bg-white/35" />
        <div aria-hidden="true" className="scroll-parallax absolute -right-10 bottom-0 -z-10 size-64 rounded-full bg-white/30" />
        <div aria-hidden="true" className="drift-b absolute top-10 right-1/4 -z-10 size-16 rounded-full bg-white/50" />
        <h2 className="mx-auto max-w-3xl text-[2.25rem] leading-[1.1] text-balance sm:text-6xl">{title}</h2>
        <p className="mx-auto mt-5 max-w-xl text-base sm:text-lg text-pretty text-[#2e2925]/75">{description}</p>
        <Link href="/contact" className="button mt-10 bg-[#2e2925] text-[#fbf8f3]">
          Let&apos;s talk
        </Link>
      </div>
    </section>
  );
}
