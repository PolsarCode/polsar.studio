"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { loadMemberEdit, saveMemberEdit, uploadMemberEditPhoto, type EditableMember, type MemberEditProfile } from "@/app/(site)/member-edit/actions";
import { MEMBER_NAME_MAX_LENGTH, MEMBER_WEBSITE_MAX_LENGTH, memberPhotoUrl, normalizeMemberDetails } from "@/lib/member-details";
import { shrinkPhoto } from "@/lib/shrink-photo";
import type { Tag } from "@/lib/tags";

const inputClass = "w-full rounded-2xl border-[1.5px] border-line bg-background px-4 py-3 text-[0.9375rem] outline-none transition placeholder:text-muted/70 hover:border-muted focus:border-foreground focus:ring-4 focus:ring-grape/60";
const labelClass = "flex flex-col gap-2 text-sm font-semibold";

type View = { status: "loading" } | { status: "expired" } | { status: "ready"; token: string; member: MemberEditProfile; tags: Tag[] };

export function MemberEditModal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<View>({ status: "loading" });

  useEffect(() => {
    const edit = new URLSearchParams(window.location.search).get("edit");
    if (!edit) return;
    dialog.current?.showModal();
    loadMemberEdit(edit).then(
      (result) => setView(result.status === "ready" ? { ...result, token: edit } : result),
      () => setView({ status: "expired" }),
    );
  }, []);

  function handleClose() {
    const url = new URL(window.location.href);
    url.searchParams.delete("edit");
    window.history.replaceState(null, "", url);
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Edit your profile"
      onClose={handleClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl flex-col overflow-hidden rounded-[2rem] border border-line bg-surface p-0 text-foreground shadow-xl backdrop:bg-black/50 open:flex ${view.status === "ready" ? "h-[min(46rem,calc(100dvh-2rem))]" : ""}`}
    >
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-6 pt-6 pb-5 sm:px-8 sm:pt-8">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-widest text-muted uppercase">Your profile</p>
          <h2 className="mt-1 font-display text-3xl break-words">{view.status === "expired" ? "Link expired" : view.status === "ready" ? view.member.name || "Edit your profile" : "Loading…"}</h2>
        </div>
        <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-background hover:text-foreground">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="size-4">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      {view.status === "expired" && <p className="px-6 py-6 text-muted sm:px-8">This link has expired or is no longer valid. Ask for a new one to edit your profile.</p>}
      {view.status === "ready" && <MemberEditForm token={view.token} member={view.member} tags={view.tags} onExpired={() => setView({ status: "expired" })} />}
    </dialog>
  );
}

function MemberEditForm({ token, member, tags, onExpired }: { token: string; member: MemberEditProfile; tags: Tag[]; onExpired: () => void }) {
  const [details, setDetails] = useState<EditableMember>({ name: member.name, linkedin: member.linkedin, github: member.github, website: member.website, tagIds: member.tagIds, hidden: member.hidden });
  const [photoUrl, setPhotoUrl] = useState(member.photoUrl);
  const [tagQuery, setTagQuery] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const avatarUrl = memberPhotoUrl({ photoUrl, github: details.github.trim().replace(/^@/, "") });
  const visibleTags = tags.filter((tag) => tag.name.toLowerCase().includes(tagQuery.trim().toLowerCase()));

  function change<K extends keyof EditableMember>(key: K, value: EditableMember[K]) {
    setDetails((current) => ({ ...current, [key]: value }));
    setStatus("idle");
  }

  function toggleTag(id: string) {
    change("tagIds", details.tagIds.includes(id) ? details.tagIds.filter((tagId) => tagId !== id) : [...details.tagIds, id]);
  }

  async function handlePhoto(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const photo = await shrinkPhoto(file).catch(() => null);
      if (!photo) {
        setError("Could not read this photo. Try saving it as a JPG or PNG first.");
        return;
      }
      const formData = new FormData();
      formData.append("photo", photo, "photo.jpg");
      const result = await uploadMemberEditPhoto(token, formData);
      if (result.status === "expired") onExpired();
      else if (result.status === "invalid") setError("Could not upload the photo. Try again.");
      else setPhotoUrl(result.photoUrl);
    } catch {
      setError("Could not upload the photo. Try again.");
    } finally {
      setUploading(false);
      if (photoInput.current) photoInput.current.value = "";
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!normalizeMemberDetails({ ...details, position: "" })) {
      setError("Check your name, LinkedIn username, GitHub username and website.");
      return;
    }
    setError(null);
    setStatus("saving");
    try {
      const result = await saveMemberEdit(token, { ...details, tagIds: tags.filter((tag) => details.tagIds.includes(tag.id)).map((tag) => tag.id) });
      if (result.status === "expired") return onExpired();
      if (result.status === "invalid") {
        setStatus("idle");
        setError("Check your name, LinkedIn username, GitHub username and website.");
        return;
      }
      setDetails({ name: result.member.name, linkedin: result.member.linkedin, github: result.member.github, website: result.member.website, tagIds: result.member.tagIds, hidden: result.member.hidden });
      setStatus("saved");
    } catch {
      setStatus("idle");
      setError("Could not save. Try again.");
    }
  }

  return (
    <form onSubmit={handleSave} className="flex min-h-0 flex-1 flex-col">
      <div className="scroll-area flex min-h-0 flex-1 flex-col gap-5 px-6 py-6 sm:px-8">
        <div className="flex items-center gap-4">
          <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-line">
            {avatarUrl && <Image src={avatarUrl} alt="" fill sizes="5rem" className="object-cover" />}
          </div>
          <div className="flex flex-col gap-1">
            <input ref={photoInput} type="file" accept="image/*" className="hidden" onChange={(event) => handlePhoto(event.target.files?.[0])} />
            <button type="button" disabled={uploading} onClick={() => photoInput.current?.click()} className="button button-secondary button-small">
              {uploading ? "Uploading…" : photoUrl ? "Change photo" : "Upload photo"}
            </button>
            {member.position && <p className="text-sm text-muted">{member.position}</p>}
          </div>
        </div>
        <label className={labelClass}>
          Full name
          <input required placeholder="Name" maxLength={MEMBER_NAME_MAX_LENGTH} value={details.name} onChange={(event) => change("name", event.target.value)} className={inputClass} />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className={labelClass}>
            LinkedIn username
            <input placeholder="LinkedIn username" value={details.linkedin} onChange={(event) => change("linkedin", event.target.value)} className={inputClass} />
          </label>
          <label className={labelClass}>
            GitHub username
            <input placeholder="GitHub username" value={details.github} onChange={(event) => change("github", event.target.value)} className={inputClass} />
          </label>
        </div>
        <label className={labelClass}>
          Website
          <input inputMode="url" autoComplete="url" placeholder="Website" maxLength={MEMBER_WEBSITE_MAX_LENGTH} value={details.website} onChange={(event) => change("website", event.target.value)} className={inputClass} />
        </label>
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border-[1.5px] border-line px-4 py-3 has-focus-visible:ring-4 has-focus-visible:ring-grape/60">
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold">Show me on the website</span>
            <span className="text-sm text-muted">{details.hidden ? "Your profile is hidden from the team page and repository credits." : "Your profile appears on the team page and repository credits."}</span>
          </span>
          <input type="checkbox" role="switch" checked={!details.hidden} onChange={(event) => change("hidden", !event.target.checked)} className="sr-only" />
          <span aria-hidden="true" className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${details.hidden ? "bg-line" : "bg-foreground"}`}>
            <span className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-background shadow transition-transform ${details.hidden ? "" : "translate-x-5"}`} />
          </span>
        </label>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-semibold">
            Tags <span className="font-normal text-muted">({details.tagIds.length} selected)</span>
          </legend>
          <input type="search" aria-label="Search tags" placeholder="Search tags" value={tagQuery} onChange={(event) => setTagQuery(event.target.value)} className={inputClass} />
          <ul className="flex flex-wrap gap-2 py-1">
            {visibleTags.map((tag) => {
              const checked = details.tagIds.includes(tag.id);
              return (
                <li key={tag.id}>
                  <label className={`inline-flex min-h-8 cursor-pointer items-center rounded-full border px-3 py-1.5 text-sm leading-tight transition-colors has-focus-visible:ring-4 has-focus-visible:ring-grape/60 ${checked ? "border-foreground bg-foreground text-background" : "border-line text-muted hover:border-foreground hover:text-foreground"}`}>
                    <input type="checkbox" checked={checked} onChange={() => toggleTag(tag.id)} className="sr-only" />
                    {tag.name}
                  </label>
                </li>
              );
            })}
            {visibleTags.length === 0 && <li className="text-sm text-muted">No tags match.</li>}
          </ul>
        </fieldset>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-line px-6 py-4 sm:px-8">
        {error && <p role="alert" className="mr-auto text-sm font-medium text-red-600 dark:text-red-400">{error}</p>}
        {!error && status === "saved" && <p role="status" className="mr-auto text-sm text-muted">Saved. Your profile is updated.</p>}
        <button type="submit" disabled={status === "saving" || uploading} className="button">
          {status === "saving" ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}
