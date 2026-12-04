import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { AppShell } from "@/components/layout/AppShell";
import { FlashBanner } from "./flash-banner";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md rounded-lg border border-warning-container bg-warning-container/50 p-6 text-warning shadow-elevation-1">
          <h1 className="text-title-medium font-semibold">Supabase is not configured</h1>
          <p className="mt-2 text-body-medium">
            Add the required environment variables from <code className="font-mono text-body-small">.env.example</code> and restart the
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
    <AppShell user={{ email: user.email ?? "", name }}>
      <Suspense fallback={null}>
        <FlashBanner />
      </Suspense>
      {children}
    </AppShell>
  );
}