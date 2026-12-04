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

export async function SiteFooter() {
  const year = await currentYear();
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="flex items-center gap-2.5 self-start font-semibold tracking-tight sm:self-auto">
          <Logo className="h-6 w-auto text-[#101F36] dark:text-white" />
          Polsar Studio
        </Link>
        <nav aria-label="Sitemap">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {SITE_MENU.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 py-6">
          <ThemeToggle />
          <p className="text-center text-sm text-zinc-500">Polsar Studio © {year}</p>
        </div>
      </div>
    </footer>
  );
}
