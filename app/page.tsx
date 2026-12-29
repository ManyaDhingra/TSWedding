import { Events } from "@/components/events";
import { Footer } from "@/components/footer";
import { Gallery } from "@/components/gallery";
import { Highlights } from "@/components/highlights";
import { Hero } from "@/components/hero";
import { Navbar } from "@/components/navbar";
import { OurStory } from "@/components/our-story";
import { Coordinators } from "@/components/coordinators";
import { Venue } from "@/components/venue";
import { Wishes } from "@/components/wishes";
import {
  getPublishedPhotoById,
  getPublishedPhotos,
  getPublishedVideos,
} from "@/lib/gallery";
import { getLatestWishes } from "@/lib/wishes";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const guestbookReady = isSupabaseConfigured();
  const [
    { wishes, error: wishesError },
    { photos, error: photosError },
    { videos, error: videosError },
    { photo: ourStoryPhoto },
    { photo: heroPhoto },
  ] = await Promise.all([
    getLatestWishes(),
    getPublishedPhotos(),
    getPublishedVideos(),
    getPublishedPhotoById(
      "e28b5275-8f68-48b7-a6fb-a313d390481d",
      "WhatsApp Image 2026-12-06 at 7.39.49 PM.jpeg",
    ),
    getPublishedPhotoById(
      "e90d0b09-6921-4677-99e1-f98f70da01a0",
      "DSC_8536.JPG",
    ),
  ]);
  const heroImage = photos[0]?.preview_url ?? "";
  const heroBackgroundImage = heroPhoto?.preview_url ?? "";
  const storyImage = ourStoryPhoto?.preview_url ?? "";

  return (
    <>
      <Navbar />
      <main>
        <Hero heroImage={heroBackgroundImage} />
        <OurStory storyImage={storyImage} />
        <Events />
        <Venue />
        <Coordinators />
        <Highlights
          videos={videos}
          loadError={videosError}
          posterUrl={heroImage}
        />
        <Gallery photos={photos} loadError={photosError} />
        <Wishes
          initialWishes={wishes}
          loadError={wishesError}
          guestbookReady={guestbookReady}
        />
      </main>
      <Footer />
    </>
  );
}
