"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "@/lib/supabase/config";
import type { Database } from "@/types/database";

export function createSupabaseBrowserClient() {
  const { url, apiKey } = getSupabaseConfig();

  if (!url || !apiKey) {
    throw new Error("Supabase is not configured.");
  }

  return createBrowserClient<Database, "public">(url, apiKey);
}
