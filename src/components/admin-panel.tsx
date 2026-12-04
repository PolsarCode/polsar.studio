"use client";

import { useEffect, useState, type FormEvent } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import { isHeadAdmin } from "@/lib/admin";
import { addMember, isValidGithubLogin, listMemberLogins, removeMember } from "@/lib/members";
import { refreshMembers } from "@/app/admin/actions";

const inputClass = "rounded-lg border border-zinc-300 bg-transparent px-4 py-2 text-sm outline-none focus:border-zinc-500 dark:border-zinc-700";
const buttonClass = "rounded-full border border-zinc-300 px-5 py-2 text-sm font-medium transition-colors hover:border-zinc-500 dark:border-zinc-700 dark:hover:border-zinc-500";

export function AdminPanel({ headAdmin }: { headAdmin: string | undefined }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(
    () =>
      onAuthStateChanged(getFirebaseAuth(), (nextUser) => {
        setUser(nextUser);
        setLoading(false);
      }),
    [],
  );

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
      setPassword("");
    } catch {
      setError("Invalid email or password.");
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
          <input type="email" autoComplete="email" required placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} className={inputClass} />
          <input type="password" autoComplete="current-password" required placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} className={inputClass} />
          <button type="submit" disabled={submitting} className={`${buttonClass} disabled:opacity-50`}>
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </main>
    );
  }

  if (!isHeadAdmin(user.email, headAdmin)) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Not authorized</h1>
        <p className="text-zinc-500">{user.email} does not have admin access.</p>
        <button type="button" onClick={handleSignOut} className={buttonClass}>
          Sign out
        </button>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-8 text-center">
      <div className="flex flex-col items-center gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Admin</h1>
        <p className="text-zinc-500">Signed in as {user.email}</p>
      </div>
      <MembersManager user={user} />
      <button type="button" onClick={handleSignOut} className={buttonClass}>
        Sign out
      </button>
    </main>
  );
}

function MembersManager({ user }: { user: User }) {
  const [logins, setLogins] = useState<string[] | null>(null);
  const [newLogin, setNewLogin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listMemberLogins().then(setLogins, () => setError("Could not load members."));
  }, []);

  async function mutate(change: () => Promise<void>) {
    setError(null);
    setBusy(true);
    try {
      await change();
      setLogins(await listMemberLogins());
      await refreshMembers(await user.getIdToken());
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const login = newLogin.trim().replace(/^@/, "");
    if (!isValidGithubLogin(login)) {
      setError("Enter a valid GitHub username.");
      return;
    }
    if (logins?.some((existing) => existing.toLowerCase() === login.toLowerCase())) {
      setError(`@${login} is already a member.`);
      return;
    }
    await mutate(async () => {
      await addMember(login);
      setNewLogin("");
    });
  }

  return (
    <section className="flex w-full max-w-sm flex-col gap-4 text-left">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-zinc-500">Members</h2>
      <form onSubmit={handleAdd} className="flex gap-2">
        <input required placeholder="GitHub username" value={newLogin} onChange={(event) => setNewLogin(event.target.value)} className={`${inputClass} min-w-0 flex-1`} />
        <button type="submit" disabled={busy} className={`${buttonClass} disabled:opacity-50`}>
          Add
        </button>
      </form>
      {error && <p className="text-sm text-red-500">{error}</p>}
      {logins === null ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : logins.length === 0 ? (
        <p className="text-sm text-zinc-500">No members yet.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-zinc-200 rounded-2xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {logins.map((login) => (
            <li key={login} className="flex items-center justify-between gap-4 px-4 py-3">
              <a href={`https://github.com/${login}`} target="_blank" rel="noopener noreferrer" className="min-w-0 break-words text-sm font-medium hover:underline">
                @{login}
              </a>
              <button type="button" disabled={busy} onClick={() => mutate(() => removeMember(login))} className="text-sm text-red-500 hover:underline disabled:opacity-50">
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
