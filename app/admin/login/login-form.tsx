"use client";

import { useActionState } from "react";
import { signInAdmin, type AdminLoginState } from "@/app/actions/admin";

const initialState: AdminLoginState = { message: "" };

export function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(signInAdmin, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-xs font-bold uppercase tracking-wider text-gold"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          maxLength={254}
          required
          className="form-input"
        />
      </div>
      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-xs font-bold uppercase tracking-wider text-gold"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          maxLength={256}
          required
          className="form-input"
        />
      </div>
      <p role="alert" className="min-h-5 text-sm text-rose-300">
        {state.message}
      </p>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-gold-gradient px-6 py-3 text-sm font-bold uppercase tracking-wider text-navy transition hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
