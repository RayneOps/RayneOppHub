import type { ReactNode } from "react";
import { AlertTriangle, CalendarClock, FileCheck2, Lock, Search, Send } from "lucide-react";
import { isAllowlistConfigured, isSupabaseConfigured } from "@/lib/env";
import { safeRedirectPath } from "@/lib/redirects";
import { Card, CardContent } from "@/components/ui/card";
import { LoginForm } from "./login-form";

function BrandMark() {
  return (
    <span
      className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary shadow-[0_1px_2px_rgba(45,20,74,0.3),inset_0_1px_0_rgba(255,255,255,0.14)]"
      aria-hidden="true"
    >
      <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
        <rect x="2.25" y="2.25" width="11.5" height="11.5" rx="3" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="8" cy="8" r="2.25" fill="#D2AEFF" />
      </svg>
    </span>
  );
}

const stages = [
  { icon: Search, label: "Discover", caption: "Capture it with the source and deadline", active: false },
  { icon: FileCheck2, label: "Prepare", caption: "Track materials and requirements", active: true },
  { icon: Send, label: "Submit", caption: "Record references and confirmations", active: false },
  { icon: CalendarClock, label: "Follow up", caption: "Never miss a decision date", active: false },
];

function BrandPanel() {
  return (
    <aside aria-hidden="true" className="auth-panel relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:col-span-5 lg:flex xl:p-12">
      <div
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.10) 1px, transparent 1px)", backgroundSize: "24px 24px" }}
      />

      <div className="relative flex items-center justify-between font-mono text-mono-sm text-white/60">
        <span>OPPORTUNITY HUB</span>
        <span>SINGLE-USER</span>
      </div>

      <div className="relative mx-auto w-full max-w-sm">
        <h2 className="font-headline text-headline-small text-balance text-white">
          Every opportunity, from discovery to decision.
        </h2>
        <p className="mt-3 text-body-medium text-white/70">
          Deadlines, applications, materials and follow-ups in one calm, private workspace.
        </p>

        <ol className="relative mt-9 space-y-3">
          <span className="absolute bottom-6 left-[21px] top-6 w-px bg-white/20" />
          {stages.map((stage) => {
            const Icon = stage.icon;
            return (
              <li
                key={stage.label}
                className={`glass-card relative flex items-center gap-3.5 rounded-xl px-3.5 py-3 ${
                  stage.active ? "bg-white/[0.14] ring-1 ring-white/25" : ""
                }`}
              >
                <span
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    stage.active ? "bg-white text-primary" : "bg-white/10 text-white/80"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-label-large text-white">{stage.label}</span>
                  <span className="block truncate text-body-small text-white/60">{stage.caption}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="relative flex items-center justify-between font-mono text-mono-sm text-white/60">
        <span>SUPABASE AUTH</span>
        <span>v1.0 · Private</span>
      </div>
    </aside>
  );
}

function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-surface lg:grid-cols-12">
      <main className="grid-noise relative flex min-h-screen flex-col justify-between px-5 py-8 sm:px-page-margin lg:col-span-7">
        <header className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2.5">
            <BrandMark />
            <span className="font-headline text-title-medium tracking-tight text-on-surface">Opportunity Hub</span>
          </div>
          <span className="hidden items-center gap-1.5 font-mono text-mono-sm text-on-surface-variant sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-primary/60" aria-hidden="true" />
            v1.0 · Private
          </span>
        </header>

        <div className="mx-auto my-auto w-full max-w-md py-10">{children}</div>

        <p className="text-center text-body-small text-on-surface-variant">
          A private workspace for one person. There is no public registration.
        </p>
      </main>
      <BrandPanel />
    </div>
  );
}

function ConfigNotice({ supabaseOk, allowlistOk }: { supabaseOk: boolean; allowlistOk: boolean }) {
  return (
    <Card className="rounded-xl">
      <CardContent className="p-8">
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-warning-container text-warning ring-1 ring-inset ring-warning/15">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        </div>
        <h1 className="font-headline text-headline-small text-on-surface text-balance">Workspace not configured</h1>
        <p className="mt-2 text-body-medium text-on-surface-variant">
          Sign-in is disabled until the server environment is configured. This is intentional and fail-closed.
        </p>
        <div className="mt-5 space-y-3 text-body-small text-on-surface-variant">
          {!supabaseOk && (
            <div className="rounded-lg border border-border-subtle bg-surface-container-low p-3">
              <p className="font-medium text-on-surface">Missing Supabase credentials</p>
              <p className="mt-1">Set these variables in <code className="font-mono">.env.local</code>:</p>
              <ul className="mt-2 space-y-1 font-mono text-mono-sm">
                <li>NEXT_PUBLIC_SUPABASE_URL</li>
                <li>NEXT_PUBLIC_SUPABASE_ANON_KEY</li>
              </ul>
            </div>
          )}
          {!allowlistOk && (
            <div className="rounded-lg border border-border-subtle bg-surface-container-low p-3">
              <p className="font-medium text-on-surface">Missing user allowlist</p>
              <p className="mt-1">
                Set <code className="font-mono">ALLOWED_USER_EMAILS</code> to the accounts permitted to use this workspace.
              </p>
            </div>
          )}
          <p>
            See <code className="font-mono">.env.example</code> and the README. Apply the migrations in{" "}
            <code className="font-mono">supabase/migrations/</code> before signing in.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const next = safeRedirectPath(typeof params.next === "string" ? params.next : "/");
  const supabaseOk = isSupabaseConfigured();
  const allowlistOk = isAllowlistConfigured();

  if (!supabaseOk || !allowlistOk) {
    return (
      <AuthShell>
        <ConfigNotice supabaseOk={supabaseOk} allowlistOk={allowlistOk} />
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <Card className="rounded-xl shadow-[0_1px_2px_rgba(18,20,23,0.04),0_16px_40px_rgba(18,20,23,0.07)]">
        <CardContent className="p-8">
          <div className="mb-7 flex flex-col gap-1.5">
            <h1 className="font-headline text-headline-medium text-balance text-on-surface">Welcome back</h1>
            <p className="text-body-medium text-on-surface-variant">Your opportunities, all in one place.</p>
          </div>

          <LoginForm next={next} />

          <footer className="mt-6 flex items-center justify-center gap-2 border-t border-border-subtle pt-5 text-on-surface-variant">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-label-medium">Private workspace</span>
          </footer>
        </CardContent>
      </Card>
    </AuthShell>
  );
}
