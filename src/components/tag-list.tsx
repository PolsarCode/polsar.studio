"use client";

import { useState } from "react";

const TONES = {
  overlay: "bg-white/15 px-2.5 py-0.5 text-white backdrop-blur-sm",
  surface: "bg-background px-3 py-1 text-muted",
};

const BUTTON_TONES = {
  overlay: "hover:bg-white hover:text-[#2e2925] focus-visible:bg-white focus-visible:text-[#2e2925]",
  surface: "hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background",
};

export function TagList({ tags, tone, visible = 2, className = "" }: { tags: string[]; tone: keyof typeof TONES; visible?: number; className?: string }) {
  const [expanded, setExpanded] = useState(false);
  if (tags.length === 0) return null;
  const shown = expanded ? tags : tags.slice(0, visible);
  const hidden = tags.length - shown.length;

  return (
    <ul className={`flex flex-wrap gap-1.5 sm:gap-2 ${className}`}>
      {shown.map((tag) => (
        <li key={tag} className={`rounded-full text-xs break-words ${TONES[tone]}`}>
          {tag}
        </li>
      ))}
      {tags.length > visible && (
        <li>
          <button type="button" aria-expanded={expanded} aria-label={expanded ? "Show fewer tags" : `Show ${hidden} more tags`} onClick={() => setExpanded((current) => !current)} className={`rounded-full text-xs font-semibold transition-colors ${TONES[tone]} ${BUTTON_TONES[tone]}`}>
            {expanded ? "Less" : `+${hidden}`}
          </button>
        </li>
      )}
    </ul>
  );
}
