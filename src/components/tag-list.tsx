"use client";

import { useRef } from "react";

const TONES = {
  overlay: "h-6 bg-white/15 px-2.5 text-white backdrop-blur-sm",
  surface: "h-7 bg-background px-3 text-muted",
};

const BUTTON_TONES = {
  overlay: "hover:bg-white hover:text-[#2e2925] focus-visible:bg-white focus-visible:text-[#2e2925]",
  surface: "hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background",
};

export function TagList({ tags, tone, title, visible = 2, className = "" }: { tags: string[]; tone: keyof typeof TONES; title: string; visible?: number; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  if (tags.length === 0) return null;
  const hidden = tags.length - Math.min(visible, tags.length);

  return (
    <>
      <ul className={`flex flex-wrap items-center gap-1.5 sm:gap-2 ${className}`}>
        {tags.slice(0, visible).map((tag) => (
          <li key={tag} className={`inline-flex items-center rounded-full text-xs leading-none ${TONES[tone]}`}>
            {tag}
          </li>
        ))}
        {hidden > 0 && (
          <li className="flex">
            <button type="button" aria-haspopup="dialog" aria-label={`Show all ${tags.length} tags`} onClick={() => dialog.current?.showModal()} className={`inline-flex cursor-pointer items-center rounded-full text-xs leading-none font-semibold transition-colors ${TONES[tone]} ${BUTTON_TONES[tone]}`}>
              +{hidden}
            </button>
          </li>
        )}
      </ul>
      {hidden > 0 && (
        <dialog
          ref={dialog}
          aria-label={title}
          onClick={(event) => {
            if (event.target === event.currentTarget) dialog.current?.close();
          }}
          className="m-auto w-[calc(100%-2rem)] max-w-md rounded-[2rem] border border-line bg-surface p-0 text-foreground shadow-xl backdrop:bg-black/50"
        >
          <div className="flex flex-col gap-5 p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-widest text-muted uppercase">Tags</p>
                <h2 className="mt-1 font-display text-2xl break-words">{title}</h2>
              </div>
              <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-background hover:text-foreground">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="size-4">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <ul className="scroll-area -mr-4 flex max-h-[60vh] flex-wrap gap-2 pr-1.5">
              {tags.map((tag) => (
                <li key={tag} className="inline-flex min-h-8 items-center rounded-full bg-background px-3 py-1.5 text-sm leading-tight break-words text-muted">
                  {tag}
                </li>
              ))}
            </ul>
          </div>
        </dialog>
      )}
    </>
  );
}
