export default function Loading() {
  return (
    <main
      className="flex min-h-screen items-center justify-center bg-navy px-5 text-cream"
      role="status"
      aria-live="polite"
    >
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-gold/25 border-t-gold" />
        <p className="font-serif text-sm tracking-wider text-lightgold">
          Preparing Tanya &amp; Shubham&rsquo;s celebration…
        </p>
      </div>
    </main>
  );
}
