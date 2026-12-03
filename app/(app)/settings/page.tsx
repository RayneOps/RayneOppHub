import { Bell, ShieldCheck, SlidersHorizontal, UserRound } from "lucide-react";
import { requireUser, getSettingsOrDefaults } from "@/lib/auth";
import { isAllowlistConfigured } from "@/lib/env";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { SettingsForm } from "@/components/settings/settings-form";
import { NotificationPermissionToggle } from "@/components/settings/notification-permission";

export const metadata = { title: "Settings · Opportunity Hub" };

export default async function SettingsPage() {
  const { supabase, user } = await requireUser();
  const settings = await getSettingsOrDefaults(supabase, user.id);
  const allowlisted = isAllowlistConfigured();
  const initial = (settings.display_name || user.email || "?").slice(0, 1).toUpperCase();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Private workspace preferences, stored only for your account."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserRound className="h-4 w-4 text-ink-400" aria-hidden="true" />
            Account
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-700 text-sm font-semibold text-white dark:bg-forest-500 dark:text-forest-950">
                {initial}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-ink-900 dark:text-ink-100">
                  {settings.display_name || "Private workspace"}
                </p>
                <p className="truncate text-[11px] text-ink-500 dark:text-ink-400">{user.email}</p>
              </div>
            </div>
            <Badge tone={allowlisted ? "emerald" : "rose"} dot>
              {allowlisted ? "Allowlisted access" : "Sign-in locked"}
            </Badge>
          </div>
          <div className="mt-4 flex items-start gap-2 rounded-lg bg-ink-50/70 px-3 py-2.5 text-[11px] leading-5 text-ink-500 dark:bg-ink-950/30 dark:text-ink-400">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-400" aria-hidden="true" />
            Accounts are managed in Supabase. This app does not expose registration. Apply migrations before first sign-in.
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-ink-400" aria-hidden="true" />
            Preferences
          </CardTitle>
        </CardHeader>
        <CardContent>
          <SettingsForm settings={settings} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-ink-400" aria-hidden="true" />
            Browser notifications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <NotificationPermissionToggle />
        </CardContent>
      </Card>
    </div>
  );
}
