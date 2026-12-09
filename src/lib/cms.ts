import "server-only";
import { cache } from "react";
import { draftMode } from "next/headers";
import { unstable_cache } from "next/cache";
import { get, list, put } from "@vercel/blob";
import { withSeed, type SiteContent } from "@/content/site-content";

/**
 * Content lives in a private Vercel Blob store as JSON:
 *   cms/draft.json      what editors are working on
 *   cms/published.json  what the public site shows
 *   cms/history/*.json  every published version (for restore)
 *   cms/users.json      editor accounts
 * Uploaded files live under uploads/ and are served by /files/[...path].
 * shortcut: whole-document JSON writes, last save wins; move to Postgres with the school management system.
 */

export const storageConfigured = () =>
  Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

export async function readJson<T>(name: string): Promise<T | null> {
  if (!storageConfigured()) return null;
  const result = await get(`cms/${name}.json`, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) return null;
  return JSON.parse(await new Response(result.stream).text()) as T;
}

export async function writeJson(name: string, data: unknown): Promise<void> {
  if (!storageConfigured()) {
    throw new Error("Storage is not configured (connect a Vercel Blob store to the project).");
  }
  await put(`cms/${name}.json`, JSON.stringify(data), {
    access: "private",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
  });
}

export async function listHistory(): Promise<{ pathname: string; uploadedAt: Date }[]> {
  if (!storageConfigured()) return [];
  const { blobs } = await list({ prefix: "cms/history/", limit: 50 });
  return blobs.sort((a, b) => +b.uploadedAt - +a.uploadedAt);
}

/** Uploads are stored flat as uploads/<name>: one plain filename, no slashes or "..". */
export const isUploadName = (name: string) =>
  /^[a-z0-9][a-z0-9._-]*$/i.test(name) && !name.includes("..");

export const CONTENT_TAG = "content";

const readPublished = unstable_cache(() => readJson<SiteContent>("published"), ["cms-published"], {
  tags: [CONTENT_TAG],
});

async function isPreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false; // outside a request (build-time static params)
  }
}

/** The content the current request should see: the draft in preview mode, otherwise the published copy. */
export const getContent = cache(async (): Promise<SiteContent> => {
  if (await isPreview()) {
    return withSeed((await readJson("draft")) ?? (await readJson("published")));
  }
  return withSeed(await readPublished());
});

/** The editors' working copy. */
export async function getDraft(): Promise<SiteContent> {
  return withSeed((await readJson("draft")) ?? (await readJson("published")));
}
