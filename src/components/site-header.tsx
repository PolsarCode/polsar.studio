import Link from "next/link";
import { Logo } from "@/components/logo";
import { SITE_MENU } from "@/lib/site-menu";


export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/80 backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-950/80">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-6">
        <Link href="/" className="flex items-center gap-2.5 justify-self-start font-semibold tracking-tight">
          <Logo className="h-7 w-auto text-[#101F36] dark:text-white" />
          <span className="hidden sm:inline">Polsar Studio</span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          {SITE_MENU.map(({ href, label }) => (
            <Link key={href} href={href} className="rounded-md px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100">
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/contact" className="inline-flex h-9 items-center justify-self-end rounded-md bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300">
          Contact
        </Link>
      </div>
    </header>
  );
}
