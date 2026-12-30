import "server-only";

import { createSupabasePublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import type {
  GalleryPhoto,
  GalleryPhotoWithUrl,
  GalleryVideo,
  GalleryVideoWithUrl,
} from "@/types/gallery";

export const SIGNED_URL_TTL_SECONDS = 60 * 60;
const URL_CACHE_REFRESH_BUFFER_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 500;
const SIGN_BATCH_SIZE = 100;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type GalleryBucket = "wedding-photos" | "wedding-videos";
type CachedSignedUrl = { signedUrl: string; expiresAt: number };

const globalForGalleryCache = globalThis as typeof globalThis & {
  __weddingSignedUrlCache?: Map<string, CachedSignedUrl>;
};

const signedUrlCache =
  globalForGalleryCache.__weddingSignedUrlCache ??
  new Map<string, CachedSignedUrl>();
globalForGalleryCache.__weddingSignedUrlCache = signedUrlCache;

function cacheKey(bucket: GalleryBucket, path: string) {
  return `${bucket}:${path}`;
}

function pruneCache(now: number) {
  for (const [key, entry] of signedUrlCache) {
    if (entry.expiresAt - URL_CACHE_REFRESH_BUFFER_MS <= now) {
      signedUrlCache.delete(key);
    }
  }
  while (signedUrlCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = signedUrlCache.keys().next().value;
    if (!oldestKey) break;
    signedUrlCache.delete(oldestKey);
  }
}

async function resolveSignedUrls(
  bucket: GalleryBucket,
  paths: string[],
  options?: { forceRefresh?: boolean },
): Promise<Map<string, CachedSignedUrl> | null> {
  const uniquePaths = Array.from(
    new Set(paths.map((path) => path.trim()).filter(Boolean)),
  );
  if (!uniquePaths.length) return new Map();

  const now = Date.now();
  pruneCache(now);

  const resolved = new Map<string, CachedSignedUrl>();
  const missingPaths: string[] = [];

  for (const path of uniquePaths) {
    const cached = !options?.forceRefresh
      ? signedUrlCache.get(cacheKey(bucket, path))
      : undefined;
    if (cached && cached.expiresAt - URL_CACHE_REFRESH_BUFFER_MS > now) {
      resolved.set(path, cached);
    } else {
      missingPaths.push(path);
    }
  }

  if (!missingPaths.length) return resolved;

  const supabase = createSupabasePublicClient();
  let hadBatchError = false;

  for (let offset = 0; offset < missingPaths.length; offset += SIGN_BATCH_SIZE) {
    const chunk = missingPaths.slice(offset, offset + SIGN_BATCH_SIZE);
    const issuedAt = Date.now();
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrls(chunk, SIGNED_URL_TTL_SECONDS);

    if (error) {
      console.error(`Could not create ${bucket} signed URLs:`, error.message);
      hadBatchError = true;
      continue;
    }

    const expiresAt = issuedAt + SIGNED_URL_TTL_SECONDS * 1000;
    for (const item of data ?? []) {
      if (item.path && item.signedUrl) {
        const entry: CachedSignedUrl = { signedUrl: item.signedUrl, expiresAt };
        signedUrlCache.set(cacheKey(bucket, item.path), entry);
        resolved.set(item.path, entry);
      } else if (item.error) {
        console.warn(`Could not sign ${bucket} object "${item.path}":`, item.error);
      }
    }
  }

  if (hadBatchError && resolved.size === 0) {
    return null;
  }

  return resolved;
}

export async function getPublishedPhotos(): Promise<{
  photos: GalleryPhotoWithUrl[];
  error: boolean;
}> {
  if (!isSupabaseConfigured()) return { photos: [], error: false };

  const { data, error } = await createSupabasePublicClient()
    .from("gallery_photos")
    .select(
      "id, image_url, storage_path, caption, display_order, is_published, created_at",
    )
    .eq("is_published", true)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(100)
    .overrideTypes<GalleryPhoto[], { merge: false }>();

  if (error) {
    console.error("Could not load wedding photographs:", error.message);
    return { photos: [], error: true };
  }

  const rows = data ?? [];
  const urls = await resolveSignedUrls(
    "wedding-photos",
    rows.map((photo) => photo.storage_path),
  );
  if (!urls) return { photos: [], error: true };

  const photos = rows.flatMap((photo) => {
    const entry = urls.get(photo.storage_path.trim());
    return entry
      ? [{ ...photo, preview_url: entry.signedUrl, expires_at: entry.expiresAt }]
      : [];
  });

  return { photos, error: photos.length !== rows.length };
}

export async function getPublishedPhotoById(
  id: string,
  storagePath: string,
): Promise<{ photo: GalleryPhotoWithUrl | null; error: boolean }> {
  if (!isSupabaseConfigured()) return { photo: null, error: false };

  const supabase = createSupabasePublicClient();
  const { data: matchingRecord, error } = await supabase
    .from("gallery_photos")
    .select(
      "id, image_url, storage_path, caption, display_order, is_published, created_at",
    )
    .eq("id", id)
    .eq("storage_path", storagePath)
    .eq("is_published", true)
    .maybeSingle()
    .overrideTypes<GalleryPhoto | null, { merge: false }>();

  if (error) {
    console.error("Could not load the requested wedding photograph:", error.message);
    return { photo: null, error: true };
  }
  let data = matchingRecord;
  if (!data) {
    const { data: pathRecord, error: pathError } = await supabase
      .from("gallery_photos")
      .select(
        "id, image_url, storage_path, caption, display_order, is_published, created_at",
      )
      .eq("storage_path", storagePath)
      .eq("is_published", true)
      .maybeSingle()
      .overrideTypes<GalleryPhoto | null, { merge: false }>();

    if (pathError) {
      console.error("Could not find the requested wedding photograph by path:", pathError.message);
      return { photo: null, error: true };
    }
    if (!pathRecord) {
      console.error("Could not find the requested published wedding photograph.");
      return { photo: null, error: true };
    }
    console.warn("The requested photo record ID did not match its published storage path.");
    data = pathRecord;
  }

  const urls = await resolveSignedUrls("wedding-photos", [data.storage_path]);
  if (!urls) return { photo: null, error: true };

  const entry = urls.get(data.storage_path.trim());
  if (!entry) {
    console.error("Could not create a signed URL for the requested wedding photograph.");
    return { photo: null, error: true };
  }

  return {
    photo: { ...data, preview_url: entry.signedUrl, expires_at: entry.expiresAt },
    error: false,
  };
}

export async function getPublishedPhotoByStoragePath(
  storagePath: string,
): Promise<{ photo: GalleryPhotoWithUrl | null; error: boolean }> {
  if (!isSupabaseConfigured()) return { photo: null, error: false };

  const { data, error } = await createSupabasePublicClient()
    .from("gallery_photos")
    .select(
      "id, image_url, storage_path, caption, display_order, is_published, created_at",
    )
    .eq("storage_path", storagePath)
    .eq("is_published", true)
    .maybeSingle()
    .overrideTypes<GalleryPhoto | null, { merge: false }>();

  if (error) {
    console.error("Could not load the requested wedding photograph:", error.message);
    return { photo: null, error: true };
  }
  if (!data) {
    console.error("Could not find the requested published wedding photograph.");
    return { photo: null, error: true };
  }

  const urls = await resolveSignedUrls("wedding-photos", [data.storage_path]);
  if (!urls) return { photo: null, error: true };

  const entry = urls.get(data.storage_path.trim());
  if (!entry) {
    console.error("Could not create a signed URL for the requested wedding photograph.");
    return { photo: null, error: true };
  }

  return {
    photo: { ...data, preview_url: entry.signedUrl, expires_at: entry.expiresAt },
    error: false,
  };
}

export async function getPublishedVideos(): Promise<{
  videos: GalleryVideoWithUrl[];
  error: boolean;
}> {
  if (!isSupabaseConfigured()) return { videos: [], error: false };

  const { data, error } = await createSupabasePublicClient()
    .from("gallery_videos")
    .select(
      "id, video_url, storage_path, title, description, display_order, is_published, created_at",
    )
    .eq("is_published", true)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(50)
    .overrideTypes<GalleryVideo[], { merge: false }>();

  if (error) {
    console.error("Could not load wedding videos:", error.message);
    return { videos: [], error: true };
  }

  const rows = data ?? [];
  const urls = await resolveSignedUrls(
    "wedding-videos",
    rows.map((video) => video.storage_path),
  );
  if (!urls) return { videos: [], error: true };

  const videos = rows.flatMap((video) => {
    const entry = urls.get(video.storage_path.trim());
    return entry
      ? [{ ...video, playback_url: entry.signedUrl, expires_at: entry.expiresAt }]
      : [];
  });

  return { videos, error: videos.length !== rows.length };
}

export async function refreshPublishedMediaUrls({
  kind,
  ids,
  forceRefresh = false,
}: {
  kind: "photos" | "videos";
  ids: string[];
  forceRefresh?: boolean;
}): Promise<{
  urls: Record<string, { url: string; expires_at: number }>;
  error: boolean;
}> {
  if (!isSupabaseConfigured()) return { urls: {}, error: true };

  const validIds = Array.from(
    new Set(ids.filter((id) => UUID_PATTERN.test(id))),
  ).slice(0, 50);
  if (!validIds.length) return { urls: {}, error: false };

  const table = kind === "photos" ? "gallery_photos" : "gallery_videos";
  const bucket: GalleryBucket =
    kind === "photos" ? "wedding-photos" : "wedding-videos";

  const { data, error } = await createSupabasePublicClient()
    .from(table)
    .select("id, storage_path")
    .eq("is_published", true)
    .in("id", validIds)
    .overrideTypes<Array<{ id: string; storage_path: string }>, { merge: false }>();

  if (error) {
    console.error(`Could not refresh ${kind} metadata:`, error.message);
    return { urls: {}, error: true };
  }

  const rows = data ?? [];
  const signedMap = await resolveSignedUrls(
    bucket,
    rows.map((row) => row.storage_path),
    { forceRefresh },
  );
  if (!signedMap) return { urls: {}, error: true };

  const urls: Record<string, { url: string; expires_at: number }> = {};
  for (const row of rows) {
    const entry = signedMap.get(row.storage_path.trim());
    if (entry) {
      urls[row.id] = { url: entry.signedUrl, expires_at: entry.expiresAt };
    }
  }

  return { urls, error: Object.keys(urls).length !== rows.length };
}
