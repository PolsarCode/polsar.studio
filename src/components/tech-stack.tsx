import { SectionHeading } from "@/components/section-heading";
import { TECH_STACK } from "@/lib/tech-stack";

export function TechStack() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-16 sm:py-32">
      <SectionHeading accent="grape" eyebrow="Our stack" title="Proven tools, picked for the job" description="We build on technology we know inside out, from the database to the deploy." />
      <ul className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-5 lg:grid-cols-4">
        {TECH_STACK.map(({ name, category, color, description, icon }) => (
          <li key={name} className="scroll-rise group relative isolate overflow-hidden rounded-3xl border border-line bg-surface p-5 sm:p-6">
            <div aria-hidden="true" className={`absolute -top-10 -right-10 -z-10 size-28 rounded-full opacity-70 transition duration-500 group-hover:scale-[9] group-hover:opacity-100 ${color}`} />
            <span className={`flex size-12 items-center justify-center rounded-2xl text-[#2e2925] sm:size-14 ${color}`}>
              <svg viewBox="0 0 24 24" fill="currentColor" role="img" aria-label={`${name} logo`} className="size-6 sm:size-7">
                <path d={icon} />
              </svg>
            </span>
            <p className="mt-5 text-xs font-semibold tracking-widest text-muted uppercase group-hover:text-[#2e2925]/70">{category}</p>
            <h3 className="mt-1 text-xl group-hover:text-[#2e2925] sm:text-2xl">{name}</h3>
            <p className="mt-2 hidden text-[0.9375rem] text-muted group-hover:text-[#2e2925]/80 sm:block">{description}</p>
          </li>
        ))}
        <li className="scroll-rise flex flex-col justify-between rounded-3xl border border-dashed border-line p-5 sm:p-6">
          <p className="text-xs font-semibold tracking-widest text-muted uppercase">And more</p>
          <p className="mt-3 text-[0.9375rem] text-muted">Using something else? We&apos;re happy to work in the stack you already have.</p>
        </li>
      </ul>
    </section>
  );
}
