"use client";

import { useState } from "react";
import { deleteWish, moderateWish } from "@/app/actions/admin";
import type { Wish, WishStatus } from "@/types/wishes";

const filters: Array<{ value: "all" | WishStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function WishModeration({ wishes }: { wishes: Wish[] }) {
  const [filter, setFilter] = useState<"all" | WishStatus>("pending");
  const visibleWishes =
    filter === "all" ? wishes : wishes.filter((wish) => wish.status === filter);

  return (
    <section aria-labelledby="wishes-heading">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="wishes-heading" className="font-serif text-xl text-cream">
            Submitted Blessings
          </h2>
          <p className="mt-1 text-sm text-cream/50">
            Review wishes before making them public.
          </p>
        </div>
        <span className="text-sm text-gold">{wishes.length} total</span>
      </div>
      <div className="mb-5 flex flex-wrap gap-2" aria-label="Filter wishes">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
            className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
              filter === item.value
                ? "border-gold/60 bg-gold/10 text-lightgold"
                : "border-gold/20 text-cream/60 hover:border-gold/40"
            }`}
          >
            {item.label} {item.value !== "all" && `(${wishes.filter((wish) => wish.status === item.value).length})`}
          </button>
        ))}
      </div>

      {visibleWishes.length ? (
        <ul className="space-y-4">
          {visibleWishes.map((wish) => (
            <li
              key={wish.id}
              className="flex flex-col gap-5 rounded-2xl border border-gold/20 bg-midnight/70 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6"
            >
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="font-serif text-lg text-lightgold">{wish.guest_name}</h3>
                  {wish.relation && (
                    <span className="text-xs text-gold/70">{wish.relation}</span>
                  )}
                  <span className="rounded-full border border-gold/20 px-2 py-1 text-[10px] uppercase tracking-wider text-gold">
                    {wish.status}
                  </span>
                  <time dateTime={wish.created_at} className="text-xs text-cream/40">
                    {formatDate(wish.created_at)}
                  </time>
                </div>
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-cream/80">
                  {wish.message}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                {wish.status !== "approved" && (
                  <form action={moderateWish}>
                    <input type="hidden" name="wish_id" value={wish.id} />
                    <input type="hidden" name="status" value="approved" />
                    <button
                      type="submit"
                      className="rounded-full border border-emerald-300/30 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-emerald-200 transition hover:bg-emerald-300/10"
                    >
                      Approve
                    </button>
                  </form>
                )}
                {wish.status !== "rejected" && (
                  <form action={moderateWish}>
                    <input type="hidden" name="wish_id" value={wish.id} />
                    <input type="hidden" name="status" value="rejected" />
                    <button
                      type="submit"
                      className="rounded-full border border-amber-300/30 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-amber-100 transition hover:bg-amber-300/10"
                    >
                      Reject
                    </button>
                  </form>
                )}
                <form action={deleteWish}>
                  <input type="hidden" name="wish_id" value={wish.id} />
                  <button
                    type="submit"
                    className="rounded-full border border-rose-300/30 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-rose-200 transition hover:bg-rose-300/10"
                  >
                    Delete
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-gold/20 bg-midnight/60 px-6 py-12 text-center text-cream/60">
          {filter === "pending"
            ? "There are no wishes awaiting moderation."
            : `There are no ${filter === "all" ? "" : `${filter} `}wishes yet.`}
        </p>
      )}
    </section>
  );
}
