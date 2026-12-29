"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { createWish } from "@/app/actions/wishes";
import { SectionHeading } from "@/components/section-heading";
import type { Wish, WishActionState } from "@/types/wishes";

const emptyState: WishActionState = { status: "idle", message: "" };

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export function Wishes({
  initialWishes,
  loadError,
  guestbookReady,
}: {
  initialWishes: Wish[];
  loadError: boolean;
  guestbookReady: boolean;
}) {
  const [state, formAction, pending] = useActionState(createWish, emptyState);
  const [duplicateWarning, setDuplicateWarning] = useState("");
  const reduceMotion = useReducedMotion();
  const form = useRef<HTMLFormElement>(null);
  const startedAt = useRef<HTMLInputElement>(null);
  const lastSubmittedRef = useRef<string>("");
  const pendingSignatureRef = useRef<string>("");
  const wishes = initialWishes;

  function startFormTimer() {
    if (startedAt.current && !startedAt.current.value) {
      startedAt.current.value = String(Date.now());
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    if (pending || !guestbookReady) {
      event.preventDefault();
      return;
    }

    const data = new FormData(event.currentTarget);
    const guestName = String(data.get("guest_name") ?? "").trim().toLowerCase();
    const message = String(data.get("message") ?? "").trim().toLowerCase();
    const signature = `${guestName}::${message}`;

    if (signature && signature === lastSubmittedRef.current) {
      event.preventDefault();
      setDuplicateWarning(
        "Your blessing has already been submitted. Please edit your message before sending another.",
      );
      return;
    }

    setDuplicateWarning("");
    pendingSignatureRef.current = signature;
  }

  useEffect(() => {
    if (startedAt.current) startedAt.current.value = String(Date.now());
  }, []);

  useEffect(() => {
    if (state.status !== "success") return;
    if (pendingSignatureRef.current) {
      lastSubmittedRef.current = pendingSignatureRef.current;
    }
    setDuplicateWarning("");
    form.current?.reset();
    if (startedAt.current) startedAt.current.value = String(Date.now());
  }, [state.status]);

  const statusMessage =
    duplicateWarning ||
    state.message ||
    (!guestbookReady
      ? "The guestbook is being prepared. Please check back soon."
      : "");
  const isError = Boolean(duplicateWarning) || state.status === "error";
  const isSuccess = !duplicateWarning && state.status === "success";

  return (
    <section id="blessings" className="royal-section royal-section--night royal-section--ornate scroll-mt-20 text-cream">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <SectionHeading eyebrow="Shower Your Love" title="Blessings & Wishes" />
        <form
          ref={form}
          action={formAction}
          onSubmit={handleFormSubmit}
          onFocusCapture={startFormTimer}
          onInput={() => {
            if (duplicateWarning) setDuplicateWarning("");
          }}
          className="royal-panel mb-12 space-y-6 rounded-3xl border border-gold/30 p-6 shadow-2xl sm:p-8"
        >
          <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
            <label htmlFor="website">Leave this field empty</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>
          <input ref={startedAt} type="hidden" name="started_at" />
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="guest_name"
                className="mb-2 block font-cinzel text-[10px] font-semibold uppercase tracking-[0.12em] text-lightgold"
              >
                Your Name <span aria-hidden="true">*</span>
              </label>
              <input
                id="guest_name"
                name="guest_name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                autoComplete="name"
                placeholder="e.g., Uncle Rajesh / Priya"
                onFocus={startFormTimer}
                className="form-input"
              />
            </div>
            <div>
              <label
                htmlFor="relation"
                className="mb-2 block font-cinzel text-[10px] font-semibold uppercase tracking-[0.12em] text-lightgold"
              >
                Relation / Note
              </label>
              <input
                id="relation"
                name="relation"
                type="text"
                maxLength={80}
                placeholder="e.g., Friend / Cousin / Family"
                onFocus={startFormTimer}
                className="form-input"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="message"
              className="mb-2 block font-cinzel text-[10px] font-semibold uppercase tracking-[0.12em] text-lightgold"
            >
              Your Blessing / Warm Wish <span aria-hidden="true">*</span>
            </label>
            <textarea
              id="message"
              name="message"
              rows={4}
              required
              minLength={10}
              maxLength={1000}
              placeholder="Write your heartfelt message for Tanya & Shubham..."
              onFocus={startFormTimer}
              className="form-input resize-y"
            />
          </div>
          <div className="text-center">
            <button
              type="submit"
              disabled={pending || !guestbookReady}
              className="royal-button rounded-full bg-gold-gradient px-8 py-3 text-sm font-bold uppercase tracking-wider text-navy shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? "Sending..." : "Send Blessing"}
            </button>
          </div>
          {statusMessage ? (
            <motion.p
              key={statusMessage}
              initial={reduceMotion ? false : { opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduceMotion ? { duration: 0.01 } : { duration: 0.35 }}
              role={isError ? "alert" : "status"}
              aria-live="polite"
              className={`rounded-2xl border px-4 py-3 text-center text-sm ${
                isError
                  ? "border-rose-300/30 bg-rose-300/10 text-rose-200"
                  : isSuccess
                    ? "border-gold/45 bg-gold/10 text-lightgold"
                    : "border-gold/20 bg-navy/60 text-cream/80"
              }`}
            >
              {statusMessage}
            </motion.p>
          ) : (
            <div className="min-h-5" aria-hidden="true" />
          )}
        </form>

        <div className="mb-5 flex items-center justify-between gap-4">
          <h3 className="font-display text-2xl font-semibold text-lightgold">
            Guest Blessings
          </h3>
          <span className="text-xs text-cream/50">
            {wishes.length ? `${wishes.length} message${wishes.length === 1 ? "" : "s"}` : ""}
          </span>
        </div>
        {loadError && (
          <p role="status" className="mb-5 rounded-xl border border-rose-300/20 bg-rose-300/5 p-4 text-sm text-rose-200">
            We couldn&rsquo;t load the latest blessings. Please refresh to try again.
          </p>
        )}
        {wishes.length ? (
          <div className="grid gap-5 md:grid-cols-2">
            {wishes.map((wish) => (
              <article
                key={wish.id}
                className="royal-panel relative rounded-2xl border p-6"
              >
                <span aria-hidden="true" className="absolute right-5 top-3 font-serif text-4xl text-gold/20">
                  &ldquo;
                </span>
                <p className="mb-4 whitespace-pre-wrap break-words pr-6 text-sm italic leading-relaxed text-cream/85">
                  {wish.message}
                </p>
                <p className="font-display text-lg font-semibold text-lightgold">
                  {wish.guest_name}
                </p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <span className="text-xs text-gold/60">
                    {wish.relation || "Well Wisher"}
                  </span>
                  <time
                    dateTime={wish.created_at}
                    className="text-[10px] text-cream/40"
                  >
                    {formatDate(wish.created_at)}
                  </time>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="royal-panel rounded-2xl border px-6 py-10 text-center">
            <p className="font-display text-2xl text-cream/80">
              Be the first to share a blessing.
            </p>
            <p className="mt-2 text-sm text-cream/50">
              Your warm wishes will be treasured here.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
