const ACCENTS = {
  sky: "bg-sky",
  grape: "bg-grape",
  mint: "bg-mint",
  sun: "bg-sun",
  coral: "bg-coral",
  rose: "bg-rose",
};

export type Accent = keyof typeof ACCENTS;

export function Eyebrow({ children, accent = "sky", className = "" }: { children: string; accent?: Accent; className?: string }) {
  return (
    <p className={`eyebrow ${className}`}>
      <span aria-hidden="true" className={`size-3 rounded-full ring-1 ring-current/20 ${ACCENTS[accent]}`} />
      {children}
    </p>
  );
}

export function SectionHeading({ eyebrow, title, description, accent = "sky" }: { eyebrow: string; title: string; description?: string; accent?: Accent }) {
  return (
    <div className="max-w-2xl">
      <Eyebrow accent={accent}>{eyebrow}</Eyebrow>
      <h2 className="mt-4 text-[2.25rem] leading-[1.1] text-balance sm:mt-5 sm:text-5xl">{title}</h2>
      {description && <p className="mt-4 text-base sm:mt-5 sm:text-lg text-pretty text-muted">{description}</p>}
    </div>
  );
}
