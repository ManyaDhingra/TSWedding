import type { Wish } from "@/types/wishes";
import type { GalleryPhoto, GalleryVideo } from "@/types/gallery";

type AdminUser = {
  user_id: string;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      admin_users: {
        Row: AdminUser;
        Insert: { user_id: string; created_at?: string };
        Update: { user_id?: string; created_at?: string };
        Relationships: [];
      };
      wishes: {
        Row: Wish;
        Insert: {
          id?: string;
          guest_name: string;
          relation?: string | null;
          message: string;
          status?: Wish["status"];
          created_at?: string;
        };
        Update: {
          id?: string;
          guest_name?: string;
          relation?: string | null;
          message?: string;
          status?: Wish["status"];
          created_at?: string;
        };
        Relationships: [];
      };
      gallery_photos: {
        Row: GalleryPhoto;
        Insert: {
          id?: string;
          image_url: string;
          storage_path: string;
          caption?: string | null;
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          image_url?: string;
          storage_path?: string;
          caption?: string | null;
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      gallery_videos: {
        Row: GalleryVideo;
        Insert: {
          id?: string;
          video_url: string;
          storage_path: string;
          title: string;
          description?: string | null;
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          video_url?: string;
          storage_path?: string;
          title?: string;
          description?: string | null;
          display_order?: number;
          is_published?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
