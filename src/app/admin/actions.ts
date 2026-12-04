"use server";

import { FieldValue } from "firebase-admin/firestore";
import { updateTag } from "next/cache";
import { isHeadAdmin } from "@/lib/admin";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
import { isValidGithubLogin, MEMBERS_TAG } from "@/lib/members";

async function assertHeadAdmin(idToken: string): Promise<void> {
  const decoded = await getAdminAuth().verifyIdToken(idToken).catch(() => null);
  if (!decoded || !isHeadAdmin(decoded.email, process.env.HEAD_ADMIN)) throw new Error("Forbidden");
}

export async function addMember(idToken: string, login: string): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!isValidGithubLogin(login)) throw new Error("Invalid GitHub username");
  await getAdminDb().doc(`members/${login.toLowerCase()}`).create({ login, createdAt: FieldValue.serverTimestamp() });
  updateTag(MEMBERS_TAG);
}

export async function removeMember(idToken: string, login: string): Promise<void> {
  await assertHeadAdmin(idToken);
  if (!isValidGithubLogin(login)) throw new Error("Invalid GitHub username");
  await getAdminDb().doc(`members/${login.toLowerCase()}`).delete();
  updateTag(MEMBERS_TAG);
}
