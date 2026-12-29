import Link from "next/link";
import { signOutAdmin } from "@/app/actions/admin";
import { MediaManagement } from "@/components/admin/media-management";
import { WishModeration } from "@/components/admin/wish-moderation";
import { requireAdmin } from "@/lib/admin";
import type { GalleryPhoto, GalleryPhotoWithUrl, GalleryVideo, GalleryVideoWithUrl } from "@/types/gallery";
import type { Wish } from "@/types/wishes";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const { supabase, user } = await requireAdmin();
  const [wishesResult, photosResult, videosResult] = await Promise.all([
    supabase
      .from("wishes")
      .select()
      .order("created_at", { ascending: false })
      .overrideTypes<Wish[], { merge: false }>(),
    supabase
      .from("gallery_photos")
      .select()
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false })
      .overrideTypes<GalleryPhoto[], { merge: false }>(),
    supabase
      .from("gallery_videos")
      .select()
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false })
      .overrideTypes<GalleryVideo[], { merge: false }>(),
  ]);

  if (wishesResult.error) {
    console.error("Could not load wishes for moderation:", wishesResult.error.message);
    throw new Error("Could not load guestbook messages.");
  }
  if (photosResult.error) {
    console.error("Could not load wedding photos for administration:", photosResult.error.message);
    throw new Error("Could not load the wedding photo gallery.");
  }
  if (videosResult.error) {
    console.error("Could not load wedding videos for administration:", videosResult.error.message);
    throw new Error("Could not load wedding videos.");
  }

  const photoRows = photosResult.data ?? [];
  const videoRows = videosResult.data ?? [];
  const [photoSignedResult, videoSignedResult] = await Promise.all([
    photoRows.length
      ? supabase.storage
          .from("wedding-photos")
          .createSignedUrls(photoRows.map((photo) => photo.storage_path), 60 * 60 * 24)
      : Promise.resolve({ data: [], error: null }),
    videoRows.length
      ? supabase.storage
          .from("wedding-videos")
          .createSignedUrls(videoRows.map((video) => video.storage_path), 60 * 60 * 24)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (photoSignedResult.error) {
    console.error("Could not sign wedding photo previews:", photoSignedResult.error.message);
    throw new Error("Could not create secure wedding photo previews.");
  }
  if (videoSignedResult.error) {
    console.error("Could not sign wedding video previews:", videoSignedResult.error.message);
    throw new Error("Could not create secure wedding video previews.");
  }

  const photoUrlMap = new Map(
    (photoSignedResult.data ?? [])
      .filter((entry) => entry.path && entry.signedUrl)
      .map((entry) => [entry.path!, entry.signedUrl!]),
  );
  const videoUrlMap = new Map(
    (videoSignedResult.data ?? [])
      .filter((entry) => entry.path && entry.signedUrl)
      .map((entry) => [entry.path!, entry.signedUrl!]),
  );
  const photos: GalleryPhotoWithUrl[] = photoRows.flatMap((photo) => {
    return [{ ...photo, preview_url: photoUrlMap.get(photo.storage_path) ?? "" }];
  });
  const videos: GalleryVideoWithUrl[] = videoRows.flatMap((video) => {
    return [{ ...video, playback_url: videoUrlMap.get(video.storage_path) ?? "" }];
  });

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <header className="mb-10 flex flex-wrap items-center justify-between gap-5 border-b border-gold/20 pb-7">
        <div>
          <Link
            href="/"
            className="mb-3 inline-block text-xs uppercase tracking-widest text-gold hover:text-lightgold"
          >
            ← Wedding invitation
          </Link>
          <h1 className="font-serif text-3xl text-gold-gradient sm:text-4xl">
            Wedding Content Admin
          </h1>
          <p className="mt-2 text-sm text-cream/60">{user.email}</p>
        </div>
        <form action={signOutAdmin}>
          <button
            type="submit"
            className="rounded-full border border-gold/40 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-gold transition hover:bg-gold/10"
          >
            Sign out
          </button>
        </form>
      </header>

      <WishModeration wishes={wishesResult.data ?? []} />
      <MediaManagement initialPhotos={photos} initialVideos={videos} />
    </div>
  );
}
