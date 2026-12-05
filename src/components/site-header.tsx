import Link from "next/link";
import { Logo } from "@/components/logo";
import { SITE_MENU } from "@/lib/site-menu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl sm:h-18 items-center justify-between gap-6 px-6">
        <Link href="/" className="flex items-center">
          <Logo className="h-7 w-auto text-ink dark:text-white" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {SITE_MENU.map(({ href, label }) => (
            <Link key={href} href={href} className="text-[0.9375rem] font-medium text-foreground/80 underline-offset-8 transition-colors hover:text-foreground hover:underline hover:decoration-grape hover:decoration-4">
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/contact" className="button button-small">
          Let&apos;s talk
        </Link>
      </div>
      <nav aria-label="Main mobile" className="flex gap-6 overflow-x-auto border-t border-line px-6 py-3 text-sm font-medium whitespace-nowrap [scrollbar-width:none] md:hidden">
        {SITE_MENU.map(({ href, label }) => (
          <Link key={href} href={href} className="text-foreground/80 hover:text-foreground">
            {label}
          </Link>
        ))}
      </nav>
      <div aria-hidden="true" className="scroll-progress absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-linear-to-r from-sky via-grape to-coral" />
    </header>
  );
}
