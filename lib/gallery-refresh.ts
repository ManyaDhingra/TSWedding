const CLIENT_EXPIRY_BUFFER_MS = 2 * 60 * 1000;

export type SignedUrlRefreshMap = Record<
  string,
  { url: string; expires_at: number }
>;

export function isSignedUrlExpiring(expiresAt?: number) {
  if (!expiresAt) return false;
  return Date.now() >= expiresAt - CLIENT_EXPIRY_BUFFER_MS;
}

export async function requestSignedUrlRefresh(
  kind: "photos" | "videos",
  ids: string[],
  forceRefresh = false,
): Promise<SignedUrlRefreshMap | null> {
  if (!ids.length) return {};

  try {
    const response = await fetch("/api/gallery/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, ids, forceRefresh }),
      cache: "no-store",
    });

    if (!response.ok) return null;
    const payload = (await response.json()) as { urls?: SignedUrlRefreshMap };
    return payload.urls ?? {};
  } catch {
    return null;
  }
}
