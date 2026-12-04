const ACCENTS = {
  brand: "text-brand",
  violet: "text-violet-600 dark:text-violet-400",
  emerald: "text-emerald-600 dark:text-emerald-400",
  amber: "text-amber-600 dark:text-amber-400",
};

export function SectionHeading({ eyebrow, title, description, accent = "brand" }: { eyebrow: string; title: string; description?: string; accent?: keyof typeof ACCENTS }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className={`text-sm font-semibold uppercase tracking-widest ${ACCENTS[accent]}`}>{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-lg text-pretty text-zinc-600 dark:text-zinc-400">{description}</p>}
    </div>
  );
}
