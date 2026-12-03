import { AlertTriangle, KeyRound, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { isAllowlistConfigured, isSupabaseConfigured } from "@/lib/env";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in · Opportunity Hub" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : "/";
  const configured = isSupabaseConfigured();
  const allowlistConfigured = isAllowlistConfigured();

  if (!configured || !allowlistConfigured) {
    return (
      <Card>
        <CardContent className="p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-600/10 dark:bg-amber-900/30 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-[20px] font-semibold tracking-[-0.03em] text-ink-900 dark:text-ink-100">Workspace not configured</h1>
          <p className="mt-2 text-[13px] leading-6 text-ink-500 dark:text-ink-400">
            Sign-in is disabled until the server environment is configured. This is intentional and fail-closed.
          </p>
          <div className="mt-5 space-y-4 text-[12px] leading-5 text-ink-600 dark:text-ink-300">
            {!configured && (
              <div className="rounded-lg border border-ink-200/90 bg-ink-50/60 p-3 dark:border-ink-800 dark:bg-ink-950/30">
                <p className="font-medium text-ink-900 dark:text-ink-100">Missing Supabase credentials</p>
                <p className="mt-1">Set these variables in <code className="font-mono text-[11px]">.env.local</code>:</p>
                <ul className="mt-2 space-y-1 font-mono text-[10px] text-ink-500 dark:text-ink-400">
                  <li>NEXT_PUBLIC_SUPABASE_URL</li>
                  <li>NEXT_PUBLIC_SUPABASE_ANON_KEY</li>
                </ul>
              </div>
            )}
            {!allowlistConfigured && (
              <div className="rounded-lg border border-ink-200/90 bg-ink-50/60 p-3 dark:border-ink-800 dark:bg-ink-950/30">
                <p className="font-medium text-ink-900 dark:text-ink-100">Missing user allowlist</p>
                <p className="mt-1">
                  Set <code className="font-mono text-[11px]">ALLOWED_USER_EMAILS</code> to a comma-separated list of the accounts permitted to use this private workspace.
                </p>
              </div>
            )}
            <p className="text-[11px] text-ink-400 dark:text-ink-500">
              See <code className="font-mono">.env.example</code> and the README. Apply the migrations in <code className="font-mono">supabase/migrations/</code> before signing in.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-forest-700 ring-1 ring-inset ring-forest-700/10 dark:bg-forest-900/40 dark:text-forest-300 dark:ring-forest-300/10">
          <KeyRound className="h-4 w-4" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-[26px] font-semibold tracking-[-0.035em] text-ink-950 dark:text-ink-50">Welcome back</h1>
        <p className="mt-1.5 text-[13px] leading-6 text-ink-500 dark:text-ink-400">
          Sign in with the email and password created in your Supabase project.
        </p>
      </div>
      <Card>
        <CardContent className="p-5">
          <LoginForm next={next} />
        </CardContent>
      </Card>
      <p className="flex items-start gap-2 px-1 text-[11px] leading-5 text-ink-400 dark:text-ink-500">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        This is a private workspace. Registration is disabled and only allowlisted accounts can enter.
      </p>
    </div>
  );
}
