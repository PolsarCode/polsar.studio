"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { submitContact, type ContactState } from "@/app/(site)/contact/actions";
import { Turnstile, turnstileSiteKey } from "@/components/turnstile";

const inputClass = "rounded-lg border border-zinc-300 bg-transparent px-4 py-2 text-sm outline-none focus:border-zinc-500 dark:border-zinc-700";
const buttonClass = "rounded-full border border-zinc-300 px-5 py-2 text-sm font-medium transition-colors hover:border-zinc-500 disabled:opacity-50 dark:border-zinc-700 dark:hover:border-zinc-500";

const initialState: ContactState = { status: "idle" };

export function ContactForm() {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [widgetKey, setWidgetKey] = useState(0);
  const [turnstileError, setTurnstileError] = useState(false);
  const [state, formAction, pending] = useActionState(async (previous: ContactState, formData: FormData) => {
    const result = await submitContact(previous, formData);
    setToken(null);
    setWidgetKey((key) => key + 1);
    return result;
  }, initialState);

  if (state.status === "sent") {
    return <p className="text-zinc-500">Thanks! Your message has been sent.</p>;
  }

  const checking = Boolean(turnstileSiteKey) && !token;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit} onFocus={() => setStartedAt((current) => current ?? Date.now())} className="relative flex w-full max-w-md flex-col gap-3 text-left">
      <input name="name" required maxLength={100} autoComplete="name" placeholder="Name" className={inputClass} />
      <input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="Email" className={inputClass} />
      <textarea name="message" required maxLength={5000} rows={6} placeholder="Message" className={`${inputClass} resize-y`} />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <input type="hidden" name="startedAt" value={startedAt ?? ""} />
      <input type="hidden" name="turnstileToken" value={token ?? ""} />
      {turnstileSiteKey && (
        <Turnstile
          key={widgetKey}
          onToken={(nextToken) => {
            setToken(nextToken);
            if (nextToken) setTurnstileError(false);
          }}
          onError={() => setTurnstileError(true)}
        />
      )}
      <button type="submit" disabled={pending || checking} className={`${buttonClass} self-center`}>
        {pending ? "Sending…" : checking ? "Checking…" : "Send"}
      </button>
      {turnstileError && <p className="text-center text-sm text-red-500">We couldn’t check that you’re human. Reload the page and try again.</p>}
      {state.status === "error" && <p className="text-center text-sm text-red-500">{state.message}</p>}
    </form>
  );
}
