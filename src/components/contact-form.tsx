"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { submitContact, type ContactState } from "@/app/(site)/contact/actions";
import { Turnstile, turnstileSiteKey } from "@/components/turnstile";

const inputClass = "w-full rounded-2xl border-[1.5px] border-line bg-background px-4 py-3 text-[0.9375rem] outline-none transition placeholder:text-muted/70 hover:border-muted focus:border-foreground focus:ring-4 focus:ring-grape/60";
const labelClass = "flex flex-col gap-2 text-sm font-semibold";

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
    return (
      <div className="flex flex-col items-center gap-4 py-10 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-mint text-[#2e2925]">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-7">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <h2 className="text-3xl">Message sent</h2>
        <p className="max-w-sm text-muted">Thanks for reaching out. We read every message and will get back to you by email.</p>
      </div>
    );
  }

  const checking = Boolean(turnstileSiteKey) && !token;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit} onFocus={() => setStartedAt((current) => current ?? Date.now())} className="relative flex w-full flex-col gap-5 text-left">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={labelClass}>
          Name
          <input name="name" required maxLength={100} autoComplete="name" placeholder="Jane Doe" className={inputClass} />
        </label>
        <label className={labelClass}>
          Email
          <input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="jane@company.com" className={inputClass} />
        </label>
      </div>
      <label className={labelClass}>
        Message
        <textarea name="message" required maxLength={5000} rows={7} placeholder="Tell us about your project, your timeline, and what success looks like." className={`${inputClass} resize-y`} />
      </label>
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
      {turnstileError && <p className="rounded-2xl bg-coral px-4 py-3 text-sm text-[#5b1d10]">We couldn’t check that you’re human. Reload the page and try again.</p>}
      {state.status === "error" && <p className="rounded-2xl bg-coral px-4 py-3 text-sm text-[#5b1d10]">{state.message}</p>}
      <button type="submit" disabled={pending || checking} className="button self-start">
        {pending ? "Sending…" : checking ? "Checking…" : "Send message"}
      </button>
    </form>
  );
}
