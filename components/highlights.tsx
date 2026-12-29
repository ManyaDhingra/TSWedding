"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SectionHeading } from "@/components/section-heading";
import { SectionReveal } from "@/components/section-reveal";
import {
  isSignedUrlExpiring,
  requestSignedUrlRefresh,
} from "@/lib/gallery-refresh";
import type { GalleryVideoWithUrl } from "@/types/gallery";

export function Highlights({
  videos,
  loadError,
  posterUrl,
}: {
  videos: GalleryVideoWithUrl[];
  loadError: boolean;
  posterUrl: string;
}) {
  const [items, setItems] = useState<GalleryVideoWithUrl[]>(videos);
  const [activeId, setActiveId] = useState(videos[0]?.id ?? null);
  const [playbackFailed, setPlaybackFailed] = useState(false);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [playerVersion, setPlayerVersion] = useState(0);
  const inFlightIdsRef = useRef<Set<string>>(new Set());
  const retriedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setItems(videos);
    setActiveId((current) =>
      videos.some((video) => video.id === current) ? current : videos[0]?.id ?? null,
    );
    setPlaybackFailed(false);
    retriedIdsRef.current.clear();
  }, [videos]);

  const activeVideo = items.find((video) => video.id === activeId) ?? items[0];

  const refreshVideoUrl = useCallback(
    async (videoId: string, forceRefresh = false) => {
      if (inFlightIdsRef.current.has(videoId)) return false;
      inFlightIdsRef.current.add(videoId);
      setRefreshingId(videoId);

      try {
        const refreshed = await requestSignedUrlRefresh(
          "videos",
          [videoId],
          forceRefresh,
        );
        const next = refreshed?.[videoId];
        if (!next) {
          setPlaybackFailed(true);
          return false;
        }

        setItems((current) =>
          current.map((video) =>
            video.id === videoId
              ? { ...video, playback_url: next.url, expires_at: next.expires_at }
              : video,
          ),
        );
        setPlaybackFailed(false);
        setPlayerVersion((version) => version + 1);
        return true;
      } finally {
        inFlightIdsRef.current.delete(videoId);
        setRefreshingId((current) => (current === videoId ? null : current));
      }
    },
    [],
  );

  function selectVideo(id: string) {
    setActiveId(id);
    setPlaybackFailed(false);
    const chosen = items.find((video) => video.id === id);
    if (chosen && isSignedUrlExpiring(chosen.expires_at)) {
      void refreshVideoUrl(chosen.id, true);
    }
  }

  function handleVideoError(videoId: string) {
    if (!retriedIdsRef.current.has(videoId)) {
      retriedIdsRef.current.add(videoId);
      void refreshVideoUrl(videoId, true);
      return;
    }
    setPlaybackFailed(true);
  }

  function handleManualRetry(videoId: string) {
    retriedIdsRef.current.delete(videoId);
    setPlaybackFailed(false);
    void refreshVideoUrl(videoId, true);
  }

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible" || !activeVideo) return;
      if (isSignedUrlExpiring(activeVideo.expires_at)) {
        retriedIdsRef.current.delete(activeVideo.id);
        void refreshVideoUrl(activeVideo.id, true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [activeVideo, refreshVideoUrl]);

  return (
    <section
      id="highlights"
      className="royal-section royal-section--night royal-section--ornate scroll-mt-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading eyebrow="A Glimpse of the Celebration" title="Wedding Highlights" />
        {activeVideo ? (
          <SectionReveal>
            <div className="royal-panel overflow-hidden rounded-3xl border p-3 shadow-2xl sm:p-5">
              <div className="relative overflow-hidden rounded-2xl border border-gold/20 bg-navy">
                <video
                  key={`${activeVideo.id}-${playerVersion}`}
                  src={activeVideo.playback_url}
                  controls
                  playsInline
                  preload="none"
                  poster={posterUrl || undefined}
                  aria-label={activeVideo.title}
                  onPlay={() => {
                    if (isSignedUrlExpiring(activeVideo.expires_at)) {
                      void refreshVideoUrl(activeVideo.id, true);
                    }
                  }}
                  onError={() => handleVideoError(activeVideo.id)}
                  className="aspect-video w-full bg-black object-contain"
                >
                  Your browser does not support HTML video playback.
                </video>
                {refreshingId === activeVideo.id && (
                  <p
                    role="status"
                    className="absolute inset-x-4 bottom-14 rounded-xl border border-gold/25 bg-navy/95 p-3 text-center text-sm text-lightgold"
                  >
                    Refreshing video link…
                  </p>
                )}
                {playbackFailed && refreshingId !== activeVideo.id && (
                  <div
                    role="status"
                    className="absolute inset-x-4 bottom-14 flex flex-col items-center gap-3 rounded-xl border border-rose-300/25 bg-navy/95 p-4 text-center text-sm text-rose-100"
                  >
                    <p>This wedding video could not be played right now.</p>
                    <button
                      type="button"
                      onClick={() => handleManualRetry(activeVideo.id)}
                      className="rounded-full border border-gold/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-lightgold transition hover:bg-gold/10"
                    >
                      Retry video
                    </button>
                  </div>
                )}
              </div>
              <div className="px-2 pb-2 pt-5 sm:px-3">
                <h3 className="font-display text-2xl font-semibold text-lightgold sm:text-3xl">
                  {activeVideo.title}
                </h3>
                {activeVideo.description && (
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-cream/70">
                    {activeVideo.description}
                  </p>
                )}
                {items.length > 1 && (
                  <div
                    aria-label="Choose a wedding video"
                    className="mt-5 flex flex-wrap gap-2"
                  >
                    {items.map((video) => (
                      <button
                        key={video.id}
                        type="button"
                        aria-pressed={activeVideo.id === video.id}
                        onClick={() => selectVideo(video.id)}
                        className={`rounded-full border px-4 py-2 text-xs transition ${
                          activeVideo.id === video.id
                            ? "border-gold/70 bg-gold/10 text-lightgold"
                            : "border-gold/20 text-cream/65 hover:border-gold/50 hover:text-cream"
                        }`}
                      >
                        {video.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </SectionReveal>
        ) : (
          <div className="royal-panel mx-auto max-w-3xl rounded-3xl border px-6 py-12 text-center">
            <p className="font-display text-2xl text-cream/85">
              {loadError
                ? "Wedding highlights are temporarily unavailable"
                : "Wedding highlights, coming soon"}
            </p>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-cream/60">
              {loadError
                ? "Please refresh the page in a little while."
                : "Approved celebration videos will appear here once they are added to the gallery."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
