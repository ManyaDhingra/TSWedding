"use server";

import { createSupabasePublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import type { WishActionState } from "@/types/wishes";

export async function createWish(
  _previousState: WishActionState,
  formData: FormData,
): Promise<WishActionState> {
  const guestName = String(formData.get("guest_name") ?? "").trim();
  const relation = String(formData.get("relation") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const honeypot = String(formData.get("website") ?? "").trim();
  const startedAt = Number(formData.get("started_at"));
  const elapsed = Date.now() - startedAt;

  if (honeypot) {
    return { status: "error", message: "We could not submit this message." };
  }

  if (
    !Number.isSafeInteger(startedAt) ||
    elapsed < 2500 ||
    elapsed > 7_200_000
  ) {
    return {
      status: "error",
      message: "Please review your message and try submitting it again.",
    };
  }

  if (
    guestName.length < 2 ||
    guestName.length > 80 ||
    relation.length > 80 ||
    message.length < 10 ||
    message.length > 1000
  ) {
    return {
      status: "error",
      message:
        "Please enter a name (2–80 characters) and a blessing (10–1,000 characters).",
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message: "The guestbook is temporarily unavailable. Please try again later.",
    };
  }

  const { error } = await createSupabasePublicClient()
    .from("wishes")
    .insert({
      guest_name: guestName,
      relation: relation || null,
      message,
      status: "pending",
    });

  if (error) {
    console.error("Could not save wedding wish:", {
      code: error.code,
      message: error.message,
    });

    if (error.code === "42501") {
      return {
        status: "error",
        message:
          "Guest submissions are blocked by the wishes table security policy. Please contact the website administrator.",
      };
    }

    if (error.code === "23514") {
      return {
        status: "error",
        message:
          "The database rejected the name or blessing. Please check the length requirements and try again.",
      };
    }

    if (
      error.code === "42P01" ||
      error.code === "PGRST204" ||
      error.code === "PGRST205"
    ) {
      return {
        status: "error",
        message:
          "The guestbook is not fully configured yet. Please contact the website administrator.",
      };
    }

    return {
      status: "error",
      message: "Your blessing could not be saved. Please try again.",
    };
  }

  return {
    status: "success",
    message:
      "Thank you! Your blessing has been received and will appear after it is approved.",
  };
}
