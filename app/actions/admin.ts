"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin";
import type { WishStatus } from "@/types/wishes";

function isWishStatus(value: string): value is WishStatus {
  return value === "pending" || value === "approved" || value === "rejected";
}

export type AdminLoginState = { message: string };

export async function signInAdmin(
  _previousState: AdminLoginState,
  formData: FormData,
): Promise<AdminLoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password || email.length > 254 || password.length > 256) {
    return { message: "Enter a valid email address and password." };
  }

  const supabase = await createSupabaseServerClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    return { message: "Email or password is incorrect." };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    await supabase.auth.signOut();
    return { message: "Could not verify this administrator account." };
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError) {
    console.error("Could not verify wedding content administrator:", adminError.message);
    await supabase.auth.signOut();
    return { message: "Administrator access could not be verified." };
  }

  if (!adminRecord) {
    await supabase.auth.signOut();
    return { message: "This account is not authorized to moderate the guestbook." };
  }

  redirect("/admin");
}

export async function signOutAdmin() {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("Could not sign out guestbook administrator:", error.message);
    throw new Error("Could not sign out. Please try again.");
  }
  redirect("/admin/login");
}

export async function deleteWish(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("wish_id") ?? "");

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      id,
    )
  ) {
    throw new Error("Invalid wish identifier.");
  }

  const { error } = await supabase.from("wishes").delete().eq("id", id);
  if (error) {
    console.error("Could not moderate wedding wish:", error.message);
    throw new Error("Could not remove this wish. Please try again.");
  }

  revalidatePath("/admin");
  revalidatePath("/");
}

export async function moderateWish(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("wish_id") ?? "");
  const status = String(formData.get("status") ?? "");

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      id,
    ) ||
    !isWishStatus(status)
  ) {
    throw new Error("Invalid wish moderation request.");
  }

  const { error } = await supabase
    .from("wishes")
    .update({ status })
    .eq("id", id);

  if (error) {
    console.error("Could not update wedding wish status:", error.message);
    throw new Error("Could not update this wish. Please try again.");
  }

  revalidatePath("/admin");
  revalidatePath("/");
}
