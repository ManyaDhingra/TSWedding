"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Upload } from "tus-js-client";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { getSupabaseConfig } from "@/lib/supabase/config";
import type {
  GalleryPhoto,
  GalleryPhotoWithUrl,
  GalleryVideo,
  GalleryVideoWithUrl,
} from "@/types/gallery";

const imageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const videoTypes = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const maxPhotoSize = 10 * 1024 * 1024;
const maxVideoSize = 250 * 1024 * 1024;

function messageFromError(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

function cleanFilename(filename: string) {
  return filename.replace(/[^A-Za-z0-9._-]/g, "-").slice(-100) || "wedding-media";
}

async function optimizePhoto(file: File) {
  if (typeof createImageBitmap !== "function") return file;

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch (error) {
    console.warn("Could not decode a wedding photo for optimization:", error);
    return file;
  }

  try {
    const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) {
      console.warn("Could not create a canvas to optimize a wedding photo.");
      return file;
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.9),
    );
    if (!blob || blob.size > maxPhotoSize) {
      console.warn("Could not reduce a wedding photo to an optimized WebP.");
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, "");
    return new File([blob], `${cleanFilename(baseName)}.webp`, {
      type: "image/webp",
      lastModified: file.lastModified,
    });
  } finally {
    bitmap.close();
  }
}

function getStorageObjectUrl(bucket: string, path: string) {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) throw new Error("Supabase is not configured.");
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  return new URL(
    `/storage/v1/object/authenticated/${bucket}/${encodedPath}`,
    baseUrl,
  ).toString();
}

function sortPhotos(items: GalleryPhotoWithUrl[]) {
  return [...items].sort(
    (a, b) =>
      a.display_order - b.display_order ||
      b.created_at.localeCompare(a.created_at),
  );
}

function sortVideos(items: GalleryVideoWithUrl[]) {
  return [...items].sort(
    (a, b) =>
      a.display_order - b.display_order ||
      b.created_at.localeCompare(a.created_at),
  );
}

function PhotoCard({
  photo,
  busy,
  onCaptionSave,
  onOrderSave,
  onPublishToggle,
  onDelete,
}: {
  photo: GalleryPhotoWithUrl;
  busy: boolean;
  onCaptionSave: (id: string, caption: string) => Promise<void>;
  onOrderSave: (id: string, order: number) => Promise<void>;
  onPublishToggle: (photo: GalleryPhotoWithUrl) => Promise<void>;
  onDelete: (photo: GalleryPhotoWithUrl) => Promise<void>;
}) {
  const [caption, setCaption] = useState(photo.caption ?? "");
  const [order, setOrder] = useState(String(photo.display_order));
  const [message, setMessage] = useState("");

  async function submitCaption(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await onCaptionSave(photo.id, caption);
      setMessage("Caption saved.");
    } catch (error) {
      setMessage(messageFromError(error));
    }
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = Number(order);
    if (!Number.isSafeInteger(value) || value < -10000 || value > 10000) {
      setMessage("Choose an order between -10,000 and 10,000.");
      return;
    }
    try {
      await onOrderSave(photo.id, value);
      setMessage("Display order saved.");
    } catch (error) {
      setMessage(messageFromError(error));
    }
  }

  async function togglePublished() {
    try {
      await onPublishToggle(photo);
      setMessage(photo.is_published ? "Photograph unpublished." : "Photograph published.");
    } catch (error) {
      setMessage(messageFromError(error));
    }
  }

  async function remove() {
    if (!window.confirm("Delete this photograph and its stored file?")) return;
    try {
      await onDelete(photo);
    } catch (error) {
      setMessage(messageFromError(error));
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-gold/20 bg-midnight/70">
      <div className="relative aspect-[4/3] bg-navy">
        {photo.preview_url ? (
          <Image
            src={photo.preview_url}
            alt={photo.caption || "Wedding photograph"}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <p className="flex h-full items-center justify-center text-sm text-cream/50">
            Preview unavailable
          </p>
        )}
      </div>
      <div className="space-y-4 p-4">
        <p className="text-xs uppercase tracking-wider text-gold/70">
          {photo.is_published ? "Published" : "Unpublished"}
        </p>
        <form onSubmit={submitCaption} className="space-y-2">
          <label htmlFor={`caption-${photo.id}`} className="block text-xs text-cream/60">
            Caption
          </label>
          <input
            id={`caption-${photo.id}`}
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            maxLength={240}
            className="form-input"
          />
          <button type="submit" disabled={busy} className="text-xs font-semibold text-gold hover:text-lightgold disabled:opacity-50">
            Save caption
          </button>
        </form>
        <form onSubmit={submitOrder} className="flex items-end gap-3">
          <div className="min-w-0 flex-1">
            <label htmlFor={`photo-order-${photo.id}`} className="mb-2 block text-xs text-cream/60">
              Display order
            </label>
            <input
              id={`photo-order-${photo.id}`}
              type="number"
              value={order}
              onChange={(event) => setOrder(event.target.value)}
              className="form-input"
            />
          </div>
          <button type="submit" disabled={busy} className="rounded-full border border-gold/30 px-3 py-2 text-xs text-gold disabled:opacity-50">
            Save
          </button>
        </form>
        <p role="status" aria-live="polite" className="min-h-4 text-xs text-cream/60">
          {message}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={togglePublished}
            className="rounded-full border border-gold/30 px-3 py-2 text-xs text-gold hover:bg-gold/10 disabled:opacity-50"
          >
            {photo.is_published ? "Unpublish" : "Publish"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={remove}
            className="rounded-full border border-rose-300/30 px-3 py-2 text-xs text-rose-200 hover:bg-rose-300/10 disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

export function PhotoManagement({
  initialPhotos,
}: {
  initialPhotos: GalleryPhotoWithUrl[];
}) {
  const [photos, setPhotos] = useState(sortPhotos(initialPhotos));
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [inputKey, setInputKey] = useState(0);

  async function uploadPhotos(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const input = form.elements.namedItem("photo_files");
    const files =
      input instanceof HTMLInputElement && input.files
        ? Array.from(input.files)
        : [];
    const cleanCaption = caption.trim();

    if (!files.length) {
      setMessage("Choose one or more photographs to upload.");
      return;
    }
    if (cleanCaption.length > 240) {
      setMessage("Captions must be 240 characters or fewer.");
      return;
    }
    const invalidFile = files.find(
      (file) => !imageTypes.has(file.type) || file.size === 0 || file.size > maxPhotoSize,
    );
    if (invalidFile) {
      setMessage("Use JPEG, PNG, WebP or AVIF photographs up to 10 MB each.");
      return;
    }

    setUploading(true);
    setMessage("");
    let uploadedCount = 0;
    try {
      const supabase = createSupabaseBrowserClient();
      let nextOrder = Math.max(-1, ...photos.map((photo) => photo.display_order)) + 1;

      for (const file of files) {
        const optimizedFile = await optimizePhoto(file);
        const path = `${crypto.randomUUID()}-${cleanFilename(optimizedFile.name)}`;
        const { error: uploadError } = await supabase.storage
          .from("wedding-photos")
          .upload(path, optimizedFile, {
            contentType: optimizedFile.type,
            upsert: false,
          });
        if (uploadError) throw new Error(uploadError.message);

        const { data, error: insertError } = await supabase
          .from("gallery_photos")
          .insert({
            image_url: getStorageObjectUrl("wedding-photos", path),
            storage_path: path,
            caption: cleanCaption || null,
            display_order: nextOrder,
          })
          .select()
          .single()
          .overrideTypes<GalleryPhoto, { merge: false }>();

        if (insertError) {
          const { error: cleanupError } = await supabase.storage
            .from("wedding-photos")
            .remove([path]);
          if (cleanupError) {
            console.error("Could not clean up an unregistered wedding photo:", cleanupError.message);
          }
          throw new Error(insertError.message);
        }

        const { data: signed, error: signedError } = await supabase.storage
          .from("wedding-photos")
          .createSignedUrl(path, 60 * 60 * 24);
        if (signedError) {
          console.error("Could not preview newly uploaded wedding photo:", signedError.message);
        }

        setPhotos((current) =>
          sortPhotos([
            ...current,
            { ...data, preview_url: signed?.signedUrl ?? "" },
          ]),
        );
        nextOrder += 1;
        uploadedCount += 1;
      }

      setCaption("");
      setInputKey((current) => current + 1);
      setMessage(`${uploadedCount} photograph${uploadedCount === 1 ? "" : "s"} uploaded.`);
    } catch (error) {
      if (uploadedCount > 0) setInputKey((current) => current + 1);
      setMessage(
        uploadedCount
          ? `${uploadedCount} photograph${uploadedCount === 1 ? "" : "s"} uploaded; ${messageFromError(error)}`
          : messageFromError(error),
      );
    } finally {
      setUploading(false);
    }
  }

  async function updatePhoto(id: string, values: Partial<GalleryPhoto>) {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("gallery_photos").update(values).eq("id", id);
    if (error) throw new Error(error.message);
    setPhotos((current) =>
      sortPhotos(current.map((photo) => (photo.id === id ? { ...photo, ...values } : photo))),
    );
  }

  async function withBusyPhoto(id: string, operation: () => Promise<void>) {
    setBusyId(id);
    try {
      await operation();
    } finally {
      setBusyId(null);
    }
  }

  async function deletePhoto(photo: GalleryPhotoWithUrl) {
    await withBusyPhoto(photo.id, async () => {
      const supabase = createSupabaseBrowserClient();
      const { error: unpublishError } = await supabase
        .from("gallery_photos")
        .update({ is_published: false })
        .eq("id", photo.id);
      if (unpublishError) throw new Error(unpublishError.message);

      const { error: deleteError } = await supabase
        .from("gallery_photos")
        .delete()
        .eq("id", photo.id);
      if (deleteError) throw new Error(deleteError.message);

      const { error: storageError } = await supabase.storage
        .from("wedding-photos")
        .remove([photo.storage_path]);
      if (storageError) {
        console.error("Could not remove deleted wedding photo object:", storageError.message);
        throw new Error(
          "The photo record was deleted, but its stored object could not be removed. Please retry the deletion.",
        );
      }
      setPhotos((current) => current.filter((item) => item.id !== photo.id));
    });
  }

  async function togglePhotoPublished(photo: GalleryPhotoWithUrl) {
    await withBusyPhoto(photo.id, () =>
      updatePhoto(photo.id, { is_published: !photo.is_published }),
    );
  }

  return (
    <section aria-labelledby="photos-heading" className="mt-14 border-t border-gold/20 pt-10">
      <div className="mb-5">
        <h2 id="photos-heading" className="font-serif text-xl text-cream">
          Photo Gallery
        </h2>
        <p className="mt-1 text-sm text-cream/50">
          Upload, caption, publish and reorder photographs. JPEG, PNG, WebP or AVIF; up to 10 MB each.
        </p>
      </div>
      <form
        onSubmit={uploadPhotos}
        className="mb-7 grid gap-4 rounded-2xl border border-gold/20 bg-midnight/60 p-5 sm:grid-cols-2"
      >
        <div>
          <label htmlFor="photo-files" className="mb-2 block text-xs font-bold uppercase tracking-wider text-gold">
            Photographs
          </label>
          <input
            key={inputKey}
            id="photo-files"
            name="photo_files"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            className="block w-full text-sm text-cream/70 file:mr-3 file:rounded-full file:border-0 file:bg-gold-gradient file:px-4 file:py-2 file:text-xs file:font-bold file:text-navy"
          />
        </div>
        <div>
          <label htmlFor="new-photo-caption" className="mb-2 block text-xs font-bold uppercase tracking-wider text-gold">
            Optional caption for these photographs
          </label>
          <input
            id="new-photo-caption"
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            maxLength={240}
            className="form-input"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={uploading}
            className="rounded-full bg-gold-gradient px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-navy disabled:opacity-50"
          >
            {uploading ? "Uploading photographs…" : "Upload photographs"}
          </button>
          <p role="status" aria-live="polite" className="mt-3 min-h-4 text-sm text-lightgold">
            {message}
          </p>
        </div>
      </form>
      {photos.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              busy={busyId === photo.id}
              onCaptionSave={(id, value) =>
                withBusyPhoto(id, () => updatePhoto(id, { caption: value.trim() || null }))
              }
              onOrderSave={(id, value) =>
                withBusyPhoto(id, () => updatePhoto(id, { display_order: value }))
              }
              onPublishToggle={togglePhotoPublished}
              onDelete={deletePhoto}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-gold/20 bg-midnight/40 px-5 py-8 text-center text-sm text-cream/50">
          No photographs have been uploaded.
        </p>
      )}
    </section>
  );
}

function VideoCard({
  video,
  busy,
  onSave,
  onOrderSave,
  onPublishToggle,
  onDelete,
}: {
  video: GalleryVideoWithUrl;
  busy: boolean;
  onSave: (id: string, title: string, description: string) => Promise<void>;
  onOrderSave: (id: string, order: number) => Promise<void>;
  onPublishToggle: (video: GalleryVideoWithUrl) => Promise<void>;
  onDelete: (video: GalleryVideoWithUrl) => Promise<void>;
}) {
  const [title, setTitle] = useState(video.title);
  const [description, setDescription] = useState(video.description ?? "");
  const [order, setOrder] = useState(String(video.display_order));
  const [message, setMessage] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || title.trim().length > 120 || description.length > 1000) {
      setMessage("Enter a title (1–120 characters) and description (up to 1,000 characters).");
      return;
    }
    try {
      await onSave(video.id, title.trim(), description.trim());
      setMessage("Video details saved.");
    } catch (error) {
      setMessage(messageFromError(error));
    }
  }

  async function saveOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = Number(order);
    if (!Number.isSafeInteger(value) || value < -10000 || value > 10000) {
      setMessage("Choose an order between -10,000 and 10,000.");
      return;
    }
    try {
      await onOrderSave(video.id, value);
      setMessage("Display order saved.");
    } catch (error) {
      setMessage(messageFromError(error));
    }
  }

  async function togglePublished() {
    try {
      await onPublishToggle(video);
      setMessage(video.is_published ? "Video unpublished." : "Video published.");
    } catch (error) {
      setMessage(messageFromError(error));
    }
  }

  async function remove() {
    if (!window.confirm("Delete this video and its stored file?")) return;
    try {
      await onDelete(video);
    } catch (error) {
      setMessage(messageFromError(error));
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-gold/20 bg-midnight/70">
      {video.playback_url ? (
        <video
          className="aspect-video w-full bg-navy object-contain"
          controls
          playsInline
          preload="none"
          src={video.playback_url}
        />
      ) : (
        <p className="flex aspect-video items-center justify-center bg-navy text-sm text-cream/50">
          Preview unavailable
        </p>
      )}
      <div className="space-y-4 p-4">
        <p className="text-xs uppercase tracking-wider text-gold/70">
          {video.is_published ? "Published" : "Unpublished"}
        </p>
        <form onSubmit={save} className="space-y-3">
          <div>
            <label htmlFor={`video-title-${video.id}`} className="mb-2 block text-xs text-cream/60">
              Video title
            </label>
            <input
              id={`video-title-${video.id}`}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              required
              className="form-input"
            />
          </div>
          <div>
            <label htmlFor={`video-description-${video.id}`} className="mb-2 block text-xs text-cream/60">
              Description
            </label>
            <textarea
              id={`video-description-${video.id}`}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={1000}
              rows={2}
              className="form-input resize-y"
            />
          </div>
          <button type="submit" disabled={busy} className="text-xs font-semibold text-gold hover:text-lightgold disabled:opacity-50">
            Save video details
          </button>
        </form>
        <form onSubmit={saveOrder} className="flex items-end gap-3">
          <div className="min-w-0 flex-1">
            <label htmlFor={`video-order-${video.id}`} className="mb-2 block text-xs text-cream/60">
              Display order
            </label>
            <input
              id={`video-order-${video.id}`}
              type="number"
              value={order}
              onChange={(event) => setOrder(event.target.value)}
              className="form-input"
            />
          </div>
          <button type="submit" disabled={busy} className="rounded-full border border-gold/30 px-3 py-2 text-xs text-gold disabled:opacity-50">
            Save
          </button>
        </form>
        <p role="status" aria-live="polite" className="min-h-4 text-xs text-cream/60">
          {message}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={togglePublished}
            className="rounded-full border border-gold/30 px-3 py-2 text-xs text-gold hover:bg-gold/10 disabled:opacity-50"
          >
            {video.is_published ? "Unpublish" : "Publish"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={remove}
            className="rounded-full border border-rose-300/30 px-3 py-2 text-xs text-rose-200 hover:bg-rose-300/10 disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

function uploadVideoWithTus({
  file,
  path,
  accessToken,
  onProgress,
}: {
  file: File;
  path: string;
  accessToken: string;
  onProgress: (progress: number) => void;
}) {
  const { url: supabaseUrl, apiKey } = getSupabaseConfig();
  if (!supabaseUrl || !apiKey) throw new Error("Supabase is not configured.");

  return new Promise<string>((resolve, reject) => {
    let activePath = path;
    const upload = new Upload(file, {
      endpoint: `${supabaseUrl.replace(/\/$/, "")}/storage/v1/upload/resumable`,
      retryDelays: [0, 3000, 5000, 10000, 20000],
      headers: {
        apikey: apiKey,
        authorization: `Bearer ${accessToken}`,
        "x-upsert": "false",
      },
      metadata: {
        bucketName: "wedding-videos",
        objectName: path,
        contentType: file.type,
        cacheControl: "3600",
        originalName: file.name,
      },
      chunkSize: 6 * 1024 * 1024,
      storeFingerprintForResuming: true,
      removeFingerprintOnSuccess: true,
      onProgress(bytesSent, bytesTotal) {
        onProgress(Math.round((bytesSent / bytesTotal) * 100));
      },
      onError: reject,
      onSuccess: () => resolve(activePath),
    });

    void upload
      .findPreviousUploads()
      .then((previousUploads) => {
        const previous = previousUploads.find(
          (item) =>
            item.metadata.bucketName === "wedding-videos" &&
            item.metadata.contentType === file.type &&
            item.metadata.originalName === file.name &&
            /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}-[A-Za-z0-9._-]{1,100}$/i.test(
              item.metadata.objectName ?? "",
            ),
        );

        if (previous?.metadata.objectName) {
          activePath = previous.metadata.objectName;
          upload.resumeFromPreviousUpload(previous);
        }
        upload.start();
      })
      .catch((error: unknown) => {
        console.warn("Could not check for a resumable wedding video upload:", error);
        try {
          upload.start();
        } catch (startError) {
          reject(startError);
        }
      });
  });
}

export function VideoManagement({
  initialVideos,
}: {
  initialVideos: GalleryVideoWithUrl[];
}) {
  const [videos, setVideos] = useState(sortVideos(initialVideos));
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [inputKey, setInputKey] = useState(0);

  async function uploadVideos(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const input = form.elements.namedItem("video_files");
    const files =
      input instanceof HTMLInputElement && input.files
        ? Array.from(input.files)
        : [];
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();

    if (!files.length) {
      setMessage("Choose one or more videos to upload.");
      return;
    }
    if (!cleanTitle || cleanTitle.length > 120 || cleanDescription.length > 1000) {
      setMessage("Enter a title (1–120 characters) and description (up to 1,000 characters).");
      return;
    }
    const invalidFile = files.find(
      (file) => !videoTypes.has(file.type) || file.size === 0 || file.size > maxVideoSize,
    );
    if (invalidFile) {
      setMessage("Use MP4, WebM or MOV videos up to 250 MB each.");
      return;
    }

    setUploading(true);
    setProgress(0);
    setMessage("");
    let uploadedCount = 0;
    try {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();
      if (sessionError) throw new Error(sessionError.message);
      if (!session?.access_token) throw new Error("Sign in again to upload videos.");

      let nextOrder = Math.max(-1, ...videos.map((video) => video.display_order)) + 1;
      for (const [index, file] of files.entries()) {
        const fileProgress = Math.round((index / files.length) * 100);
        const path = await uploadVideoWithTus({
          file,
          path: `${crypto.randomUUID()}-${cleanFilename(file.name)}`,
          accessToken: session.access_token,
          onProgress: (value) =>
            setProgress(Math.round(fileProgress + value / files.length)),
        });

        const { data, error: insertError } = await supabase
          .from("gallery_videos")
          .insert({
            video_url: getStorageObjectUrl("wedding-videos", path),
            storage_path: path,
            title: cleanTitle,
            description: cleanDescription || null,
            display_order: nextOrder,
          })
          .select()
          .single()
          .overrideTypes<GalleryVideo, { merge: false }>();

        if (insertError) {
          const { error: cleanupError } = await supabase.storage
            .from("wedding-videos")
            .remove([path]);
          if (cleanupError) {
            console.error("Could not clean up an unregistered wedding video:", cleanupError.message);
          }
          throw new Error(insertError.message);
        }

        const { data: signed, error: signedError } = await supabase.storage
          .from("wedding-videos")
          .createSignedUrl(path, 60 * 60 * 24);
        if (signedError) {
          console.error("Could not preview newly uploaded wedding video:", signedError.message);
        }

        setVideos((current) =>
          sortVideos([
            ...current,
            { ...data, playback_url: signed?.signedUrl ?? "" },
          ]),
        );
        nextOrder += 1;
        uploadedCount += 1;
        setProgress(Math.round((uploadedCount / files.length) * 100));
      }

      setTitle("");
      setDescription("");
      setInputKey((current) => current + 1);
      setMessage(`${uploadedCount} video${uploadedCount === 1 ? "" : "s"} uploaded.`);
    } catch (error) {
      if (uploadedCount > 0) setInputKey((current) => current + 1);
      setMessage(
        uploadedCount
          ? `${uploadedCount} video${uploadedCount === 1 ? "" : "s"} uploaded; ${messageFromError(error)}`
          : messageFromError(error),
      );
    } finally {
      setUploading(false);
    }
  }

  async function updateVideo(id: string, values: Partial<GalleryVideo>) {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("gallery_videos").update(values).eq("id", id);
    if (error) throw new Error(error.message);
    setVideos((current) =>
      sortVideos(current.map((video) => (video.id === id ? { ...video, ...values } : video))),
    );
  }

  async function withBusyVideo(id: string, operation: () => Promise<void>) {
    setBusyId(id);
    try {
      await operation();
    } finally {
      setBusyId(null);
    }
  }

  async function toggleVideoPublished(video: GalleryVideoWithUrl) {
    await withBusyVideo(video.id, () =>
      updateVideo(video.id, { is_published: !video.is_published }),
    );
  }

  async function deleteVideo(video: GalleryVideoWithUrl) {
    await withBusyVideo(video.id, async () => {
      const supabase = createSupabaseBrowserClient();
      const { error: unpublishError } = await supabase
        .from("gallery_videos")
        .update({ is_published: false })
        .eq("id", video.id);
      if (unpublishError) throw new Error(unpublishError.message);

      const { error: storageError } = await supabase.storage
        .from("wedding-videos")
        .remove([video.storage_path]);
      if (storageError) throw new Error(storageError.message);

      const { error: deleteError } = await supabase
        .from("gallery_videos")
        .delete()
        .eq("id", video.id);
      if (deleteError) throw new Error(deleteError.message);
      setVideos((current) => current.filter((item) => item.id !== video.id));
    });
  }

  return (
    <section aria-labelledby="videos-heading" className="mt-14 border-t border-gold/20 pt-10">
      <div className="mb-5">
        <h2 id="videos-heading" className="font-serif text-xl text-cream">
          Wedding Videos
        </h2>
        <p className="mt-1 text-sm text-cream/50">
          MP4, WebM or MOV; resumable uploads up to 250 MB each.
        </p>
      </div>
      <form
        onSubmit={uploadVideos}
        className="mb-7 grid gap-4 rounded-2xl border border-gold/20 bg-midnight/60 p-5 sm:grid-cols-2"
      >
        <div>
          <label htmlFor="video-files" className="mb-2 block text-xs font-bold uppercase tracking-wider text-gold">
            Video files
          </label>
          <input
            key={inputKey}
            id="video-files"
            name="video_files"
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            multiple
            className="block w-full text-sm text-cream/70 file:mr-3 file:rounded-full file:border-0 file:bg-gold-gradient file:px-4 file:py-2 file:text-xs file:font-bold file:text-navy"
          />
        </div>
        <div className="space-y-3">
          <div>
            <label htmlFor="new-video-title" className="mb-2 block text-xs font-bold uppercase tracking-wider text-gold">
              Title for these videos
            </label>
            <input
              id="new-video-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              required
              className="form-input"
            />
          </div>
          <div>
            <label htmlFor="new-video-description" className="mb-2 block text-xs font-bold uppercase tracking-wider text-gold">
              Optional description
            </label>
            <textarea
              id="new-video-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={1000}
              rows={2}
              className="form-input resize-y"
            />
          </div>
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={uploading}
            className="rounded-full bg-gold-gradient px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-navy disabled:opacity-50"
          >
            {uploading ? `Uploading videos… ${progress}%` : "Upload videos"}
          </button>
          {uploading && (
            <progress
              className="mt-3 block h-1.5 w-full accent-amber-300"
              max={100}
              value={progress}
              aria-label="Video upload progress"
            />
          )}
          <p role="status" aria-live="polite" className="mt-3 min-h-4 text-sm text-lightgold">
            {message}
          </p>
        </div>
      </form>
      {videos.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              busy={busyId === video.id}
              onSave={(id, newTitle, newDescription) =>
                withBusyVideo(id, () =>
                  updateVideo(id, {
                    title: newTitle,
                    description: newDescription || null,
                  }),
                )
              }
              onOrderSave={(id, value) =>
                withBusyVideo(id, () => updateVideo(id, { display_order: value }))
              }
              onPublishToggle={toggleVideoPublished}
              onDelete={deleteVideo}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-gold/20 bg-midnight/40 px-5 py-8 text-center text-sm text-cream/50">
          No wedding videos have been uploaded.
        </p>
      )}
    </section>
  );
}

export function MediaManagement({
  initialPhotos,
  initialVideos,
}: {
  initialPhotos: GalleryPhotoWithUrl[];
  initialVideos: GalleryVideoWithUrl[];
}) {
  return (
    <>
      <PhotoManagement initialPhotos={initialPhotos} />
      <VideoManagement initialVideos={initialVideos} />
    </>
  );
}
