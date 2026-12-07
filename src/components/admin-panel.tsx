"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { onAuthStateChanged, signInWithCustomToken, signOut, type User } from "firebase/auth";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy, type SortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { getFirebaseAuth } from "@/lib/firebase";
import { Logo } from "@/components/logo";
import { listMembers, memberPhotoUrl, MEMBER_NAME_MAX_LENGTH, MEMBER_POSITION_MAX_LENGTH, MEMBER_WEBSITE_MAX_LENGTH, normalizeMemberDetails, type MemberDetails, type MemberProfile } from "@/lib/members";
import { listRepositoryProfiles, normalizeRepositoryDetails, parseRepository, REPOSITORY_NAME_MAX_LENGTH, type RepositoryDetails, type RepositoryProfile } from "@/lib/repositories";
import { listTags, normalizeTagName, TAG_NAME_MAX_LENGTH, type Tag } from "@/lib/tags";
import { isValidDiscordWebhookUrl } from "@/lib/discord";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { addMember, addRepository, addTag, createMemberEditLink, deleteContactMessage, hasDiscordWebhook, listContactMessages, listMemberEditLinkExpiries, removeMember, removeRepository, removeTag, reorderMembers, reorderRepositories, reorderTags, saveDiscordWebhook, setMemberHidden, setMemberTags, setRepositoryMembers, setRepositoryTags, signInHeadAdmin, updateContactMessages, updateMember, updateRepository, uploadMemberPhoto, verifyHeadAdmin, type ContactFolder, type ContactMessage } from "@/app/admin/actions";

const inputClass = "h-9 rounded-md border border-zinc-300 bg-white px-3 text-sm font-normal text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-300 dark:focus:ring-zinc-100/10";
const primaryButtonClass = "inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300";
const secondaryButtonClass = "inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 px-4 text-sm font-medium transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800";
const iconButtonClass = "inline-flex size-8 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-100 disabled:opacity-30 disabled:hover:bg-transparent dark:text-zinc-400 dark:hover:bg-zinc-800";
const dangerIconButtonClass = "inline-flex size-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-zinc-500 dark:text-zinc-400 dark:hover:bg-red-950 dark:hover:text-red-400";
const dangerLinkClass = "rounded-md px-2 py-1 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-950";
const cardClass = "rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900";
const cardGridClass = "grid gap-3 sm:grid-cols-2 lg:grid-cols-3";
const scrollAreaClass = "scroll-area [--line:var(--color-zinc-300)] [--muted:var(--color-zinc-400)] dark:[--line:var(--color-zinc-700)] dark:[--muted:var(--color-zinc-500)]";
const dialogClass = "m-auto w-[calc(100%-2rem)] rounded-xl border border-zinc-200 bg-white p-0 text-zinc-900 shadow-xl backdrop:bg-zinc-950/50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100";

type Tab = "members" | "repositories" | "tags" | "inbox";

const ICONS = {
  members: <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />,
  book: <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />,
  trash: <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" />,
  pencil: <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />,
  tag: <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42zM7.5 7.5h.01" />,
  reply: <path d="M9 17 4 12l5-5M20 18v-2a4 4 0 0 0-4-4H4" />,
  camera: <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3zM12 17a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />,
  link: <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />,
  copy: <path d="M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Zm-6 8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2" />,
  check: <path d="M20 6 9 17l-5-5" />,
  checkAll: <path d="M18 6 7 17l-5-5M22 10l-7.5 7.5L13 16" />,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  lock: <path d="M7 11V7a5 5 0 0 1 10 0v4M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z" />,
  grip: <path d="M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01" strokeWidth={3} />,
  inbox: <path d="M22 12h-6l-2 3h-4l-2-3H2M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />,
  archive: <path d="M21 8v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8M1 3h22v5H1zM10 12h4" />,
  eye: <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />,
  eyeOff: <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61M2 2l20 20" />,
  mail: <path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm18 2-10 7L2 6" />,
  mailOpen: <path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6ZM22 10l-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10" />,
  arrowLeft: <path d="m12 19-7-7 7-7M19 12H5" />,
  search: <path d="m21 21-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z" />,
  external: <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6m4-3h6v6m-11 5L21 3" />,
  signOut: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9" />,
};

const TABS: { id: Tab; label: string; description: string; icon: ReactNode }[] = [
  { id: "members", label: "Members", description: "People shown in the Members section of the home page. Drag cards to change their order.", icon: ICONS.members },
  { id: "repositories", label: "Repositories", description: "GitHub repositories shown on the site. Drag cards to change their order.", icon: ICONS.book },
  { id: "tags", label: "Tags", description: "Labels you can give members and repositories. Drag to change the order they're listed in.", icon: ICONS.tag },
  { id: "inbox", label: "Inbox", description: "Messages sent through the contact page, and where they're forwarded.", icon: ICONS.inbox },
];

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

function Toolbar({ summary, children }: { summary: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-zinc-500">{summary}</p>
      {children}
    </div>
  );
}

function ErrorBanner({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
      {children}
    </p>
  );
}

function EmptyState({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-zinc-300 px-6 py-14 text-center text-sm text-zinc-500 dark:border-zinc-700">
      <Icon className="size-6 text-zinc-400">{icon}</Icon>
      {children}
    </div>
  );
}

function Skeleton({ className }: { className: string }) {
  return <span className={`block animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800 ${className}`} />;
}

function SkeletonCards({ count = 6 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading" className={cardGridClass}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={`${cardClass} flex flex-col gap-4 p-4`}>
          <div className="flex items-center justify-between">
            <Skeleton className="size-6" />
            <div className="flex gap-1.5">
              <Skeleton className="size-7" />
              <Skeleton className="size-7" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3.5 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function SkeletonRows({ count = 5 }: { count?: number }) {
  return (
    <ul role="status" aria-label="Loading" className="divide-y divide-zinc-200 dark:divide-zinc-800">
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="flex items-center gap-3 px-4 py-3">
          <Skeleton className="size-6" />
          <Skeleton className={`h-3.5 ${["w-40", "w-28", "w-52", "w-36", "w-24"][index % 5]}`} />
        </li>
      ))}
    </ul>
  );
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

function SortableList<T>({ items, getId, strategy, disabled, onReorder, className, children }: { items: T[]; getId: (item: T) => string; strategy: SortingStrategy; disabled?: boolean; onReorder: (next: T[]) => void; className: string; children: (item: T) => ReactNode }) {
  const id = useId();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = items.findIndex((item) => getId(item) === active.id);
    const to = items.findIndex((item) => getId(item) === over.id);
    if (from === -1 || to === -1) return;
    onReorder(arrayMove(items, from, to));
  }

  return (
    <DndContext id={id} sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items.map(getId)} strategy={strategy} disabled={disabled}>
        <ul className={className}>{items.map(children)}</ul>
      </SortableContext>
    </DndContext>
  );
}

function SortableItem({ id, label, className, draggingClassName, children }: { id: string; label: string; className: string; draggingClassName: string; children: (handle: ReactNode) => ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  const disabled = attributes["aria-disabled"];
  const handle = (
    <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={`Drag to reorder ${label}`} title="Drag to reorder" disabled={disabled} className={`${iconButtonClass} cursor-grab touch-none active:cursor-grabbing disabled:cursor-not-allowed`}>
      <Icon>{ICONS.grip}</Icon>
    </button>
  );
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={`${className} ${isDragging ? `relative z-10 ${draggingClassName}` : ""}`}>
      {children(handle)}
    </li>
  );
}

function useNow(intervalMs = 60_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

function describeLinkExpiry(expiresAt: string, now: number): { label: string; tone: "success" | "warning" | "danger"; date: string } {
  const remaining = new Date(expiresAt).getTime() - now;
  const date = new Date(expiresAt).toLocaleString();
  if (remaining <= 0) return { label: "Link expired", tone: "danger", date };
  const days = Math.floor(remaining / 86_400_000);
  const hours = Math.floor(remaining / 3_600_000);
  const minutes = Math.max(1, Math.ceil(remaining / 60_000));
  const left = days >= 1 ? `${days} ${days === 1 ? "day" : "days"}` : hours >= 1 ? `${hours} ${hours === 1 ? "hour" : "hours"}` : `${minutes} min`;
  return { label: `${left} left`, tone: remaining < 86_400_000 ? "warning" : "success", date };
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
  const [tab, setTabState] = useState<Tab>("members");
  const [submitting, setSubmitting] = useState(false);
  const [messages, setMessages] = useState<ContactMessage[] | null>(null);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const unread = messages?.filter((message) => message.folder === "inbox" && !message.read).length ?? 0;

  useEffect(() => {
    function syncFromHash() {
      const fromHash = TABS.find(({ id }) => `#${id}` === window.location.hash);
      if (fromHash) setTabState(fromHash.id);
    }
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  function setTab(next: Tab) {
    setTabState(next);
    window.history.replaceState(null, "", `#${next}`);
  }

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

  const current = TABS.find(({ id }) => id === tab) ?? TABS[0];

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
          {TABS.map(({ id, label, icon }) => (
            <button key={id} type="button" aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)} className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${tab === id ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100" : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-100"}`}>
              <Icon>{icon}</Icon>
              {label}
              {id === "inbox" && unread > 0 && (
                <span className="ml-auto rounded-full bg-zinc-900 px-1.5 py-0.5 text-[11px] leading-none font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                  {unread}
                  <span className="sr-only"> unread</span>
                </span>
              )}
            </button>
          ))}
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
              <h1 className="text-2xl font-semibold tracking-tight">{current.label}</h1>
              <p className="mt-1 text-sm text-zinc-500">{current.description}</p>
            </div>
            {tab === "inbox" && <WebhookSettings user={user} />}
          </header>
          {tab === "members" && <MembersManager user={user} />}
          {tab === "repositories" && <RepositoriesManager user={user} />}
          {tab === "tags" && <TagsManager user={user} />}
          {tab === "inbox" && <Inbox user={user} messages={messages} error={messagesError} setMessages={setMessages} />}
        </div>
      </main>
    </div>
  );
}

function useTags(): Tag[] {
  const [tags, setTags] = useState<Tag[]>([]);
  useEffect(() => {
    listTags().then(setTags, () => setTags([]));
  }, []);
  return tags;
}

function useMutation(reload: () => Promise<void>) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function mutate(change: () => Promise<void>) {
    setError(null);
    setBusy(true);
    try {
      await change();
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      await reload().catch(() => undefined);
      setBusy(false);
    }
  }

  return { busy, error, setError, mutate };
}

function MembersManager({ user }: { user: User }) {
  const [members, setMembers] = useState<MemberProfile[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const tags = useTags();
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [linkExpiries, setLinkExpiries] = useState<Record<string, string>>({});
  const now = useNow();
  const { busy, error, setError, mutate } = useMutation(async () => setMembers(await listMembers()));

  useEffect(() => {
    listMembers().then(setMembers, () => setLoadError("Could not load members."));
  }, []);

  useEffect(() => {
    user
      .getIdToken()
      .then(listMemberEditLinkExpiries)
      .then(setLinkExpiries, () => setLinkExpiries({}));
  }, [user]);

  async function handleReorder(next: MemberProfile[]) {
    setMembers(next);
    await mutate(async () => reorderMembers(await user.getIdToken(), next.map((member) => member.id)));
  }

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const details = normalizeMemberDetails({ name, position });
    if (!details) {
      setError(`Enter a full name under ${MEMBER_NAME_MAX_LENGTH} characters and a position under ${MEMBER_POSITION_MAX_LENGTH} characters.`);
      return;
    }
    await mutate(async () => {
      await addMember(await user.getIdToken(), details.name, details.position);
      setName("");
      setPosition("");
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <Toolbar summary={members ? `${members.length} ${members.length === 1 ? "member" : "members"}` : "Loading members…"}>
        <form onSubmit={handleAdd} className="flex w-full flex-wrap gap-2 sm:w-auto">
          <input
            required
            aria-label="Full name"
            placeholder="Name"
            maxLength={MEMBER_NAME_MAX_LENGTH}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError(null);
            }}
            className={`${inputClass} min-w-0 flex-1 sm:w-44`}
          />
          <input
            aria-label="Position"
            placeholder="Position"
            maxLength={MEMBER_POSITION_MAX_LENGTH}
            value={position}
            onChange={(event) => {
              setPosition(event.target.value);
              setError(null);
            }}
            className={`${inputClass} min-w-0 flex-1 sm:w-36`}
          />
          <button type="submit" disabled={busy} className={`${primaryButtonClass} gap-1.5`}>
            <Icon>{ICONS.plus}</Icon>
            {busy ? "Adding…" : "Add"}
          </button>
        </form>
      </Toolbar>
      {(error || loadError) && <ErrorBanner>{error ?? loadError}</ErrorBanner>}
      {members === null ? (
        !loadError && <SkeletonCards />
      ) : members.length === 0 ? (
        <EmptyState icon={ICONS.members}>No members yet. Add the first one above.</EmptyState>
      ) : (
        <SortableList items={members} getId={(member) => member.id} strategy={rectSortingStrategy} disabled={busy} onReorder={handleReorder} className={cardGridClass}>
          {(member) => (
            <SortableItem key={member.id} id={member.id} label={member.name || "member"} className={`${cardClass} flex`} draggingClassName="shadow-xl ring-2 ring-zinc-900/10 dark:ring-zinc-100/20">
              {(handle) => (
                <MemberCard
                  key={`${member.name}:${member.position}:${member.linkedin}:${member.github}:${member.website}:${member.photoUrl}:${member.tagIds.join(",")}:${member.hidden}`}
                  user={user}
                  member={member}
                  tags={tags}
                  busy={busy}
                  handle={handle}
                  now={now}
                  linkExpiresAt={linkExpiries[member.id] ?? null}
                  onLinkCreated={(expiresAt) => setLinkExpiries((current) => ({ ...current, [member.id]: expiresAt }))}
                  onToggleHidden={() => mutate(async () => setMemberHidden(await user.getIdToken(), member.id, !member.hidden))}
                  onRemove={() => mutate(async () => removeMember(await user.getIdToken(), member.id))}
                />
              )}
            </SortableItem>
          )}
        </SortableList>
      )}
    </div>
  );
}

function MemberCard({ user, member, tags, busy, handle, now, linkExpiresAt, onLinkCreated, onToggleHidden, onRemove }: { user: User; member: MemberProfile; tags: Tag[]; busy: boolean; handle: ReactNode; now: number; linkExpiresAt: string | null; onLinkCreated: (expiresAt: string) => void; onToggleHidden: () => Promise<void>; onRemove: () => Promise<void> }) {
  const initial: MemberDetails = { name: member.name, position: member.position, linkedin: member.linkedin, github: member.github, website: member.website };
  const dialog = useRef<HTMLDialogElement>(null);
  const [details, setDetails] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [photoUrl, setPhotoUrl] = useState(member.photoUrl);
  const [tagIds, setTagIds] = useState(member.tagIds);
  const [editLink, setEditLink] = useState<{ url: string; expiresAt: string; copied: boolean } | null>(null);
  const [linkBusy, setLinkBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const formId = useId();
  const titleId = useId();
  const avatarUrl = memberPhotoUrl({ photoUrl, github: saved.github });
  const dirty = (Object.keys(details) as (keyof MemberDetails)[]).some((key) => details[key] !== saved[key]);
  const displayName = saved.name || "Unnamed member";
  const hidden = member.hidden;
  const linkExpiry = linkExpiresAt ? describeLinkExpiry(linkExpiresAt, now) : null;

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function openEditor() {
    setError(null);
    dialog.current?.showModal();
  }

  function closeEditor() {
    dialog.current?.close();
  }

  function discard() {
    setDetails(saved);
    setError(null);
    closeEditor();
  }

  function change(key: keyof MemberDetails, value: string) {
    setDetails((current) => ({ ...current, [key]: value }));
  }

  async function copyEditLink() {
    if (!editLink) return;
    const copied = await navigator.clipboard.writeText(editLink.url).then(
      () => true,
      () => false,
    );
    setEditLink({ ...editLink, copied });
  }

  async function handleEditLink() {
    setError(null);
    setLinkBusy(true);
    try {
      const { token, expiresAt } = await createMemberEditLink(await user.getIdToken(), member.id);
      const url = `${window.location.origin}/?edit=${token}`;
      const copied = await navigator.clipboard.writeText(url).then(
        () => true,
        () => false,
      );
      setEditLink({ url, expiresAt, copied });
      onLinkCreated(expiresAt);
    } catch {
      setError("Could not create a link. Try again.");
    } finally {
      setLinkBusy(false);
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = normalizeMemberDetails(details);
    if (!next) {
      setError("Check the name, position, LinkedIn username, GitHub username and website.");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const result = await updateMember(await user.getIdToken(), member.id, next);
      setDetails(result);
      setSaved(result);
      closeEditor();
    } catch {
      setError("Could not save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePhoto(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const photo = await shrinkPhoto(file).catch(() => {
        throw new Error("unreadable");
      });
      const formData = new FormData();
      formData.append("photo", photo, "photo.jpg");
      setPhotoUrl(await uploadMemberPhoto(await user.getIdToken(), member.id, formData));
    } catch (uploadError) {
      setError(uploadError instanceof Error && uploadError.message === "unreadable" ? "Could not read this photo. Try saving it as a JPG or PNG first." : "Could not upload the photo. Try again.");
    } finally {
      setUploading(false);
      if (photoInput.current) photoInput.current.value = "";
    }
  }

  const avatar = (size: number, className: string) =>
    avatarUrl ? (
      <Image src={avatarUrl} alt="" width={size} height={size} className={`${className} shrink-0 rounded-full bg-zinc-100 object-cover dark:bg-zinc-800`} />
    ) : (
      <span className={`${className} flex shrink-0 items-center justify-center rounded-full bg-zinc-100 font-medium text-zinc-500 dark:bg-zinc-800`}>{saved.name.slice(0, 1).toUpperCase()}</span>
    );

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3 p-3">
      <div className="flex items-center justify-between gap-2">
        {handle}
        <div className="flex items-center gap-0.5">
          <Picker
            options={tags}
            selected={tagIds}
            title={`Tags for ${displayName}`}
            onSave={async (next) => {
              await setMemberTags(await user.getIdToken(), member.id, next);
              setTagIds(next);
            }}
          />
          <button type="button" aria-pressed={hidden} aria-label={`Hide ${displayName}`} title={hidden ? "Show on website" : "Hide from website"} disabled={busy} onClick={onToggleHidden} className={iconButtonClass}>
            <Icon>{hidden ? ICONS.eyeOff : ICONS.eye}</Icon>
          </button>
          <button type="button" aria-haspopup="dialog" aria-label={`Edit ${displayName}`} title="Edit" onClick={openEditor} className={iconButtonClass}>
            <Icon>{ICONS.pencil}</Icon>
          </button>
          <ConfirmButton label={`Remove ${displayName}`} icon={ICONS.trash} title={`Remove ${displayName}?`} description="Their profile and photo will be deleted permanently. This can't be undone." confirmLabel="Remove member" disabled={busy} onConfirm={onRemove} />
        </div>
      </div>
      <button type="button" onClick={openEditor} className={`flex min-w-0 items-center gap-3 rounded-lg px-1 pb-1 text-left ${hidden ? "opacity-50" : ""}`}>
        {avatar(48, "size-12 text-base")}
        <span className="min-w-0">
          <span className="block text-sm font-semibold break-words">{displayName}</span>
          {saved.position && <span className="block text-xs break-words text-zinc-500">{saved.position}</span>}
        </span>
      </button>
      {(dirty || linkExpiry || hidden) && (
        <div className="flex flex-wrap gap-1.5 px-1">
          {hidden && <Badge>Hidden</Badge>}
          {dirty && <Badge tone="warning">Unsaved</Badge>}
          {linkExpiry && (
            <span title={`Edit link ${linkExpiry.tone === "danger" ? "expired" : "expires"} ${linkExpiry.date}`}>
              <Badge tone={linkExpiry.tone}>
                <Icon className="mr-1 size-3">{ICONS.pencil}</Icon>
                <span className="sr-only">Edit link: </span>
                {linkExpiry.label}
              </Badge>
            </span>
          )}
        </div>
      )}
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeEditor();
        }}
        className={`${dialogClass} max-h-[calc(100dvh-2rem)] max-w-lg flex-col overflow-hidden open:flex`}
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <h2 id={titleId} className="min-w-0 text-lg font-semibold break-words">
            Edit {displayName}
          </h2>
          <button type="button" aria-label="Close" onClick={closeEditor} className={iconButtonClass}>
            <Icon>{ICONS.close}</Icon>
          </button>
        </div>
        <div className={`${scrollAreaClass} flex min-h-0 flex-1 flex-col gap-6 px-6 py-5`}>
          <section className="flex items-center gap-4">
            {avatar(64, "size-16 text-xl")}
            <div className="flex flex-col gap-1">
              <input ref={photoInput} type="file" accept="image/*" className="hidden" onChange={(event) => handlePhoto(event.target.files?.[0])} />
              <button type="button" disabled={uploading} onClick={() => photoInput.current?.click()} className={`${secondaryButtonClass} gap-2`}>
                <Icon>{ICONS.camera}</Icon>
                {uploading ? "Uploading…" : photoUrl ? "Change photo" : "Upload photo"}
              </button>
              <p className="text-xs text-zinc-500">{photoUrl ? "Uploaded photo." : saved.github ? "Using the GitHub avatar." : "No photo yet."}</p>
            </div>
          </section>
          <form id={formId} onSubmit={handleSave} className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
              Full name
              <input required placeholder="Name" value={details.name} maxLength={MEMBER_NAME_MAX_LENGTH} onChange={(event) => change("name", event.target.value)} className={inputClass} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
              Position
              <input placeholder="Position" value={details.position} maxLength={MEMBER_POSITION_MAX_LENGTH} onChange={(event) => change("position", event.target.value)} className={inputClass} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
              LinkedIn username
              <input placeholder="e.g. jane-doe" value={details.linkedin} onChange={(event) => change("linkedin", event.target.value)} className={inputClass} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
              GitHub username
              <input placeholder="e.g. janedoe" value={details.github} onChange={(event) => change("github", event.target.value)} className={inputClass} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500 sm:col-span-2">
              Website
              <input inputMode="url" autoComplete="url" placeholder="https://example.com" value={details.website} maxLength={MEMBER_WEBSITE_MAX_LENGTH} onChange={(event) => change("website", event.target.value)} className={inputClass} />
            </label>
          </form>
          <section className="flex flex-col gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">Self-service edit link</h3>
              {linkExpiry && <Badge tone={linkExpiry.tone}>{linkExpiry.label}</Badge>}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {editLink
                ? `${editLink.copied ? "Link copied. " : "Send this link to the member. "}It expires on ${new Date(editLink.expiresAt).toLocaleString()}. Creating a new link cancels this one.`
                : linkExpiry
                  ? linkExpiry.tone === "danger"
                    ? `The last link expired on ${linkExpiry.date}. Create a new one if the member still needs to edit their profile.`
                    : `A link is active until ${linkExpiry.date}. Links can't be shown again, so create a new one if you need to copy it. That cancels the current link.`
                  : "Create a 7-day link the member can use to edit their own profile."}
            </p>
            {editLink && (
              <div className="flex gap-2">
                <input readOnly value={editLink.url} onFocus={(event) => event.target.select()} aria-label="Edit link" className={`${inputClass} min-w-0 flex-1 font-mono text-xs`} />
                <button type="button" onClick={copyEditLink} className={`${secondaryButtonClass} gap-2 bg-white dark:bg-zinc-900`}>
                  <Icon>{editLink.copied ? ICONS.check : ICONS.copy}</Icon>
                  {editLink.copied ? "Copied" : "Copy"}
                </button>
              </div>
            )}
            <button type="button" disabled={linkBusy} onClick={handleEditLink} className={`${secondaryButtonClass} gap-2 self-start bg-white dark:bg-zinc-900`}>
              <Icon>{ICONS.link}</Icon>
              {linkBusy ? "Creating…" : linkExpiry || editLink ? "Create new link" : "Create link"}
            </button>
          </section>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-zinc-200 px-6 py-4 dark:border-zinc-800">
          {error && (
            <p role="alert" className="mr-auto text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
          <button type="button" onClick={discard} className={secondaryButtonClass}>
            {dirty ? "Discard" : "Close"}
          </button>
          <button type="submit" form={formId} disabled={!dirty || saving} className={primaryButtonClass}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </dialog>
    </div>
  );
}

type PickerKind = "tags" | "members";

const PICKER_COPY: Record<PickerKind, { label: string; icon: ReactNode; empty: string }> = {
  tags: { label: "Tags", icon: ICONS.tag, empty: "No tags yet. Create them in the Tags section." },
  members: { label: "Members", icon: ICONS.members, empty: "No members yet. Add them in the Members section." },
};

function Picker({ kind = "tags", options, selected, title, onSave }: { kind?: PickerKind; options: { id: string; name: string }[]; selected: string[]; title: string; onSave: (ids: string[]) => Promise<void> }) {
  const copy = PICKER_COPY[kind];
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<string[]>(selected);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const count = options.filter((option) => selected.includes(option.id)).length;

  function open() {
    setDraft(selected);
    setError(null);
    dialog.current?.showModal();
  }

  function close() {
    dialog.current?.close();
  }

  function toggle(id: string) {
    setDraft((current) => (current.includes(id) ? current.filter((selectedId) => selectedId !== id) : [...current, id]));
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await onSave(options.filter((option) => draft.includes(option.id)).map((option) => option.id));
      close();
    } catch {
      setError(`Could not save the ${copy.label.toLowerCase()}. Try again.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-label={count > 0 ? `${title} (${count} selected)` : title} title={count > 0 ? `${copy.label} (${count})` : copy.label} onClick={open} className={`${iconButtonClass} relative`}>
        <Icon>{copy.icon}</Icon>
        {count > 0 && (
          <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-zinc-900 px-1 text-[10px] leading-none font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
            {count}
          </span>
        )}
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className={`${dialogClass} max-w-sm`}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4 p-6">
          <h2 className="text-lg font-semibold break-words">{title}</h2>
          {options.length === 0 ? (
            <p className="text-sm text-zinc-500">{copy.empty}</p>
          ) : (
            <ul className={`${scrollAreaClass} -mx-2 flex max-h-72 flex-col rounded-md border border-zinc-200 p-1 dark:border-zinc-800`}>
              {options.map((option) => (
                <li key={option.id}>
                  <label className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                    <input type="checkbox" checked={draft.includes(option.id)} onChange={() => toggle(option.id)} className="size-4 accent-zinc-900 dark:accent-zinc-100" />
                    <span className="break-words">{option.name}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={close} className={secondaryButtonClass}>
              Cancel
            </button>
            <button type="submit" disabled={busy || options.length === 0} className={primaryButtonClass}>
              {busy ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

function RepositoryEditor({ details, repositoryName, title, onSave }: { details: RepositoryDetails; repositoryName: string; title: string; onSave: (details: RepositoryDetails) => Promise<void> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<RepositoryDetails>(details);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function open() {
    setDraft(details);
    setError(null);
    dialog.current?.showModal();
  }

  function close() {
    dialog.current?.close();
  }

  function change(key: keyof RepositoryDetails, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
    setError(null);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeRepositoryDetails(draft);
    if (!normalized) {
      setError("Check the name and website.");
      return;
    }
    setBusy(true);
    try {
      await onSave(normalized);
      close();
    } catch {
      setError("Could not save the repository. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-label={title} title="Edit" onClick={open} className={iconButtonClass}>
        <Icon>{ICONS.pencil}</Icon>
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className={`${dialogClass} max-w-md`}
      >
        <form onSubmit={handleSave} noValidate className="flex flex-col gap-4 p-6">
          <h2 className="text-lg font-semibold break-words">{title}</h2>
          <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
            Name
            <input placeholder={repositoryName} value={draft.name} maxLength={REPOSITORY_NAME_MAX_LENGTH} onChange={(event) => change("name", event.target.value)} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
            Website
            <input inputMode="url" autoComplete="url" placeholder="https://example.com" value={draft.website} maxLength={MEMBER_WEBSITE_MAX_LENGTH} onChange={(event) => change("website", event.target.value)} className={inputClass} />
          </label>
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={close} className={secondaryButtonClass}>
              Cancel
            </button>
            <button type="submit" disabled={busy} className={primaryButtonClass}>
              {busy ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

function RepositoriesManager({ user }: { user: User }) {
  const tags = useTags();
  const [members, setMembers] = useState<MemberProfile[]>([]);
  const [repositories, setRepositories] = useState<RepositoryProfile[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const { busy, error, setError, mutate } = useMutation(async () => setRepositories(await listRepositoryProfiles()));

  useEffect(() => {
    listRepositoryProfiles().then(setRepositories, () => setLoadError("Could not load repositories."));
    listMembers().then(setMembers, () => setMembers([]));
  }, []);

  async function handleReorder(next: RepositoryProfile[]) {
    setRepositories(next);
    await mutate(async () => reorderRepositories(await user.getIdToken(), next.map((repository) => repository.fullName)));
  }

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fullName = parseRepository(input);
    if (!fullName) {
      setError("Enter a repository like BosEriko/life.");
      return;
    }
    if (repositories?.some((repository) => repository.fullName.toLowerCase() === fullName.toLowerCase())) {
      setError(`${fullName} is already added.`);
      return;
    }
    await mutate(async () => {
      await addRepository(await user.getIdToken(), fullName);
      setInput("");
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <Toolbar summary={repositories ? `${repositories.length} ${repositories.length === 1 ? "repository" : "repositories"}` : "Loading repositories…"}>
        <form onSubmit={handleAdd} className="flex w-full gap-2 sm:w-auto">
          <input
            required
            aria-label="Repository"
            placeholder="owner/repository"
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setError(null);
            }}
            className={`${inputClass} min-w-0 flex-1 sm:w-56`}
          />
          <button type="submit" disabled={busy} className={`${primaryButtonClass} gap-1.5`}>
            <Icon>{ICONS.plus}</Icon>
            {busy ? "Adding…" : "Add"}
          </button>
        </form>
      </Toolbar>
      {(error || loadError) && <ErrorBanner>{error ?? loadError}</ErrorBanner>}
      {repositories === null ? (
        !loadError && <SkeletonCards />
      ) : repositories.length === 0 ? (
        <EmptyState icon={ICONS.book}>No repositories yet. Add one like owner/repository above.</EmptyState>
      ) : (
        <SortableList items={repositories} getId={(repository) => repository.fullName.toLowerCase()} strategy={rectSortingStrategy} disabled={busy} onReorder={handleReorder} className={cardGridClass}>
          {(repository) => {
            const [owner, name] = repository.fullName.split("/");
            return (
              <SortableItem key={repository.fullName.toLowerCase()} id={repository.fullName.toLowerCase()} label={repository.fullName} className={`${cardClass} flex flex-col gap-3 p-3`} draggingClassName="shadow-xl ring-2 ring-zinc-900/10 dark:ring-zinc-100/20">
                {(handle) => (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      {handle}
                      <div className="flex items-center gap-0.5">
                        <Picker
                          options={tags}
                          selected={repository.tagIds}
                          title={`Tags for ${repository.fullName}`}
                          onSave={async (next) => {
                            await setRepositoryTags(await user.getIdToken(), repository.fullName, next);
                            setRepositories((current) => current?.map((item) => (item.fullName === repository.fullName ? { ...item, tagIds: next } : item)) ?? current);
                          }}
                        />
                        <Picker
                          kind="members"
                          options={members.map((member) => ({ id: member.id, name: member.name || "Unnamed member" }))}
                          selected={repository.memberIds}
                          title={`Members of ${repository.fullName}`}
                          onSave={async (next) => {
                            await setRepositoryMembers(await user.getIdToken(), repository.fullName, next);
                            setRepositories((current) => current?.map((item) => (item.fullName === repository.fullName ? { ...item, memberIds: next } : item)) ?? current);
                          }}
                        />
                        <RepositoryEditor
                          details={{ name: repository.name, website: repository.website }}
                          repositoryName={name}
                          title={`Edit ${repository.fullName}`}
                          onSave={async (next) => {
                            const saved = await updateRepository(await user.getIdToken(), repository.fullName, next);
                            setRepositories((current) => current?.map((item) => (item.fullName === repository.fullName ? { ...item, ...saved } : item)) ?? current);
                          }}
                        />
                        <ConfirmButton label={`Remove ${repository.fullName}`} icon={ICONS.trash} title={`Remove ${repository.fullName}?`} description="It will no longer be shown on the site. You can add it again later." confirmLabel="Remove" disabled={busy} onConfirm={() => mutate(async () => removeRepository(await user.getIdToken(), repository.fullName))} />
                      </div>
                    </div>
                    <a href={`https://github.com/${repository.fullName}`} target="_blank" rel="noopener noreferrer" className="group flex min-w-0 items-center gap-3 px-1 pb-1">
                      <Image src={`https://avatars.githubusercontent.com/${owner}?s=96`} alt="" width={48} height={48} className="size-12 shrink-0 rounded-lg bg-zinc-100 dark:bg-zinc-800" />
                      <span className="min-w-0">
                        <span className="block text-xs break-words text-zinc-500">{owner}</span>
                        <span className="block text-sm font-semibold break-words group-hover:underline">{repository.name || name}</span>
                      </span>
                    </a>
                  </>
                )}
              </SortableItem>
            );
          }}
        </SortableList>
      )}
    </div>
  );
}

function TagsManager({ user }: { user: User }) {
  const [tags, setTags] = useState<Tag[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const { busy, error, setError, mutate } = useMutation(async () => setTags(await listTags()));

  useEffect(() => {
    listTags().then(setTags, () => setLoadError("Could not load tags."));
  }, []);

  async function handleReorder(next: Tag[]) {
    setTags(next);
    await mutate(async () => reorderTags(await user.getIdToken(), next.map((tag) => tag.id)));
  }

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeTagName(name);
    if (!normalized) {
      setError(`Enter a tag name under ${TAG_NAME_MAX_LENGTH} characters.`);
      return;
    }
    if (tags?.some((tag) => tag.name.toLowerCase() === normalized.toLowerCase())) {
      setError(`${normalized} already exists.`);
      return;
    }
    await mutate(async () => {
      await addTag(await user.getIdToken(), normalized);
      setName("");
    });
  }

  return (
    <section className={cardClass}>
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
        <div className="min-w-0">
          <h2 className="font-semibold">All tags</h2>
          <p className="mt-0.5 text-sm text-zinc-500">{tags ? `${tags.length} total` : "Loading…"}</p>
        </div>
        <form onSubmit={handleAdd} className="flex w-full gap-2 sm:w-auto">
          <input
            required
            aria-label="Tag name"
            placeholder="Tag name"
            maxLength={TAG_NAME_MAX_LENGTH}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError(null);
            }}
            className={`${inputClass} min-w-0 flex-1 sm:w-56`}
          />
          <button type="submit" disabled={busy} className={`${primaryButtonClass} gap-1.5`}>
            <Icon>{ICONS.plus}</Icon>
            {busy ? "Adding…" : "Add"}
          </button>
        </form>
      </header>
      {(error || loadError) && <p className="px-5 pt-3 text-sm text-red-600 dark:text-red-400">{error ?? loadError}</p>}
      {tags === null ? (
        !loadError && <SkeletonRows />
      ) : tags.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-zinc-500">No tags yet.</p>
      ) : (
        <SortableList items={tags} getId={(tag) => tag.id} strategy={verticalListSortingStrategy} disabled={busy} onReorder={handleReorder} className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {(tag) => (
            <SortableItem key={tag.id} id={tag.id} label={tag.name} className="flex items-center justify-between gap-4 bg-white py-2 pr-5 pl-3 dark:bg-zinc-900" draggingClassName="rounded-lg shadow-lg ring-1 ring-zinc-200 dark:ring-zinc-700">
              {(handle) => (
                <>
                  <span className="flex min-w-0 items-center gap-2 text-sm font-medium break-words">
                    {handle}
                    {tag.name}
                    {tag.locked && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                        <Icon className="size-3">{ICONS.lock}</Icon>
                        Built-in
                      </span>
                    )}
                  </span>
                  <ConfirmButton
                    label={`Delete ${tag.name}`}
                    icon={ICONS.trash}
                    title={`Delete "${tag.name}"?`}
                    description="It will be removed from every member and repository. This can't be undone."
                    confirmLabel="Delete tag"
                    disabled={busy || tag.locked}
                    buttonTitle={tag.locked ? "Built-in tags can't be deleted" : undefined}
                    onConfirm={() => mutate(async () => removeTag(await user.getIdToken(), tag.id))}
                  />
                </>
              )}
            </SortableItem>
          )}
        </SortableList>
      )}
    </section>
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
