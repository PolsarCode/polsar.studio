import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { ContactForm } from "@/components/contact-form";
import { Blobs } from "@/components/page-blocks";
import { Eyebrow } from "@/components/section-heading";

const title = "Contact · Polsar Studio";
const description = "Tell Polsar Studio about your AI project.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: "Polsar Studio", title, description, url: "/contact" },
  twitter: { card: "summary_large_image", title, description },
};

const NEXT_STEPS = [
  { title: "We read your message", description: "A real person on the team reads every message, not a bot.", color: "bg-sky" },
  { title: "We reply by email", description: "With questions, first thoughts, or a time to talk it through.", color: "bg-grape" },
  { title: "We scope it together", description: "If it's a fit, we agree on a first milestone you can judge us by.", color: "bg-mint" },
];

export default function ContactPage() {
  return (
    <main className="relative isolate flex-1 overflow-hidden">
      <Blobs colors={["bg-grape", "bg-sun", "bg-sky"]} />
      <div className="mx-auto grid max-w-7xl gap-10 px-6 pt-14 pb-20 sm:gap-12 sm:py-28 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <div className="enter">
          <Eyebrow accent="grape">Contact</Eyebrow>
          <h1 className="mt-5 text-[2.75rem] leading-[1.05] text-balance sm:mt-6 sm:text-6xl">
            Let&apos;s talk about <em className="italic">your</em> project
          </h1>
          <p className="mt-6 text-lg text-pretty text-muted">Whether it&apos;s a new AI product, an agent for your team, or a feature in something you already run, tell us what you have in mind.</p>
          <h2 className="mt-10 text-2xl sm:mt-14">What happens next</h2>
          <ol className="mt-6 flex flex-col gap-6">
            {NEXT_STEPS.map(({ title, description, color }, index) => (
              <li key={title} className="enter flex gap-4 sm:gap-5" style={{ "--delay": `${200 + index * 120}ms` } as CSSProperties}>
                <span className={`flex size-11 shrink-0 items-center justify-center rounded-full font-display text-lg text-[#2e2925] ${color}`}>{index + 1}</span>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="mt-1 text-muted">{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="enter self-start rounded-[2rem] border border-line bg-surface p-5 shadow-[0_20px_50px_-24px_rgb(46_41_37/0.25)] [--delay:150ms] sm:p-10">
          <ContactForm />
        </div>
      </div>
    </main>
  );
}
