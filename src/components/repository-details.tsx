"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { initials } from "@/lib/member-details";
import type { Member } from "@/components/members";

const AVATAR_COLORS = ["bg-sky", "bg-mint", "bg-grape", "bg-coral", "bg-sun", "bg-rose"];

export function RepositoryDetails({ name, owner, description, url, tags, members, website, coverClass, cover }: { name: string; owner: string; description: string; url: string; tags: string[]; members: Member[]; website: string; coverClass: string; cover: ReactNode }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="cursor-pointer text-left font-display text-xl break-words underline-offset-4 outline-none group-hover:underline after:absolute after:inset-0 after:rounded-[2rem] after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-foreground">
        {name}
      </button>
      {open &&
        createPortal(
          <dialog
            ref={dialog}
            aria-label={name}
            onClose={() => setOpen(false)}
            onClick={(event) => {
              if (event.target === event.currentTarget) dialog.current?.close();
            }}
            className="m-auto flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl flex-col overflow-hidden rounded-[2rem] border border-line bg-surface p-0 text-foreground shadow-xl backdrop:bg-black/50 not-open:hidden"
          >
            <div aria-hidden="true" className={`relative aspect-[1200/630] shrink-0 overflow-hidden ${coverClass}`}>
              {cover}
            </div>
            <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="absolute top-4 right-4 flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/70 text-[#2e2925] backdrop-blur-sm transition-colors hover:bg-white">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="size-4">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
            <div className="scroll-area flex min-h-0 flex-1 flex-col gap-7 p-6 sm:p-8">
              <div>
                <p className="text-xs font-semibold tracking-widest break-words text-muted uppercase">{owner}</p>
                <h2 className="mt-1 font-display text-3xl break-words">{name}</h2>
                {description && <p className="mt-3 text-[0.9375rem] break-words text-muted">{description}</p>}
              </div>
              {tags.length > 0 && (
                <section className="flex flex-col gap-3">
                  <p className="text-xs font-semibold tracking-widest text-muted uppercase">Tags</p>
                  <ul className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <li key={tag} className="inline-flex min-h-8 items-center rounded-full bg-background px-3 py-1.5 text-sm leading-tight break-words text-muted">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {members.length > 0 && (
                <section className="flex flex-col gap-3">
                  <p className="text-xs font-semibold tracking-widest text-muted uppercase">Built by</p>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {members.map((member, index) => (
                      <li key={member.id} className="flex min-w-0 items-center gap-3 rounded-2xl bg-background p-2.5 pr-4">
                        <span className={`relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-semibold text-[#2e2925] ${member.avatarUrl ? "bg-line" : AVATAR_COLORS[index % AVATAR_COLORS.length]}`}>
                          {member.avatarUrl ? <Image src={member.avatarUrl} alt="" fill sizes="2.75rem" className="object-cover" /> : initials(member.name)}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold break-words">{member.name}</span>
                          {member.position && <span className="block text-xs break-words text-muted">{member.position}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-3">
                {[...(website ? [{ label: "Visit Website", url: website, className: "button" }] : []), { label: "View on GitHub", url, className: website ? "inline-flex h-12 items-center gap-2 rounded-full px-6 text-[0.9375rem] font-semibold text-muted transition-colors outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:bg-foreground/10 focus-visible:text-foreground" : "button" }].map((link) => (
                  <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer" className={link.className}>
                    {link.label}
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4">
                      <path d="M7 17 17 7M8 7h9v9" />
                    </svg>
                  </a>
                ))}
              </div>
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
