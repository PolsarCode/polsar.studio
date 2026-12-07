"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export function TagFilter({ tags, itemTags, items, className }: { tags: string[]; itemTags: string[][]; items: ReactNode[]; className: string }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const visible = selected.length > 0 ? items.filter((_, index) => selected.some((tag) => itemTags[index]?.includes(tag))) : items;
  const search = query.trim().toLowerCase();
  const options = tags.filter((tag) => tag.toLowerCase().includes(search)).map((tag) => ({ tag, count: itemTags.filter((current) => current.includes(tag)).length }));
  const active = Math.min(highlighted, options.length - 1);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  function toggle(tag: string) {
    setSelected((current) => (current.includes(tag) ? current.filter((value) => value !== tag) : tags.filter((value) => value === tag || current.includes(value))));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) setOpen(true);
      else if (options.length > 0) setHighlighted((active + (event.key === "ArrowDown" ? 1 : options.length - 1)) % options.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (open && options[active]) {
        toggle(options[active].tag);
        setQuery("");
      }
    } else if (event.key === "Escape") {
      if (query) setQuery("");
      else setOpen(false);
    } else if (event.key === "Backspace" && !query && selected.length > 0) {
      toggle(selected[selected.length - 1]);
    }
  }

  return (
    <>
      {tags.length > 0 && (
        <div
          ref={root}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
          }}
          className="mb-10 flex flex-wrap items-center gap-3 sm:mb-14"
        >
          <span className="text-sm font-medium text-muted">Filter by</span>
          <div className="relative w-full sm:w-72">
            <div className="flex h-11 items-center gap-2 rounded-full border border-line bg-surface pr-2 pl-4 transition-colors focus-within:border-foreground hover:border-foreground">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4 shrink-0 text-muted">
                <path d="m21 21-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z" />
              </svg>
              <input
                ref={input}
                type="text"
                role="combobox"
                aria-label="Search tags"
                aria-expanded={open}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={open && options[active] ? `${listId}-${active}` : undefined}
                placeholder={selected.length > 0 ? `${selected.length} selected · search tags` : "Search tags"}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setHighlighted(0);
                  setOpen(true);
                }}
                onFocus={() => setOpen(true)}
                onClick={() => setOpen(true)}
                onKeyDown={handleKeyDown}
                className="h-full min-w-0 flex-1 bg-transparent text-sm font-medium outline-none placeholder:font-normal placeholder:text-muted"
              />
              <button
                type="button"
                tabIndex={-1}
                aria-label={open ? "Hide tags" : "Show tags"}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  setOpen((value) => !value);
                  input.current?.focus();
                }}
                className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-background hover:text-foreground"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </div>
            {open && (
              <ul id={listId} role="listbox" aria-multiselectable="true" aria-label="Tags" className="scroll-area absolute top-full left-0 z-20 mt-2 flex max-h-80 w-full flex-col gap-0.5 rounded-3xl border border-line bg-surface p-1.5 shadow-[0_16px_40px_-16px_rgb(46_41_37/0.35)]">
                {options.length === 0 ? (
                  <li className="px-3 py-2.5 text-sm text-muted">No tags match “{query.trim()}”</li>
                ) : (
                  options.map(({ tag, count }, index) => {
                    const checked = selected.includes(tag);
                    return (
                      <li
                        key={tag}
                        id={`${listId}-${index}`}
                        role="option"
                        aria-selected={checked}
                        onMouseDown={(event) => event.preventDefault()}
                        onMouseEnter={() => setHighlighted(index)}
                        onClick={() => toggle(tag)}
                        className={`flex min-h-10 cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 text-sm transition-colors ${index === active ? "bg-background" : ""} ${checked ? "font-semibold text-foreground" : "text-muted"}`}
                      >
                        <span aria-hidden="true" className={`flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors ${checked ? "border-foreground bg-foreground text-background" : "border-line"}`}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className={`size-3 ${checked ? "" : "invisible"}`}>
                            <path d="M20 6 9 17l-5-5" />
                          </svg>
                        </span>
                        <span className="min-w-0 flex-1 break-words">{tag}</span>
                        <span className="text-xs font-medium tabular-nums text-muted">{count}</span>
                      </li>
                    );
                  })
                )}
              </ul>
            )}
          </div>
          {selected.map((tag) => (
            <span key={tag} className="inline-flex h-9 items-center gap-1 rounded-full bg-foreground pr-1 pl-4 text-sm font-medium text-background">
              {tag}
              <button type="button" aria-label={`Remove ${tag} filter`} onClick={() => toggle(tag)} className="flex size-7 cursor-pointer items-center justify-center rounded-full transition-colors outline-none hover:bg-background/20 focus-visible:bg-background/20">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden="true" className="size-3.5">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </span>
          ))}
          {selected.length > 1 && (
            <button type="button" onClick={() => setSelected([])} className="cursor-pointer rounded-full px-2 py-1 text-sm font-medium text-muted underline-offset-4 transition-colors hover:text-foreground hover:underline">
              Clear all
            </button>
          )}
        </div>
      )}
      <ul className={className}>{visible}</ul>
    </>
  );
}
