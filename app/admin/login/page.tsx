import Link from "next/link";
import { AdminLoginForm } from "@/app/admin/login/login-form";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const configured = isSupabaseConfigured();

  return (
    <section className="flex min-h-screen items-center justify-center px-5 py-16">
      <div className="w-full max-w-md rounded-3xl border border-gold/30 bg-midnight/90 p-7 shadow-2xl sm:p-9">
        <Link
          href="/"
          className="mb-7 inline-block text-xs uppercase tracking-widest text-gold hover:text-lightgold"
        >
          ← Back to invitation
        </Link>
        <p className="mb-2 font-serif text-sm uppercase tracking-widest text-gold">
          Private Area
        </p>
        <h1 className="mb-7 font-serif text-3xl text-gold-gradient">
          Wedding Content Admin
        </h1>
        {configured ? (
          <AdminLoginForm />
        ) : (
          <p role="alert" className="rounded-xl border border-rose-300/20 p-4 text-sm text-rose-200">
            Supabase is not configured. Add the required environment variables
            and database schema before signing in.
          </p>
        )}
        {error === "unauthorized" && (
          <p className="mt-4 text-sm text-rose-200">
            This account does not have guestbook administrator access.
          </p>
        )}
      </div>
    </section>
  );
}
