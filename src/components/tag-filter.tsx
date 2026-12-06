"use client";

import { useState, type ReactNode } from "react";

const chipClass = "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors";
const activeClass = "border-foreground bg-foreground text-background";
const inactiveClass = "border-line text-muted hover:border-foreground hover:text-foreground";

export function TagFilter({ tags, itemTags, items, className }: { tags: string[]; itemTags: string[][]; items: ReactNode[]; className: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const visible = selected ? items.filter((_, index) => itemTags[index]?.includes(selected)) : items;

  return (
    <>
      {tags.length > 0 && (
        <div role="group" aria-label="Filter by tag" className="mb-10 flex flex-wrap gap-2 sm:mb-14">
          <button type="button" aria-pressed={selected === null} onClick={() => setSelected(null)} className={`${chipClass} ${selected === null ? activeClass : inactiveClass}`}>
            All
          </button>
          {tags.map((tag) => (
            <button key={tag} type="button" aria-pressed={selected === tag} onClick={() => setSelected((current) => (current === tag ? null : tag))} className={`${chipClass} ${selected === tag ? activeClass : inactiveClass}`}>
              {tag}
            </button>
          ))}
        </div>
      )}
      <ul className={className}>{visible}</ul>
    </>
  );
}
