import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { Nav } from "./nav";
import { Topbar } from "./topbar";
import { FlashBanner } from "./flash-banner";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900 shadow-sm dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-100">
          <h1 className="text-lg font-semibold">Supabase is not configured</h1>
          <p className="mt-2 text-sm leading-6">
            Add the required environment variables from <code className="font-mono">.env.example</code> and restart the
            application.
          </p>
        </div>
      </div>
    );
  }

  const { user } = await requireUser();
  const name =
    (typeof user.user_metadata?.full_name === "string" && user.user_metadata.full_name) ||
    user.email?.split("@")[0] ||
    "User";

  return (
    <div className="min-h-screen bg-transparent">
      <Nav email={user.email ?? ""} name={name} />
      <div className="flex min-h-screen flex-col lg:pl-[260px]">
        <Topbar name={name} email={user.email ?? ""} />
        <Suspense fallback={null}>
          <FlashBanner />
        </Suspense>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Suspense fallback={<PageSkeleton />}>
            <div className="animate-rise">{children}</div>
          </Suspense>
        </main>
        <footer className="border-t border-ink-200/60 py-5 dark:border-ink-800/80">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-ink-400 sm:flex-row sm:px-6 lg:px-8 dark:text-ink-500">
            <p>Opportunity Hub &copy; {new Date().getFullYear()}</p>
            <p className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-forest-500/70" aria-hidden="true" />
              Private workspace
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="space-y-3">
        <div className="h-3 w-24 animate-pulse rounded-full bg-ink-200 dark:bg-ink-700" />
        <div className="h-9 w-64 animate-pulse rounded-lg bg-ink-200 dark:bg-ink-700" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-ink-100 dark:bg-ink-800" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl border border-ink-200/60 bg-white/60 dark:border-ink-800 dark:bg-ink-900/60" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-2xl border border-ink-200/60 bg-white/60 dark:border-ink-800 dark:bg-ink-900/60" />
    </div>
  );
}
