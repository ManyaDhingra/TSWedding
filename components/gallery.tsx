"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { SectionHeading } from "@/components/section-heading";
import {
  isSignedUrlExpiring,
  requestSignedUrlRefresh,
} from "@/lib/gallery-refresh";
import type { GalleryPhotoWithUrl } from "@/types/gallery";

export function Gallery({
  photos,
  loadError,
}: {
  photos: GalleryPhotoWithUrl[];
  loadError: boolean;
}) {
  const [items, setItems] = useState<GalleryPhotoWithUrl[]>(photos);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [loadedIds, setLoadedIds] = useState<string[]>([]);
  const [failedIds, setFailedIds] = useState<string[]>([]);
  const inFlightIdsRef = useRef<Set<string>>(new Set());
  const retriedIdsRef = useRef<Set<string>>(new Set());
  const reduceMotion = useReducedMotion();
  const close = useCallback(() => setActiveIndex(null), []);

  useEffect(() => {
    setItems(photos);
    setLoadedIds([]);
    setFailedIds([]);
    retriedIdsRef.current.clear();
  }, [photos]);

  const refreshPhotoUrls = useCallback(
    async (ids: string[], forceRefresh = false) => {
      const pendingIds = ids.filter((id) => !inFlightIdsRef.current.has(id));
      if (!pendingIds.length) return;

      for (const id of pendingIds) inFlightIdsRef.current.add(id);

      try {
        const refreshed = await requestSignedUrlRefresh(
          "photos",
          pendingIds,
          forceRefresh,
        );

        if (!refreshed) {
          setFailedIds((current) =>
            Array.from(new Set([...current, ...pendingIds])),
          );
          return;
        }

        const updatedIds = pendingIds.filter((id) => Boolean(refreshed[id]));
        const missingIds = pendingIds.filter((id) => !refreshed[id]);

        if (updatedIds.length) {
          setItems((current) =>
            current.map((photo) => {
              const next = refreshed[photo.id];
              return next
                ? {
                    ...photo,
                    preview_url: next.url,
                    expires_at: next.expires_at,
                  }
                : photo;
            }),
          );
          setLoadedIds((current) =>
            current.filter((id) => !updatedIds.includes(id)),
          );
          setFailedIds((current) =>
            current.filter((id) => !updatedIds.includes(id)),
          );
        }

        if (missingIds.length) {
          setFailedIds((current) =>
            Array.from(new Set([...current, ...missingIds])),
          );
        }
      } finally {
        for (const id of pendingIds) inFlightIdsRef.current.delete(id);
      }
    },
    [],
  );

  const handlePhotoError = useCallback(
    (photoId: string) => {
      if (!retriedIdsRef.current.has(photoId)) {
        retriedIdsRef.current.add(photoId);
        void refreshPhotoUrls([photoId], true);
        return;
      }
      setFailedIds((current) =>
        current.includes(photoId) ? current : [...current, photoId],
      );
    },
    [refreshPhotoUrls],
  );

  const openLightbox = useCallback(
    (index: number) => {
      const target = items[index];
      if (!target || failedIds.includes(target.id)) return;
      if (isSignedUrlExpiring(target.expires_at)) {
        void refreshPhotoUrls([target.id], true);
      }
      setActiveIndex(index);
    },
    [failedIds, items, refreshPhotoUrls],
  );

  const move = useCallback(
    (direction: -1 | 1) => {
      setActiveIndex((index) => {
        if (index === null || !items.length) return null;
        const nextIndex = (index + direction + items.length) % items.length;
        const nextPhoto = items[nextIndex];
        if (nextPhoto && isSignedUrlExpiring(nextPhoto.expires_at)) {
          void refreshPhotoUrls([nextPhoto.id], true);
        }
        return nextIndex;
      });
    },
    [items, refreshPhotoUrls],
  );

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible" || !items.length) return;
      const expiringIds = items
        .filter((photo) => isSignedUrlExpiring(photo.expires_at))
        .map((photo) => photo.id);
      if (expiringIds.length) {
        retriedIdsRef.current.clear();
        void refreshPhotoUrls(expiringIds, true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [items, refreshPhotoUrls]);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeIndex, close, move]);

  return (
    <section id="gallery" className="royal-section royal-section--deep royal-section--ornate scroll-mt-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow="Memories" title="Moments Together" />
        {loadError && (
          <p role="status" className="mb-5 rounded-xl border border-rose-300/20 bg-rose-300/5 p-4 text-sm text-rose-200">
            Some wedding photographs could not be loaded. Please try refreshing.
          </p>
        )}
        {items.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((photo, index) => {
              const alt = photo.caption || `Tanya and Shubham wedding photograph ${index + 1}`;
              const failed = failedIds.includes(photo.id);

              return (
                <motion.button
                  key={photo.id}
                  type="button"
                  initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
                  whileInView={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={
                    reduceMotion
                      ? { duration: 0.01 }
                      : { duration: 0.6, delay: Math.min(index * 0.06, 0.3) }
                  }
                  aria-label={`Open ${alt}`}
                  onClick={() => openLightbox(index)}
                  disabled={failed}
                  whileHover={failed ? undefined : { y: -4 }}
                  className="group relative aspect-square overflow-hidden rounded-3xl border border-gold/25 bg-midnight text-left shadow-lg transition-shadow duration-500 hover:border-gold/70 hover:shadow-[0_0_34px_rgba(212,175,55,0.16)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold disabled:cursor-default"
                >
                  {!failed && (
                    <Image
                      key={photo.preview_url}
                      src={photo.preview_url}
                      alt={alt}
                      width={900}
                      height={900}
                      unoptimized
                      loading="lazy"
                      onLoad={() =>
                        setLoadedIds((current) =>
                          current.includes(photo.id) ? current : [...current, photo.id],
                        )
                      }
                      onError={() => handlePhotoError(photo.id)}
                      className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                        loadedIds.includes(photo.id) ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  )}
                  {!loadedIds.includes(photo.id) && (
                    <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-midnight to-navy font-serif text-sm text-gold/70">
                      {failed ? "Photograph unavailable" : "Loading photograph…"}
                    </span>
                  )}
                  {!failed && (
                    <div className="absolute inset-0 flex items-end bg-gradient-to-t from-navy/80 via-transparent to-transparent p-5 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                      <span className="font-serif text-sm font-semibold text-gold">
                        {photo.caption || "TSgetsreal"}
                      </span>
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>
        ) : (
          <div className="royal-panel mx-auto max-w-3xl rounded-3xl border px-6 py-12 text-center">
            <p className="font-display text-2xl text-cream">
              {loadError ? "Wedding photographs are temporarily unavailable" : "Moments together, coming soon"}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-cream/65">
              {loadError
                ? "Please refresh the page in a little while."
                : "Wedding photographs will appear here once they are added to the private gallery."}
            </p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {activeIndex !== null && items[activeIndex] && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Wedding photo viewer"
            className="fixed inset-0 z-[60] flex items-center justify-center bg-navy/95 p-4 backdrop-blur-md"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            onClick={close}
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close photo viewer"
              className="absolute right-4 top-4 rounded-full border border-gold/30 bg-midnight p-3 text-gold hover:bg-gold/10"
            >
              <X size={20} />
            </button>
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    move(-1);
                  }}
                  aria-label="Previous photograph"
                  className="absolute left-3 z-10 rounded-full border border-gold/30 bg-midnight/80 p-3 text-gold hover:bg-gold/10 sm:left-8"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    move(1);
                  }}
                  aria-label="Next photograph"
                  className="absolute right-3 z-10 rounded-full border border-gold/30 bg-midnight/80 p-3 text-gold hover:bg-gold/10 sm:right-8"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}
            {failedIds.includes(items[activeIndex].id) ? (
              <p className="text-center font-serif text-lg text-cream/70">
                This photograph is unavailable.
              </p>
            ) : (
              <div
                className="flex max-h-[90vh] max-w-full flex-col items-center gap-3"
                onClick={(event) => event.stopPropagation()}
              >
                <motion.img
                  key={`${items[activeIndex].id}:${items[activeIndex].preview_url}`}
                  src={items[activeIndex].preview_url}
                  alt={items[activeIndex].caption || "Tanya and Shubham"}
                  className="max-h-[78vh] max-w-full rounded-xl border border-gold/40 object-contain shadow-[0_0_45px_rgba(207,174,99,0.16)]"
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onError={() => handlePhotoError(items[activeIndex].id)}
                />
                {(items[activeIndex].caption || items.length > 1) && (
                  <div className="flex flex-wrap items-center justify-center gap-3 rounded-full border border-gold/25 bg-midnight/85 px-5 py-2 text-center">
                    {items[activeIndex].caption && (
                      <p className="font-display text-base text-lightgold">
                        {items[activeIndex].caption}
                      </p>
                    )}
                    {items.length > 1 && (
                      <span className="font-cinzel text-[10px] tracking-[0.18em] text-cream/60">
                        {activeIndex + 1} / {items.length}
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
