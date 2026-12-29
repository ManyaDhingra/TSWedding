import "server-only";

import type { Wish } from "@/types/wishes";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { createSupabasePublicClient } from "@/lib/supabase/public";

export async function getLatestWishes(): Promise<{
  wishes: Wish[];
  error: boolean;
}> {
  if (!isSupabaseConfigured()) return { wishes: [], error: false };

  const { data, error } = await createSupabasePublicClient()
    .from("wishes")
    .select("id, guest_name, relation, message, status, created_at")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(50)
    .overrideTypes<Wish[], { merge: false }>();

  if (error) {
    console.error("Could not load wedding wishes:", error.message);
    return { wishes: [], error: true };
  }

  return { wishes: data ?? [], error: false };
}
