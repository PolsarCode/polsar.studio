import Link from "next/link";
import { cacheLife } from "next/cache";
import { Logo } from "@/components/logo";
import { SITE_MENU } from "@/lib/site-menu";
import { ThemeToggle } from "@/components/theme-toggle";

async function currentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const linkClass = "text-[0.9375rem] text-band-foreground/75 transition-colors hover:text-band-foreground";

export async function SiteFooter() {
  const year = await currentYear();
  return (
    <footer className="relative isolate overflow-hidden bg-band text-band-foreground">
      <div aria-hidden="true" className="drift-a absolute -right-24 -bottom-32 -z-10 size-96 bg-mint opacity-60 blur-2xl dark:opacity-15" />
      <div aria-hidden="true" className="drift-b absolute -top-20 left-1/3 -z-10 size-72 rounded-full bg-coral opacity-40 blur-2xl dark:opacity-10" />
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-10 px-6 py-14 sm:gap-12 sm:py-16 lg:grid-cols-[2fr_1fr_1fr]">
        <div className="col-span-2 max-w-sm lg:col-span-1">
          <Link href="/" className="flex items-center gap-3 font-display text-2xl">
            <Logo className="h-8 w-auto text-ink dark:text-white" />
            Polsar Studio
          </Link>
          <p className="mt-5 text-band-foreground/70">An AI product studio. We design, build and run AI products, agents and automations that hold up in production.</p>
        </div>
        <nav aria-label="Sitemap">
          <p className="eyebrow text-band-foreground/55">Studio</p>
          <ul className="mt-5 flex flex-col gap-3">
            {SITE_MENU.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="eyebrow text-band-foreground/55">Let&apos;s talk</p>
          <ul className="mt-5 flex flex-col gap-3">
            <li>
              <Link href="/contact" className={linkClass}>
                Start a project
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-band-foreground/10">
        <div className="mx-auto flex max-w-7xl flex-col-reverse items-center justify-between gap-4 px-6 py-6 sm:flex-row">
          <p className="text-sm text-band-foreground/60">© {year} Polsar Studio</p>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
