"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { onAuthStateChanged, signInWithCustomToken, signOut, type User } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import { Logo } from "@/components/logo";
import { isValidDiscordWebhookUrl } from "@/lib/discord";
import { deleteContactMessage, hasDiscordWebhook, listContactMessages, saveDiscordWebhook, signInHeadAdmin, updateContactMessages, verifyHeadAdmin, type ContactFolder, type ContactMessage } from "@/app/admin/actions";

const inputClass = "h-9 rounded-md border border-zinc-300 bg-white px-3 text-sm font-normal text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-300 dark:focus:ring-zinc-100/10";
const primaryButtonClass = "inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300";
const secondaryButtonClass = "inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 px-4 text-sm font-medium transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800";
const iconButtonClass = "inline-flex size-8 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-100 disabled:opacity-30 disabled:hover:bg-transparent dark:text-zinc-400 dark:hover:bg-zinc-800";
const dangerIconButtonClass = "inline-flex size-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-zinc-500 dark:text-zinc-400 dark:hover:bg-red-950 dark:hover:text-red-400";
const dangerLinkClass = "rounded-md px-2 py-1 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-950";
const cardClass = "rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900";
const scrollAreaClass = "scroll-area [--line:var(--color-zinc-300)] [--muted:var(--color-zinc-400)] dark:[--line:var(--color-zinc-700)] dark:[--muted:var(--color-zinc-500)]";
const dialogClass = "m-auto w-[calc(100%-2rem)] rounded-xl border border-zinc-200 bg-white p-0 text-zinc-900 shadow-xl backdrop:bg-zinc-950/50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100";

const ICONS = {
  trash: <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" />,
  reply: <path d="M9 17 4 12l5-5M20 18v-2a4 4 0 0 0-4-4H4" />,
  checkAll: <path d="M18 6 7 17l-5-5M22 10l-7.5 7.5L13 16" />,
  inbox: <path d="M22 12h-6l-2 3h-4l-2-3H2M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />,
  archive: <path d="M21 8v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8M1 3h22v5H1zM10 12h4" />,
  eyeOff: <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61M2 2l20 20" />,
  mail: <path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm18 2-10 7L2 6" />,
  mailOpen: <path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6ZM22 10l-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10" />,
  arrowLeft: <path d="m12 19-7-7 7-7M19 12H5" />,
  search: <path d="m21 21-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z" />,
  external: <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6m4-3h6v6m-11 5L21 3" />,
  signOut: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9" />,
};

function Icon({ children, className = "size-4" }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`${className} shrink-0`}>
      {children}
    </svg>
  );
}

function Badge({ tone = "neutral", children }: { tone?: "neutral" | "success" | "warning" | "danger"; children: ReactNode }) {
  const tones = {
    neutral: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
    success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    warning: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    danger: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
  };
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

function ErrorBanner({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
      {children}
    </p>
  );
}

function Skeleton({ className }: { className: string }) {
  return <span className={`block animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800 ${className}`} />;
}

function ConfirmButton({ label, icon, title, description, confirmLabel, disabled, className, buttonTitle, onConfirm }: { label: string; icon?: ReactNode; title: string; description: string; confirmLabel: string; disabled?: boolean; className?: string; buttonTitle?: string; onConfirm: () => Promise<void> | void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);

  function close() {
    dialog.current?.close();
  }

  async function handleConfirm() {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      close();
    }
  }

  return (
    <>
      <button type="button" disabled={disabled} aria-label={icon ? label : undefined} title={buttonTitle ?? (icon ? label : undefined)} onClick={() => dialog.current?.showModal()} className={className ?? (icon ? dangerIconButtonClass : dangerLinkClass)}>
        {icon ? <Icon>{icon}</Icon> : label}
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className={`${dialogClass} max-w-sm`}
      >
        <div className="flex flex-col gap-4 p-6">
          <div>
            <h2 className="text-lg font-semibold break-words">{title}</h2>
            <p className="mt-1 text-sm text-zinc-500">{description}</p>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" autoFocus onClick={close} className={secondaryButtonClass}>
              Cancel
            </button>
            <button type="button" disabled={busy} onClick={handleConfirm} className="inline-flex h-9 items-center justify-center rounded-md bg-red-600 px-4 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50">
              {busy ? "Working…" : confirmLabel}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

function CenteredScreen({ children }: { children: ReactNode }) {
  return <main className="flex flex-1 items-center justify-center bg-zinc-50 p-6 dark:bg-zinc-950">{children}</main>;
}

export function AdminPanel() {
  const [user, setUser] = useState<User | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [messages, setMessages] = useState<ContactMessage[] | null>(null);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const unread = messages?.filter((message) => message.folder === "inbox" && !message.read).length ?? 0;

  useEffect(
    () =>
      onAuthStateChanged(getFirebaseAuth(), async (nextUser) => {
        setLoading(true);
        const isAuthorized = nextUser ? await verifyHeadAdmin(await nextUser.getIdToken()).catch(() => false) : false;
        setUser(nextUser);
        setAuthorized(isAuthorized);
        setLoading(false);
      }),
    [],
  );

  useEffect(() => {
    if (!user || !authorized) return;
    user
      .getIdToken()
      .then(listContactMessages)
      .then(setMessages, () => setMessagesError("Could not load messages."));
  }, [user, authorized]);

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signInWithCustomToken(getFirebaseAuth(), await signInHeadAdmin(password));
      setPassword("");
    } catch {
      setError("Invalid password.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignOut() {
    await signOut(getFirebaseAuth());
    setMessages(null);
  }

  if (loading) {
    return (
      <CenteredScreen>
        <div className="size-6 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900 dark:border-zinc-700 dark:border-t-zinc-100" aria-label="Loading" />
      </CenteredScreen>
    );
  }

  if (!user) {
    return (
      <CenteredScreen>
        <form onSubmit={handleSignIn} className="flex w-full max-w-sm flex-col gap-5 rounded-xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <Logo className="mb-5 h-10 w-auto text-[#101F36] dark:text-white" />
            <p className="text-sm font-medium text-zinc-500">Polsar Studio</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Admin sign in</h1>
          </div>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Password
            <input type="password" autoComplete="current-password" required autoFocus value={password} onChange={(event) => setPassword(event.target.value)} className={inputClass} />
          </label>
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <button type="submit" disabled={submitting} className={primaryButtonClass}>
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </CenteredScreen>
    );
  }

  if (!authorized) {
    return (
      <CenteredScreen>
        <div className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h1 className="text-xl font-semibold tracking-tight">Not authorized</h1>
          <p className="text-sm text-zinc-500">This account does not have admin access.</p>
          <button type="button" onClick={handleSignOut} className={secondaryButtonClass}>
            Sign out
          </button>
        </div>
      </CenteredScreen>
    );
  }

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 md:flex-row dark:bg-zinc-950">
      <aside className="flex shrink-0 flex-col border-b border-zinc-200 bg-white md:sticky md:top-0 md:h-dvh md:w-60 md:border-r md:border-b-0 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between gap-3 px-5 py-4 md:py-5">
          <div className="flex items-center gap-3">
            <Logo className="h-7 w-auto shrink-0 text-[#101F36] dark:text-white" />
            <div>
              <p className="font-semibold tracking-tight">Polsar Studio</p>
              <p className="text-xs text-zinc-500">Admin</p>
            </div>
          </div>
          <button type="button" onClick={handleSignOut} className="text-sm text-zinc-500 hover:text-zinc-900 md:hidden dark:hover:text-zinc-100">
            Sign out
          </button>
        </div>
        <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:pb-0">
          <p aria-current="page" className="flex items-center gap-2.5 rounded-md bg-zinc-100 px-3 py-2 text-sm font-medium whitespace-nowrap text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
            <Icon>{ICONS.inbox}</Icon>
            Inbox
            {unread > 0 && (
              <span className="ml-auto rounded-full bg-zinc-900 px-1.5 py-0.5 text-[11px] leading-none font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                {unread}
                <span className="sr-only"> unread</span>
              </span>
            )}
          </p>
        </nav>
        <div className="hidden flex-col gap-1 border-t border-zinc-200 p-3 md:flex dark:border-zinc-800">
          <Link href="/" className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-100">
            <Icon>{ICONS.external}</Icon>
            View site
          </Link>
          <button type="button" onClick={handleSignOut} className="flex items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-100">
            <Icon>{ICONS.signOut}</Icon>
            Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-5 py-8 md:px-10">
        <div className="mx-auto flex max-w-5xl flex-col gap-6">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight">Inbox</h1>
              <p className="mt-1 text-sm text-zinc-500">Messages sent through the contact page, and where they&apos;re forwarded.</p>
            </div>
            <WebhookSettings user={user} />
          </header>
          <Inbox user={user} messages={messages} error={messagesError} setMessages={setMessages} />
        </div>
      </main>
    </div>
  );
}

const DISCORD_STATUS: Record<string, { label: string; tone: "neutral" | "success" | "warning" | "danger" }> = {
  sent: { label: "Sent to Discord", tone: "success" },
  failed: { label: "Discord failed", tone: "danger" },
  skipped: { label: "Not sent to Discord", tone: "neutral" },
  pending: { label: "Sending to Discord", tone: "warning" },
};

type InboxView = "inbox" | "unread" | "archived" | "hidden";

const INBOX_VIEWS: { id: InboxView; label: string; icon: ReactNode; empty: string }[] = [
  { id: "inbox", label: "Inbox", icon: ICONS.inbox, empty: "Your inbox is empty." },
  { id: "unread", label: "Unread", icon: ICONS.mail, empty: "You're all caught up." },
  { id: "archived", label: "Archived", icon: ICONS.archive, empty: "No archived messages." },
  { id: "hidden", label: "Hidden", icon: ICONS.eyeOff, empty: "No hidden messages." },
];

function inViewOf(message: ContactMessage, view: InboxView): boolean {
  if (view === "unread") return message.folder === "inbox" && !message.read;
  return message.folder === view;
}

function formatShortDate(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  if (date.getFullYear() === now.getFullYear()) return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function Inbox({ user, messages, error, setMessages }: { user: User; messages: ContactMessage[] | null; error: string | null; setMessages: (update: (current: ContactMessage[] | null) => ContactMessage[] | null) => void }) {
  const [view, setView] = useState<InboxView>("inbox");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const search = query.trim().toLowerCase();
  const visible = (messages ?? []).filter((message) => inViewOf(message, view) && (!search || `${message.name} ${message.email} ${message.message}`.toLowerCase().includes(search)));
  const selected = messages?.find((message) => message.id === selectedId) ?? null;
  const counts = Object.fromEntries(INBOX_VIEWS.map(({ id }) => [id, (messages ?? []).filter((message) => inViewOf(message, id)).length])) as Record<InboxView, number>;
  const unreadInView = visible.filter((message) => !message.read);

  async function apply(ids: string[], change: { read?: boolean; folder?: ContactFolder }) {
    if (ids.length === 0) return;
    setActionError(null);
    const previous = messages;
    setMessages((current) => current?.map((message) => (ids.includes(message.id) ? { ...message, ...change } : message)) ?? current);
    try {
      await updateContactMessages(await user.getIdToken(), ids, change);
    } catch {
      setMessages(() => previous);
      setActionError("Could not update the message. Try again.");
    }
  }

  function open(message: ContactMessage) {
    setSelectedId(message.id);
    if (!message.read) apply([message.id], { read: true });
  }

  async function move(message: ContactMessage, folder: ContactFolder) {
    setSelectedId(null);
    await apply([message.id], { folder });
  }

  async function handleDelete(message: ContactMessage) {
    setActionError(null);
    try {
      await deleteContactMessage(await user.getIdToken(), message.id);
      setMessages((current) => current?.filter((item) => item.id !== message.id) ?? current);
      setSelectedId(null);
    } catch {
      setActionError("Could not delete the message. Try again.");
    }
  }

  function switchView(next: InboxView) {
    setView(next);
    setSelectedId(null);
  }

  const status = selected ? DISCORD_STATUS[selected.discord] : undefined;

  return (
    <div className="flex flex-col gap-3">
      {(error || actionError) && <ErrorBanner>{error ?? actionError}</ErrorBanner>}
      <div className={`${cardClass} flex overflow-hidden md:h-[calc(100dvh-13rem)] md:min-h-[30rem]`}>
        <div className={`${selected ? "hidden md:flex" : "flex"} w-full min-w-0 flex-col border-zinc-200 md:w-80 md:shrink-0 md:border-r dark:border-zinc-800`}>
          <div className="flex flex-col gap-3 border-b border-zinc-200 p-3 dark:border-zinc-800">
            <div role="tablist" aria-label="Folders" className="grid grid-cols-4 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-950">
              {INBOX_VIEWS.map(({ id, label, icon }) => (
                <button key={id} type="button" role="tab" aria-selected={view === id} onClick={() => switchView(id)} title={label} className={`flex flex-col items-center gap-0.5 rounded-md px-1 py-1.5 text-[11px] font-medium transition-colors ${view === id ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"}`}>
                  <span className="flex items-center gap-1">
                    <Icon className="size-3.5">{icon}</Icon>
                    {counts[id] > 0 && <span className="tabular-nums">{counts[id]}</span>}
                  </span>
                  {label}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <label className="relative flex min-w-0 flex-1 items-center">
                <Icon className="pointer-events-none absolute left-2.5 size-4 text-zinc-400">{ICONS.search}</Icon>
                <input type="search" aria-label="Search messages" placeholder="Search" value={query} onChange={(event) => setQuery(event.target.value)} className={`${inputClass} w-full pl-8`} />
              </label>
              <button type="button" aria-label="Mark all as read" title="Mark all as read" disabled={unreadInView.length === 0} onClick={() => apply(unreadInView.map((message) => message.id), { read: true })} className={`${iconButtonClass} size-9 border border-zinc-300 dark:border-zinc-700`}>
                <Icon>{ICONS.checkAll}</Icon>
              </button>
            </div>
          </div>
          {messages === null ? (
            !error && (
              <ul role="status" aria-label="Loading" className="flex-1 divide-y divide-zinc-200 dark:divide-zinc-800">
                {Array.from({ length: 6 }, (_, index) => (
                  <li key={index} className="flex flex-col gap-2 px-4 py-3">
                    <div className="flex justify-between gap-4">
                      <Skeleton className="h-3.5 w-28" />
                      <Skeleton className="h-3 w-10" />
                    </div>
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-2/3" />
                  </li>
                ))}
              </ul>
            )
          ) : visible.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-14 text-center text-sm text-zinc-500">
              <Icon className="size-6 text-zinc-400">{INBOX_VIEWS.find(({ id }) => id === view)?.icon}</Icon>
              {search ? "No messages match your search." : INBOX_VIEWS.find(({ id }) => id === view)?.empty}
            </div>
          ) : (
            <ul className={`${scrollAreaClass} min-h-0 flex-1 divide-y divide-zinc-200 dark:divide-zinc-800`}>
              {visible.map((message) => (
                <li key={message.id}>
                  <button type="button" onClick={() => open(message)} aria-current={message.id === selectedId ? "true" : undefined} className={`flex w-full gap-3 px-4 py-3 text-left transition-colors ${message.id === selectedId ? "bg-zinc-100 dark:bg-zinc-800" : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"}`}>
                    <span aria-hidden="true" className={`mt-1.5 size-2 shrink-0 rounded-full ${message.read ? "bg-transparent" : "bg-blue-600 dark:bg-blue-400"}`} />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className={`truncate text-sm ${message.read ? "font-medium text-zinc-700 dark:text-zinc-300" : "font-semibold text-zinc-900 dark:text-zinc-100"}`}>
                          {message.name || message.email}
                          {!message.read && <span className="sr-only"> (unread)</span>}
                        </span>
                        <time dateTime={message.createdAt ?? undefined} className="shrink-0 text-xs text-zinc-500">
                          {formatShortDate(message.createdAt)}
                        </time>
                      </span>
                      <span className={`line-clamp-2 text-xs break-words ${message.read ? "text-zinc-500" : "text-zinc-700 dark:text-zinc-300"}`}>{message.message}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className={`${selected ? "flex" : "hidden md:flex"} min-w-0 flex-1 flex-col`}>
          {selected ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
                <button type="button" onClick={() => setSelectedId(null)} className={`${iconButtonClass} md:hidden`} aria-label="Back to messages">
                  <Icon>{ICONS.arrowLeft}</Icon>
                </button>
                <div className="ml-auto flex items-center gap-0.5">
                  <a href={`mailto:${selected.email}`} aria-label={`Reply to ${selected.name || selected.email}`} title="Reply" className={iconButtonClass}>
                    <Icon>{ICONS.reply}</Icon>
                  </a>
                  <button type="button" aria-label={selected.read ? "Mark as unread" : "Mark as read"} title={selected.read ? "Mark as unread" : "Mark as read"} onClick={() => apply([selected.id], { read: !selected.read })} className={iconButtonClass}>
                    <Icon>{selected.read ? ICONS.mail : ICONS.mailOpen}</Icon>
                  </button>
                  {selected.folder === "inbox" ? (
                    <button type="button" aria-label="Archive" title="Archive" onClick={() => move(selected, "archived")} className={iconButtonClass}>
                      <Icon>{ICONS.archive}</Icon>
                    </button>
                  ) : (
                    <button type="button" aria-label="Move to inbox" title="Move to inbox" onClick={() => move(selected, "inbox")} className={iconButtonClass}>
                      <Icon>{ICONS.inbox}</Icon>
                    </button>
                  )}
                  {selected.folder !== "hidden" && (
                    <button type="button" aria-label="Hide" title="Hide" onClick={() => move(selected, "hidden")} className={iconButtonClass}>
                      <Icon>{ICONS.eyeOff}</Icon>
                    </button>
                  )}
                  <ConfirmButton label="Delete message" icon={ICONS.trash} title="Delete this message?" description={`The message from ${selected.name || selected.email} will be deleted permanently.`} confirmLabel="Delete message" onConfirm={() => handleDelete(selected)} />
                </div>
              </div>
              <article className={`${scrollAreaClass} min-h-0 flex-1 px-6 py-5`}>
                <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-sm font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">{(selected.name || selected.email).slice(0, 1).toUpperCase()}</span>
                    <div className="min-w-0">
                      <h2 className="font-semibold break-words">{selected.name || "No name"}</h2>
                      <a href={`mailto:${selected.email}`} className="text-sm break-all text-zinc-500 hover:underline">
                        {selected.email}
                      </a>
                    </div>
                  </div>
                  <time dateTime={selected.createdAt ?? undefined} className="text-xs text-zinc-500">
                    {selected.createdAt ? new Date(selected.createdAt).toLocaleString() : ""}
                  </time>
                </header>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {status && <Badge tone={status.tone}>{status.label}</Badge>}
                  {selected.folder === "archived" && <Badge>Archived</Badge>}
                  {selected.folder === "hidden" && <Badge>Hidden</Badge>}
                </div>
                <p className="mt-5 text-sm leading-relaxed break-words whitespace-pre-wrap text-zinc-800 dark:text-zinc-200">{selected.message}</p>
              </article>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center text-sm text-zinc-500">
              <Icon className="size-6 text-zinc-400">{ICONS.mailOpen}</Icon>
              Select a message to read it.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function WebhookSettings({ user }: { user: User }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    user
      .getIdToken()
      .then(hasDiscordWebhook)
      .then(setConfigured, () => setError("Could not load the webhook status."));
  }, [user]);

  function open() {
    setError(null);
    setUrl("");
    dialog.current?.showModal();
  }

  function close() {
    dialog.current?.close();
  }

  async function save(nextUrl: string | null) {
    setError(null);
    setBusy(true);
    try {
      await saveDiscordWebhook(await user.getIdToken(), nextUrl);
      setConfigured(nextUrl !== null);
      setUrl("");
      close();
    } catch {
      setError("Something went wrong. Check the URL and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidDiscordWebhookUrl(url.trim())) {
      setError("Enter a Discord webhook URL like https://discord.com/api/webhooks/…");
      return;
    }
    await save(url.trim());
  }

  return (
    <>
      <button type="button" onClick={open} className={`${secondaryButtonClass} gap-2 bg-white dark:bg-zinc-900`}>
        Discord webhook
        {configured && (
          <>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4 text-emerald-600 dark:text-emerald-400">
              <path d="M20 6 9 17l-5-5" />
            </svg>
            <span className="sr-only">(connected)</span>
          </>
        )}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="webhook-dialog-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className={`${dialogClass} max-w-md`}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-5 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="webhook-dialog-title" className="text-lg font-semibold">
                Discord webhook
              </h2>
              <p className="mt-1 text-sm text-zinc-500">{configured ? "New contact messages are posted to Discord." : "New contact messages are only saved to Firestore until you add a webhook."}</p>
            </div>
            {configured !== null && <Badge tone={configured ? "success" : "neutral"}>{configured ? "Connected" : "Not set"}</Badge>}
          </div>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Webhook URL
            <input type="url" required autoComplete="off" placeholder={configured ? "Paste a new URL to replace it" : "https://discord.com/api/webhooks/…"} value={url} onChange={(event) => setUrl(event.target.value)} className={inputClass} />
          </label>
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {configured ? (
              <ConfirmButton
                label="Remove webhook"
                title="Remove the Discord webhook?"
                description="New contact messages will only be saved here until you add a webhook again."
                confirmLabel="Remove"
                disabled={busy}
                onConfirm={() => save(null)}
              />
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button type="button" onClick={close} className={secondaryButtonClass}>
                Cancel
              </button>
              <button type="submit" disabled={busy} className={primaryButtonClass}>
                {busy ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </form>
      </dialog>
    </>
  );
}
