export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading page</span>
      <div className="space-y-3">
        <div className="h-3 w-20 animate-pulse rounded-full bg-ink-200 dark:bg-ink-700" />
        <div className="h-8 w-52 animate-pulse rounded-lg bg-ink-200 dark:bg-ink-700" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-ink-100 dark:bg-ink-800" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="h-24 animate-pulse rounded-2xl border border-ink-200/60 bg-white/60 dark:border-ink-800 dark:bg-ink-900/60" />
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="h-80 animate-pulse rounded-2xl border border-ink-200/60 bg-white/60 dark:border-ink-800 dark:bg-ink-900/60" />
        <div className="h-56 animate-pulse rounded-2xl border border-ink-200/60 bg-white/60 dark:border-ink-800 dark:bg-ink-900/60" />
      </div>
    </div>
  );
}
