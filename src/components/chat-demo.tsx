"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Logo } from "@/components/logo";

type Message = { from: "person" | "agent"; text: string; extra?: ReactNode };

const MESSAGES: Message[] = [
  { from: "person", text: "Hey, can you find out why refunds spiked last week?" },
  {
    from: "agent",
    text: "On it. Reading through last week's support tickets…",
    extra: <Chip color="bg-sky">Searched 1,284 tickets</Chip>,
  },
  {
    from: "agent",
    text: "Found it. Most of them mention the same problem:",
    extra: (
      <div className="mt-3 rounded-2xl border border-line bg-background p-3">
        <div className="flex items-baseline justify-between gap-3 text-xs">
          <span className="font-semibold">Torn rain fly · XL tent</span>
          <span className="text-muted">62%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
          <div className="h-full w-[62%] rounded-full bg-coral" />
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-3 text-xs">
          <span className="font-semibold">Late delivery</span>
          <span className="text-muted">21%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
          <div className="h-full w-[21%] rounded-full bg-sun" />
        </div>
      </div>
    ),
  },
  { from: "person", text: "Ugh. Can you draft a reply for those customers?" },
  {
    from: "agent",
    text: "Drafted for all 41 of them. Want to review before I send?",
    extra: (
      <div className="mt-3 flex gap-2">
        <span className="rounded-full bg-foreground px-3 py-1.5 text-xs font-semibold text-background">Review first</span>
        <span className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold">Send all</span>
      </div>
    ),
  },
  { from: "person", text: "Review first, please." },
  {
    from: "agent",
    text: "Done. The drafts are in your inbox, and I flagged the XL tent for the product team.",
    extra: <Chip color="bg-mint">Nothing sent without your OK</Chip>,
  },
];

function depth(z: number): CSSProperties {
  return { transform: `translateZ(${z}px)` };
}

function Chip({ children, color }: { children: string; color: string }) {
  return (
    <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-line bg-background px-2.5 py-1 text-xs text-muted">
      <span className={`size-2 rounded-full ${color}`} />
      {children}
    </span>
  );
}

function AgentAvatar() {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-grape">
      <Logo className="h-3.5 w-auto text-ink" />
    </span>
  );
}

function PersonAvatar() {
  return <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-rose text-xs font-semibold text-[#2e2925]">MR</span>;
}

export function ChatDemo() {
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  const tilt = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const handleMove = (event: PointerEvent) => {
      const element = tilt.current;
      if (!element || event.pointerType !== "mouse") return;
      const rect = element.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2)));
      const y = Math.max(-1, Math.min(1, (event.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2)));
      element.style.setProperty("--ry", `${-14 + x * 18}deg`);
      element.style.setProperty("--rx", `${8 - y * 12}deg`);
    };
    window.addEventListener("pointermove", handleMove);
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timer = setTimeout(() => setShown(MESSAGES.length), 0);
      return () => clearTimeout(timer);
    }
    if (shown >= MESSAGES.length) {
      const timer = setTimeout(() => setShown(0), 6000);
      return () => clearTimeout(timer);
    }
    const next = MESSAGES[shown];
    if (next.from === "person") {
      const timer = setTimeout(() => setShown((count) => count + 1), shown === 0 ? 600 : 1600);
      return () => clearTimeout(timer);
    }
    const startTyping = setTimeout(() => setTyping(true), 500);
    const reveal = setTimeout(() => {
      setTyping(false);
      setShown((count) => count + 1);
    }, 500 + 1400 + next.text.length * 12);
    return () => {
      clearTimeout(startTyping);
      clearTimeout(reveal);
    };
  }, [shown]);

  return (
    <figure className="relative mx-auto w-full max-w-md [perspective:1600px] lg:mr-0">
      <figcaption className="sr-only">Example conversation: an operations lead asks an AI agent built by Polsar Studio why refunds spiked, and the agent finds the cause and drafts replies for review.</figcaption>
      <div aria-hidden="true" className="drift-a absolute -inset-8 -z-10 bg-grape/60 blur-3xl dark:opacity-30" />
      <div aria-hidden="true" className="enter [--delay:150ms]">
        <div className="chat-sway [transform-style:preserve-3d]">
          <div ref={tilt} className="chat-tilt relative [transform-style:preserve-3d]">
            <div className="absolute inset-x-6 -bottom-10 h-24 rounded-full bg-[#2e2925]/25 blur-2xl dark:bg-black/50" style={depth(-90)} />
            {[18, 15, 12, 9, 6, 3].map((z) => (
              <div key={z} className="absolute inset-0 rounded-[2rem] border border-line bg-band" style={depth(-z)} />
            ))}
            <div className="relative rounded-[2rem] border border-line bg-surface [transform-style:preserve-3d]">
        <div className="flex items-center justify-between rounded-t-[2rem] border-b border-line px-5 py-4" style={depth(14)}>
          <div className="flex items-center gap-3">
            <AgentAvatar />
            <div>
              <p className="text-sm font-semibold">Ops Copilot</p>
              <p className="flex items-center gap-1.5 text-xs text-muted">
                <span className="size-1.5 rounded-full bg-[#3fa36b]" />
                Online · connected to Helpdesk
              </p>
            </div>
          </div>
        </div>

        <div className="flex h-[30rem] flex-col justify-end gap-4 overflow-hidden px-5 pt-5 pb-6 [mask-image:linear-gradient(to_bottom,transparent,black_5rem)]">
          {MESSAGES.slice(0, shown).map((message, index) =>
            message.from === "person" ? (
              <div key={index} className="enter flex items-end justify-end gap-2.5">
                <div className="max-w-[78%] rounded-2xl rounded-br-md bg-foreground px-4 py-2.5 text-sm text-background">{message.text}</div>
                <PersonAvatar />
              </div>
            ) : (
              <div key={index} className="enter flex items-end gap-2.5">
                <AgentAvatar />
                <div className="max-w-[82%] rounded-2xl rounded-bl-md border border-line bg-surface px-4 py-2.5 text-sm">
                  <p>{message.text}</p>
                  {message.extra}
                </div>
              </div>
            ),
          )}
          {typing && (
            <div className="enter flex items-end gap-2.5">
              <AgentAvatar />
              <div className="flex gap-1 rounded-2xl rounded-bl-md border border-line px-4 py-3.5">
                {[0, 150, 300].map((delay) => (
                  <span key={delay} className="size-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${delay}ms` }} />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-line px-5 py-4" style={depth(18)}>
          <div className="flex items-center justify-between rounded-full border border-line bg-background py-2 pr-2 pl-4 text-sm text-muted">
            Ask Ops Copilot anything…
            <span className="flex size-8 items-center justify-center rounded-full bg-foreground text-background">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="size-4">
                <path d="M12 19V5m-6 6 6-6 6 6" />
              </svg>
            </span>
          </div>
        </div>
            </div>

            <div className="absolute -bottom-9 -left-14 hidden items-center gap-2.5 rounded-2xl border border-line bg-surface py-2 pr-4 pl-2 shadow-[0_24px_40px_-20px_rgb(46_41_37/0.5)] sm:flex" style={depth(110)}>
              <PersonAvatar />
              <div>
                <p className="text-xs font-semibold">Maria Reyes</p>
                <p className="text-[0.6875rem] text-muted">Ops lead</p>
              </div>
            </div>

            <div className="absolute -top-9 -right-10 hidden items-center gap-2.5 rounded-2xl border border-line bg-surface py-2 pr-4 pl-2 shadow-[0_24px_40px_-20px_rgb(46_41_37/0.5)] sm:flex" style={depth(150)}>
              <AgentAvatar />
              <div>
                <p className="text-xs font-semibold">Ops Copilot</p>
                <p className="text-[0.6875rem] text-muted">3 tools connected</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
