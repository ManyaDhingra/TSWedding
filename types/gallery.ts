export type GalleryPhoto = {
  id: string;
  image_url: string;
  storage_path: string;
  caption: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
};

export type GalleryVideo = {
  id: string;
  video_url: string;
  storage_path: string;
  title: string;
  description: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
};

export type GalleryPhotoWithUrl = GalleryPhoto & {
  preview_url: string;
  expires_at?: number;
};

export type GalleryVideoWithUrl = GalleryVideo & {
  playback_url: string;
  expires_at?: number;
};
