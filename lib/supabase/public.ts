import "server-only";

import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase/config";
import type { Database } from "@/types/database";

export function createSupabasePublicClient() {
  const { url, apiKey } = getSupabaseConfig();

  if (!url || !apiKey) {
    throw new Error("Supabase is not configured.");
  }

  return createClient<Database>(url, apiKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
