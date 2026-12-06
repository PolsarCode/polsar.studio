import { cacheLife, cacheTag } from "next/cache";
import { listTags, TAGS_TAG, type Tag } from "@/lib/tags";

export async function getCachedTags(): Promise<Tag[]> {
  "use cache";
  cacheTag(TAGS_TAG);
  try {
    const result = await listTags();
    cacheLife("hours");
    return result;
  } catch {
    cacheLife("minutes");
    return [];
  }
}
