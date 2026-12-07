"use server";

import { FieldValue } from "firebase-admin/firestore";
import { updateTag } from "next/cache";
import { getAdminDb } from "@/lib/firebase-admin";
import { resolveMemberInvite } from "@/lib/member-invites";
import { existingTagIds, storeMemberPhoto } from "@/lib/member-server";
import { MEMBERS_TAG, normalizeGithubLogin, normalizeLinkedinUsername, normalizeMemberDetails, normalizeMemberName, normalizeMemberPosition, normalizeWebsite, type MemberDetails } from "@/lib/members";
import { normalizeTagName, readTagIds, type Tag } from "@/lib/tags";

export type EditableMember = Omit<MemberDetails, "position"> & { tagIds: string[]; hidden: boolean };

export type MemberEditProfile = EditableMember & { position: string; photoUrl: string };

export type MemberEditLoad = { status: "ready"; member: MemberEditProfile; tags: Tag[] } | { status: "expired" };

export type MemberEditSave = { status: "saved"; member: MemberEditProfile } | { status: "expired" } | { status: "invalid" };

export type MemberEditPhoto = { status: "saved"; photoUrl: string } | { status: "expired" } | { status: "invalid" };

async function readProfile(memberId: string): Promise<MemberEditProfile> {
  const member = await getAdminDb().doc(`members/${memberId}`).get();
  return {
    name: normalizeMemberName(member.get("name")) ?? "",
    position: normalizeMemberPosition(member.get("position")) ?? "",
    linkedin: normalizeLinkedinUsername(member.get("linkedin") ?? "") ?? "",
    github: normalizeGithubLogin(member.get("github") ?? member.get("login") ?? "") ?? "",
    website: normalizeWebsite(member.get("website") ?? "") ?? "",
    photoUrl: typeof member.get("photoUrl") === "string" ? member.get("photoUrl") : "",
    tagIds: readTagIds(member.get("tagIds")),
    hidden: member.get("hidden") === true,
  };
}

export async function loadMemberEdit(token: string): Promise<MemberEditLoad> {
  const memberId = await resolveMemberInvite(token);
  if (!memberId) return { status: "expired" };
  const [member, tagSnapshot] = await Promise.all([readProfile(memberId), getAdminDb().collection("tags").orderBy("createdAt").get()]);
  const tags = tagSnapshot.docs.map((tag) => ({ id: tag.id, name: normalizeTagName(tag.get("name")) ?? "", locked: tag.get("locked") === true })).filter((tag) => tag.name);
  return { status: "ready", member, tags };
}

export async function saveMemberEdit(token: string, input: EditableMember): Promise<MemberEditSave> {
  const memberId = await resolveMemberInvite(token);
  if (!memberId) return { status: "expired" };
  const current = await readProfile(memberId);
  const details = normalizeMemberDetails({ name: input?.name, position: current.position, linkedin: input?.linkedin, github: input?.github, website: input?.website });
  const tagIds = await existingTagIds(input?.tagIds).catch(() => null);
  if (!details || !tagIds || typeof input?.hidden !== "boolean") return { status: "invalid" };
  await getAdminDb().doc(`members/${memberId}`).update({ name: details.name, linkedin: details.linkedin, github: details.github, website: details.website, tagIds, hidden: input.hidden, login: FieldValue.delete() });
  updateTag(MEMBERS_TAG);
  return { status: "saved", member: await readProfile(memberId) };
}

export async function uploadMemberEditPhoto(token: string, formData: FormData): Promise<MemberEditPhoto> {
  const memberId = await resolveMemberInvite(token);
  if (!memberId) return { status: "expired" };
  try {
    const photoUrl = await storeMemberPhoto(memberId, formData.get("photo"));
    updateTag(MEMBERS_TAG);
    return { status: "saved", photoUrl };
  } catch {
    return { status: "invalid" };
  }
}
