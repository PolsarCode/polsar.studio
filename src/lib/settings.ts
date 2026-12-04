import { getAdminDb } from "@/lib/firebase-admin";

const discordSettings = () => getAdminDb().doc("settings/discord");

export async function getDiscordWebhookUrl(): Promise<string | null> {
  const snapshot = await discordSettings().get();
  const url = snapshot.get("webhookUrl");
  return typeof url === "string" && url ? url : null;
}

export async function setDiscordWebhookUrl(url: string | null): Promise<void> {
  await discordSettings().set({ webhookUrl: url, updatedAt: new Date() }, { merge: true });
}
