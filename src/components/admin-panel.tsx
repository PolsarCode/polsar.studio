"use client";

import { useEffect, useState, type FormEvent } from "react";
import { onAuthStateChanged, signInWithCustomToken, signOut, type User } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import { isValidGithubLogin, listMemberLogins } from "@/lib/members";
import { listRepositories, parseRepository } from "@/lib/repositories";
import { addMember, addRepository, removeMember, removeRepository, signInHeadAdmin, verifyHeadAdmin } from "@/app/admin/actions";

const inputClass = "rounded-lg border border-zinc-300 bg-transparent px-4 py-2 text-sm outline-none focus:border-zinc-500 dark:border-zinc-700";
const buttonClass = "rounded-full border border-zinc-300 px-5 py-2 text-sm font-medium transition-colors hover:border-zinc-500 dark:border-zinc-700 dark:hover:border-zinc-500";

type Tab = "members" | "repositories";

const TABS: { id: Tab; label: string }[] = [
  { id: "members", label: "Members" },
  { id: "repositories", label: "Repositories" },
];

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
    return <main className="flex flex-1 items-center justify-center p-8 text-zinc-500">Loading…</main>;
  }

  if (!user) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Admin</h1>
        <form onSubmit={handleSignIn} className="flex w-full max-w-xs flex-col gap-3">
          <input type="password" autoComplete="current-password" required placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} className={inputClass} />
          <button type="submit" disabled={submitting} className={`${buttonClass} disabled:opacity-50`}>
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Not authorized</h1>
        <p className="text-zinc-500">This account does not have admin access.</p>
        <button type="button" onClick={handleSignOut} className={buttonClass}>
          Sign out
        </button>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-8 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Admin</h1>
      <div role="tablist" className="flex gap-1 rounded-full border border-zinc-200 p-1 dark:border-zinc-800">
        {TABS.map(({ id, label }) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${tab === id ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"}`}>
            {label}
          </button>
        ))}
      </div>
      {tab === "members" ? (
        <ListManager key="members" user={user} title="Members" placeholder="GitHub username" emptyText="No members yet." load={listMemberLogins} parse={parseMember} invalidText="Enter a valid GitHub username." format={formatMember} add={addMember} remove={removeMember} />
      ) : (
        <ListManager key="repositories" user={user} title="Repositories" placeholder="owner/repository" emptyText="No repositories yet." load={listRepositories} parse={parseRepository} invalidText="Enter a repository like BosEriko/life." format={formatRepository} add={addRepository} remove={removeRepository} />
      )}
      <button type="button" onClick={handleSignOut} className={buttonClass}>
        Sign out
      </button>
    </main>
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
  add: (idToken: string, item: string) => Promise<void>;
  remove: (idToken: string, item: string) => Promise<void>;
};

function ListManager({ user, title, placeholder, emptyText, load, parse, invalidText, format, add, remove }: ListManagerProps) {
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
    <section className="flex w-full max-w-sm flex-col gap-4 text-left">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-zinc-500">{title}</h2>
      <form onSubmit={handleAdd} className="flex gap-2">
        <input required placeholder={placeholder} value={input} onChange={(event) => setInput(event.target.value)} className={`${inputClass} min-w-0 flex-1`} />
        <button type="submit" disabled={busy} className={`${buttonClass} disabled:opacity-50`}>
          Add
        </button>
      </form>
      {error && <p className="text-sm text-red-500">{error}</p>}
      {items === null ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-zinc-500">{emptyText}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-zinc-200 rounded-2xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {items.map((item) => (
            <li key={item} className="flex items-center justify-between gap-4 px-4 py-3">
              <a href={`https://github.com/${item}`} target="_blank" rel="noopener noreferrer" className="min-w-0 break-words text-sm font-medium hover:underline">
                {format(item)}
              </a>
              <button type="button" disabled={busy} onClick={() => mutate(async () => remove(await user.getIdToken(), item))} className="text-sm text-red-500 hover:underline disabled:opacity-50">
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function parseMember(input: string): string | null {
  const login = input.trim().replace(/^@/, "");
  return isValidGithubLogin(login) ? login : null;
}

function formatMember(login: string): string {
  return `@${login}`;
}

function formatRepository(fullName: string): string {
  return fullName;
}
