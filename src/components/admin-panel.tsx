"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { onAuthStateChanged, signInWithCustomToken, signOut, type User } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import { Logo } from "@/components/logo";
import { listMembers, memberPhotoUrl, MEMBER_NAME_MAX_LENGTH, MEMBER_POSITION_MAX_LENGTH, MEMBER_WEBSITE_MAX_LENGTH, normalizeMemberDetails, type MemberDetails, type MemberProfile } from "@/lib/members";
import { listRepositoryProfiles, parseRepository } from "@/lib/repositories";
import { listTags, normalizeTagName, resolveTagNames, TAG_NAME_MAX_LENGTH, type Tag } from "@/lib/tags";
import { isValidDiscordWebhookUrl } from "@/lib/discord";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { addMember, addRepository, addTag, createMemberEditLink, deleteContactMessage, hasDiscordWebhook, listContactMessages, removeMember, removeRepository, removeTag, reorderMembers, saveDiscordWebhook, setMemberTags, setRepositoryTags, signInHeadAdmin, updateMember, uploadMemberPhoto, verifyHeadAdmin, type ContactMessage } from "@/app/admin/actions";

const inputClass = "h-9 rounded-md border border-zinc-300 bg-white px-3 text-sm font-normal text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-300 dark:focus:ring-zinc-100/10";
const primaryButtonClass = "inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300";
const secondaryButtonClass = "inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 px-4 text-sm font-medium transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800";
const iconButtonClass = "inline-flex size-8 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-100 disabled:opacity-30 disabled:hover:bg-transparent dark:text-zinc-400 dark:hover:bg-zinc-800";
const dangerLinkClass = "rounded-md px-2 py-1 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-950";

type Tab = "members" | "repositories" | "tags" | "contact";

const TABS: { id: Tab; label: string; description: string; icon: ReactNode }[] = [
  {
    id: "members",
    label: "Members",
    description: "People shown in the Members section of the home page.",
    icon: <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />,
  },
  {
    id: "repositories",
    label: "Repositories",
    description: "GitHub repositories shown in the Repositories section of the home page.",
    icon: <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />,
  },
  {
    id: "tags",
    label: "Tags",
    description: "Labels you can give members and repositories, like LLM Engineer or Chatbot Developer.",
    icon: <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42zM7.5 7.5h.01" />,
  },
  {
    id: "contact",
    label: "Contact",
    description: "Messages sent through the contact page, and where they're forwarded.",
    icon: <path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm18 2-10 7L2 6" />,
  },
];

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4 shrink-0">
      {children}
    </svg>
  );
}

function Card({ title, description, action, children }: { title: string; description?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
        <div className="min-w-0">
          <h2 className="font-semibold">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-zinc-500">{description}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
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

function EmptyRow({ children }: { children: ReactNode }) {
  return <p className="px-5 py-10 text-center text-sm text-zinc-500">{children}</p>;
}

function ErrorText({ children }: { children: ReactNode }) {
  return <p className="px-5 pt-3 text-sm text-red-600 dark:text-red-400">{children}</p>;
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
  const [tab, setTab] = useState<Tab>("members");
  const [submitting, setSubmitting] = useState(false);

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
            </button>
          ))}
        </nav>
        <div className="hidden flex-col gap-1 border-t border-zinc-200 p-3 md:flex dark:border-zinc-800">
          <Link href="/" className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-100">
            <Icon>
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6m4-3h6v6m-11 5L21 3" />
            </Icon>
            View site
          </Link>
          <button type="button" onClick={handleSignOut} className="flex items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-100">
            <Icon>
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9" />
            </Icon>
            Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-5 py-8 md:px-10">
        <div className="mx-auto flex max-w-4xl flex-col gap-6">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight">{current.label}</h1>
              <p className="mt-1 text-sm text-zinc-500">{current.description}</p>
            </div>
            {tab === "contact" && <WebhookSettings user={user} />}
          </header>
          {tab === "members" && (
            <MembersManager user={user} />
          )}
          {tab === "repositories" && (
            <RepositoriesManager user={user} />
          )}
          {tab === "tags" && <TagsManager user={user} />}
          {tab === "contact" && <ContactMessages user={user} />}
        </div>
      </main>
    </div>
  );
}

type ListManagerProps = {
  user: User;
  title: string;
  placeholder: string;
  emptyText: string;
  load: () => Promise<string[]>;
  parse: (input: string) => string | null;
  invalidText: string;
  format: (item: string) => string;
  avatarLogin: (item: string) => string;
  add: (idToken: string, item: string) => Promise<void>;
  remove: (idToken: string, item: string) => Promise<void>;
  renderActions?: (item: string) => ReactNode;
};

function ListManager({ user, title, placeholder, emptyText, load, parse, invalidText, format, avatarLogin, add, remove, renderActions }: ListManagerProps) {
  const [items, setItems] = useState<string[] | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    load().then(setItems, () => setError(`Could not load ${title.toLowerCase()}.`));
  }, [load, title]);

  async function mutate(change: () => Promise<void>) {
    setError(null);
    setBusy(true);
    try {
      await change();
      setItems(await load());
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const item = parse(input);
    if (!item) {
      setError(invalidText);
      return;
    }
    if (items?.some((existing) => existing.toLowerCase() === item.toLowerCase())) {
      setError(`${format(item)} is already added.`);
      return;
    }
    await mutate(async () => {
      await add(await user.getIdToken(), item);
      setInput("");
    });
  }

  return (
    <Card
      title={`All ${title.toLowerCase()}`}
      description={items ? `${items.length} total` : undefined}
      action={
        <form onSubmit={handleAdd} className="flex w-full gap-2 sm:w-auto">
          <input required placeholder={placeholder} value={input} onChange={(event) => setInput(event.target.value)} className={`${inputClass} min-w-0 flex-1 sm:w-56`} />
          <button type="submit" disabled={busy} className={primaryButtonClass}>
            Add
          </button>
        </form>
      }
    >
      {error && <ErrorText>{error}</ErrorText>}
      {items === null ? (
        !error && <EmptyRow>Loading…</EmptyRow>
      ) : items.length === 0 ? (
        <EmptyRow>{emptyText}</EmptyRow>
      ) : (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {items.map((item) => (
            <li key={item} className="px-5 py-3">
              <div className="flex items-center justify-between gap-4">
                <a href={`https://github.com/${item}`} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center gap-3 text-sm font-medium hover:underline">
                  <Image src={`https://avatars.githubusercontent.com/${avatarLogin(item)}?s=64`} alt="" width={32} height={32} className="size-8 shrink-0 rounded-full bg-zinc-100 dark:bg-zinc-800" />
                  <span className="min-w-0 break-words">{format(item)}</span>
                </a>
                <div className="flex shrink-0 items-center gap-1">
                  {renderActions?.(item)}
                  <button type="button" disabled={busy} onClick={() => mutate(async () => remove(await user.getIdToken(), item))} className={dangerLinkClass}>
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function MembersManager({ user }: { user: User }) {
  const [members, setMembers] = useState<MemberProfile[] | null>(null);
  const tags = useTags();
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listMembers().then(setMembers, () => setError("Could not load members."));
  }, []);

  async function mutate(change: () => Promise<void>) {
    setError(null);
    setBusy(true);
    try {
      await change();
      setMembers(await listMembers());
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function move(index: number, offset: -1 | 1) {
    if (!members) return;
    const next = [...members];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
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
    <Card
      title="All members"
      description={members ? `${members.length} total` : undefined}
      action={
        <form onSubmit={handleAdd} className="flex w-full flex-wrap gap-2 sm:w-auto">
          <input required aria-label="Full name" title="Full name" placeholder="Name" maxLength={MEMBER_NAME_MAX_LENGTH} value={name} onChange={(event) => setName(event.target.value)} className={`${inputClass} min-w-0 flex-1 sm:w-44`} />
          <input aria-label="Position" title="Position" placeholder="Position" maxLength={MEMBER_POSITION_MAX_LENGTH} value={position} onChange={(event) => setPosition(event.target.value)} className={`${inputClass} min-w-0 flex-1 sm:w-36`} />
          <button type="submit" disabled={busy} className={primaryButtonClass}>
            Add
          </button>
        </form>
      }
    >
      {error && <ErrorText>{error}</ErrorText>}
      {members === null ? (
        !error && <EmptyRow>Loading…</EmptyRow>
      ) : members.length === 0 ? (
        <EmptyRow>No members yet.</EmptyRow>
      ) : (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {members.map((member, index) => (
            <MemberRow key={`${member.id}:${member.name}:${member.position}:${member.linkedin}:${member.github}:${member.website}:${member.photoUrl}:${member.tagIds.join(",")}`} user={user} member={member} tags={tags} busy={busy} onRemove={() => mutate(async () => removeMember(await user.getIdToken(), member.id))} onMoveUp={index > 0 ? () => move(index, -1) : undefined} onMoveDown={index < members.length - 1 ? () => move(index, 1) : undefined} />
          ))}
        </ul>
      )}
    </Card>
  );
}

function MemberRow({ user, member, tags, busy, onRemove, onMoveUp, onMoveDown }: { user: User; member: MemberProfile; tags: Tag[]; busy: boolean; onRemove: () => void; onMoveUp?: () => void; onMoveDown?: () => void }) {
  const initial: MemberDetails = { name: member.name, position: member.position, linkedin: member.linkedin, github: member.github, website: member.website };
  const [details, setDetails] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [photoUrl, setPhotoUrl] = useState(member.photoUrl);
  const [tagIds, setTagIds] = useState(member.tagIds);
  const [editLink, setEditLink] = useState<{ url: string; expiresAt: string; copied: boolean } | null>(null);
  const [linkBusy, setLinkBusy] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const avatarUrl = memberPhotoUrl({ photoUrl, github: saved.github });
  const dirty = (Object.keys(details) as (keyof MemberDetails)[]).some((key) => details[key] !== saved[key]);
  
  function change(key: keyof MemberDetails, value: string) {
    setDetails((current) => ({ ...current, [key]: value }));
    setStatus("idle");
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
    setStatus("saving");
    try {
      const result = await updateMember(await user.getIdToken(), member.id, next);
      setDetails(result);
      setSaved(result);
      setStatus("saved");
    } catch {
      setStatus("idle");
      setError("Could not save. Try again.");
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

  return (
    <li className="px-5 py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          {avatarUrl ? (
            <Image src={avatarUrl} alt="" width={40} height={40} className="size-10 shrink-0 rounded-full bg-zinc-100 object-cover dark:bg-zinc-800" />
          ) : (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-sm font-medium text-zinc-500 dark:bg-zinc-800">{saved.name.slice(0, 1).toUpperCase()}</span>
          )}
          <div className="min-w-0">
            <p className="text-sm font-medium break-words">{saved.name || "Unnamed member"}</p>
            {saved.position && <p className="text-xs break-words text-zinc-500">{saved.position}</p>}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button type="button" aria-label={`Move ${saved.name || "member"} up`} title="Move up" disabled={busy || !onMoveUp} onClick={onMoveUp} className={iconButtonClass}>
            <Icon>
              <path d="m18 15-6-6-6 6" />
            </Icon>
          </button>
          <button type="button" aria-label={`Move ${saved.name || "member"} down`} title="Move down" disabled={busy || !onMoveDown} onClick={onMoveDown} className={iconButtonClass}>
            <Icon>
              <path d="m6 9 6 6 6-6" />
            </Icon>
          </button>
          <button type="button" disabled={linkBusy} onClick={handleEditLink} title="Create a 7-day link the member can use to edit their own profile" className="rounded-md px-2 py-1 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-zinc-800">
            {linkBusy ? "Creating…" : "Edit link"}
          </button>
          <TagPicker
            tags={tags}
            selected={tagIds}
            title={`Tags for ${saved.name || "member"}`}
            onSave={async (next) => {
              await setMemberTags(await user.getIdToken(), member.id, next);
              setTagIds(next);
            }}
          />
          <input ref={photoInput} type="file" accept="image/*" className="hidden" onChange={(event) => handlePhoto(event.target.files?.[0])} />
          <button type="button" disabled={uploading} onClick={() => photoInput.current?.click()} className="rounded-md px-2 py-1 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-zinc-800">
            {uploading ? "Uploading…" : photoUrl ? "Change photo" : "Upload photo"}
          </button>
          <button type="button" disabled={busy} onClick={onRemove} className={dangerLinkClass}>
            Remove
          </button>
        </div>
      </div>
      {editLink && (
        <div className="mt-3 flex flex-col gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 p-3 sm:ml-13 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            {editLink.copied ? "Link copied. " : "Copy this link and send it to the member. "}It expires on {new Date(editLink.expiresAt).toLocaleString()}. Creating a new link cancels this one.
          </p>
          <input readOnly value={editLink.url} onFocus={(event) => event.target.select()} aria-label="Edit link" className={`${inputClass} font-mono text-xs`} />
        </div>
      )}
      <form onSubmit={handleSave} className="mt-3 grid gap-2 pl-13 sm:grid-cols-2">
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
          <input placeholder="LinkedIn username" value={details.linkedin} onChange={(event) => change("linkedin", event.target.value)} className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500">
          GitHub username
          <input placeholder="GitHub username" value={details.github} onChange={(event) => change("github", event.target.value)} className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-500 sm:col-span-2">
          Website
          <input inputMode="url" autoComplete="url" placeholder="Website" value={details.website} maxLength={MEMBER_WEBSITE_MAX_LENGTH} onChange={(event) => change("website", event.target.value)} className={inputClass} />
        </label>
        <div className="flex items-center justify-end gap-3 sm:col-span-2">
          {error && <p className="mr-auto text-sm text-red-600 dark:text-red-400">{error}</p>}
          <button type="submit" disabled={!dirty || status === "saving"} className={secondaryButtonClass}>
            {status === "saving" ? "Saving…" : status === "saved" && !dirty ? "Saved" : "Save"}
          </button>
        </div>
      </form>
    </li>
  );
}

function useTags(): Tag[] {
  const [tags, setTags] = useState<Tag[]>([]);
  useEffect(() => {
    listTags().then(setTags, () => setTags([]));
  }, []);
  return tags;
}

function TagPicker({ tags, selected, title, onSave }: { tags: Tag[]; selected: string[]; title: string; onSave: (tagIds: string[]) => Promise<void> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<string[]>(selected);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const count = resolveTagNames(selected, tags).length;

  function open() {
    setDraft(selected);
    setError(null);
    dialog.current?.showModal();
  }

  function close() {
    dialog.current?.close();
  }

  function toggle(id: string) {
    setDraft((current) => (current.includes(id) ? current.filter((tagId) => tagId !== id) : [...current, id]));
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await onSave(tags.filter((tag) => draft.includes(tag.id)).map((tag) => tag.id));
      close();
    } catch {
      setError("Could not save the tags. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" onClick={open} className="rounded-md px-2 py-1 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800">
        Tags{count > 0 ? ` (${count})` : ""}
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-zinc-200 bg-white p-0 text-zinc-900 shadow-xl backdrop:bg-zinc-950/50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4 p-6">
          <h2 className="text-lg font-semibold break-words">{title}</h2>
          {tags.length === 0 ? (
            <p className="text-sm text-zinc-500">No tags yet. Create them in the Tags tab.</p>
          ) : (
            <ul className="-mx-2 flex max-h-72 flex-col overflow-y-auto">
              {tags.map((tag) => (
                <li key={tag.id}>
                  <label className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                    <input type="checkbox" checked={draft.includes(tag.id)} onChange={() => toggle(tag.id)} className="size-4 accent-zinc-900 dark:accent-zinc-100" />
                    <span className="break-words">{tag.name}</span>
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
            <button type="submit" disabled={busy || tags.length === 0} className={primaryButtonClass}>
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
  const [repositoryTagIds, setRepositoryTagIds] = useState<Record<string, string[]>>({});

  const loadRepositories = useCallback(async () => {
    const repositories = await listRepositoryProfiles();
    setRepositoryTagIds(Object.fromEntries(repositories.map((repository) => [repository.fullName.toLowerCase(), repository.tagIds])));
    return repositories.map((repository) => repository.fullName);
  }, []);

  return (
    <ListManager
      user={user}
      title="Repositories"
      placeholder="owner/repository"
      emptyText="No repositories yet."
      load={loadRepositories}
      parse={parseRepository}
      invalidText="Enter a repository like BosEriko/life."
      format={formatRepository}
      avatarLogin={repositoryAvatarLogin}
      add={addRepository}
      remove={removeRepository}
      renderActions={(fullName) => (
        <TagPicker
          tags={tags}
          selected={repositoryTagIds[fullName.toLowerCase()] ?? []}
          title={`Tags for ${fullName}`}
          onSave={async (next) => {
            await setRepositoryTags(await user.getIdToken(), fullName, next);
            setRepositoryTagIds((current) => ({ ...current, [fullName.toLowerCase()]: next }));
          }}
        />
      )}
    />
  );
}

function TagsManager({ user }: { user: User }) {
  const [tags, setTags] = useState<Tag[] | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listTags().then(setTags, () => setError("Could not load tags."));
  }, []);

  async function mutate(change: () => Promise<void>) {
    setError(null);
    setBusy(true);
    try {
      await change();
      setTags(await listTags());
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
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

  async function handleRemove(tag: Tag) {
    if (!window.confirm(`Delete "${tag.name}"? It will be removed from every member and repository.`)) return;
    await mutate(async () => removeTag(await user.getIdToken(), tag.id));
  }

  return (
    <Card
      title="All tags"
      description={tags ? `${tags.length} total` : undefined}
      action={
        <form onSubmit={handleAdd} className="flex w-full gap-2 sm:w-auto">
          <input required aria-label="Tag name" placeholder="Tag name" maxLength={TAG_NAME_MAX_LENGTH} value={name} onChange={(event) => setName(event.target.value)} className={`${inputClass} min-w-0 flex-1 sm:w-56`} />
          <button type="submit" disabled={busy} className={primaryButtonClass}>
            Add
          </button>
        </form>
      }
    >
      {error && <ErrorText>{error}</ErrorText>}
      {tags === null ? (
        !error && <EmptyRow>Loading…</EmptyRow>
      ) : tags.length === 0 ? (
        <EmptyRow>No tags yet.</EmptyRow>
      ) : (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {tags.map((tag) => (
            <li key={tag.id} className="flex items-center justify-between gap-4 px-5 py-3">
              <span className="min-w-0 text-sm font-medium break-words">{tag.name}</span>
              <button type="button" disabled={busy || tag.locked} title={tag.locked ? "Built-in tags can't be deleted" : undefined} onClick={() => handleRemove(tag)} className={`${dangerLinkClass} disabled:cursor-not-allowed disabled:text-zinc-400 disabled:hover:bg-transparent dark:disabled:text-zinc-600`}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

const DISCORD_STATUS: Record<string, { label: string; tone: "neutral" | "success" | "warning" | "danger" }> = {
  sent: { label: "Sent to Discord", tone: "success" },
  failed: { label: "Discord failed", tone: "danger" },
  skipped: { label: "Not sent to Discord", tone: "neutral" },
  pending: { label: "Sending to Discord", tone: "warning" },
};

function ContactMessages({ user }: { user: User }) {
  const [messages, setMessages] = useState<ContactMessage[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    user
      .getIdToken()
      .then(listContactMessages)
      .then(setMessages, () => setError("Could not load messages."));
  }, [user]);

  async function handleDelete(id: string) {
    setError(null);
    setBusy(true);
    try {
      await deleteContactMessage(await user.getIdToken(), id);
      setMessages((current) => current?.filter((message) => message.id !== id) ?? null);
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title="Messages" description={messages ? `${messages.length} total` : undefined}>
      {error && <ErrorText>{error}</ErrorText>}
      {messages === null ? (
        !error && <EmptyRow>Loading…</EmptyRow>
      ) : messages.length === 0 ? (
        <EmptyRow>No messages yet.</EmptyRow>
      ) : (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {messages.map((message) => {
            const status = DISCORD_STATUS[message.discord];
            return (
              <li key={message.id} className="flex flex-col gap-2 px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <p className="min-w-0 break-words text-sm">
                    <span className="font-semibold">{message.name}</span>{" "}
                    <a href={`mailto:${message.email}`} className="text-zinc-500 hover:underline">
                      {message.email}
                    </a>
                  </p>
                  <time className="text-xs text-zinc-500" dateTime={message.createdAt ?? undefined}>
                    {message.createdAt ? new Date(message.createdAt).toLocaleString() : ""}
                  </time>
                </div>
                <p className="whitespace-pre-wrap break-words text-sm text-zinc-700 dark:text-zinc-300">{message.message}</p>
                <div className="flex items-center justify-between gap-4">
                  {status ? <Badge tone={status.tone}>{status.label}</Badge> : <span />}
                  <button type="button" disabled={busy} onClick={() => handleDelete(message.id)} className={dangerLinkClass}>
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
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
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-zinc-200 bg-white p-0 text-zinc-900 shadow-xl backdrop:bg-zinc-950/50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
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
              <button type="button" disabled={busy} onClick={() => save(null)} className={dangerLinkClass}>
                Remove webhook
              </button>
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

function formatRepository(fullName: string): string {
  return fullName;
}

function repositoryAvatarLogin(fullName: string): string {
  return fullName.split("/")[0];
}
