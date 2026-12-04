import Link from "next/link";
import { requireUser, getSettingsOrDefaults } from "@/lib/auth";
import { getDashboardData } from "@/lib/data/dashboard";
import { getDismissedKeys } from "@/lib/data/notifications";
import { getProducts } from "@/lib/data/products";
import { buildNotifications, getDueTodayNotifications } from "@/lib/notifications";
import { formatDateLong } from "@/lib/dates";
import { DashboardCards } from "./dashboard-cards";
import { DashboardTable } from "./dashboard-table";
import { DailyBrief } from "./daily-brief";
import { QuickAdd } from "./quick-add";
import { BrowserNotificationBridge } from "@/components/notifications/browser-notification-bridge";
import { Button } from "@/components/ui/button";
import { MaterialIcon } from "@/components/ui/material-icon";

export default async function DashboardPage() {
  const { supabase, user } = await requireUser();
  const settings = await getSettingsOrDefaults(supabase, user.id);

  const [data, dismissedKeys, products] = await Promise.all([
    getDashboardData(supabase, user.id, settings),
    getDismissedKeys(supabase, user.id),
    getProducts(supabase, user.id),
  ]);

  const notifications = buildNotifications({
    opportunities: data.opportunities,
    applications: data.applications,
    reminders: data.reminders,
    responses: data.responses,
    settings,
    dismissedKeys,
    today: data.today,
  });

  const dueToday = getDueTodayNotifications(notifications);
  const greeting = getGreeting(settings.timezone);
  const firstName = settings.display_name?.split(" ")[0] || user.email?.split("@")[0] || "there";

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-body text-body-small text-on-surface-variant flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
            Command centre · {formatDateLong(data.today)}
          </p>
          <h1 className="font-headline text-headline-medium text-on-surface mt-2">
            {greeting}, {firstName}.
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-body text-body-small text-on-surface-variant">
            <span>Here is what matters across your opportunity pipeline today.</span>
            <span className="hidden text-on-surface-variant sm:inline">·</span>
            <Link href="/calendar" className="inline-flex items-center gap-1 font-label text-label-medium text-primary hover:underline">
              <MaterialIcon name="calendar_today" size="sm" aria-hidden="true" />
              {settings.timezone}
            </Link>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <QuickAdd products={products.map((product) => ({ id: product.id, name: product.name }))} />
          <Button asChild className="hidden sm:inline-flex">
            <Link href="/opportunities/new">
              <MaterialIcon name="add" size="sm" className="mr-1.5" aria-hidden="true" />
              Add opportunity
            </Link>
          </Button>
        </div>
      </header>

      <BrowserNotificationBridge
        enabled={settings.browser_notifications}
        notifications={dueToday}
        storageKey={`opportunity-hub-notified-${data.today}`}
      />

      <DailyBrief dueToday={dueToday} notifications={notifications} settings={settings} today={data.today} />

      <DashboardCards
        activeCount={data.activeOpportunitiesCount}
        activeApplicationsCount={data.activeApplicationsCount}
        applicationStatusCounts={data.applicationStatusCounts}
        outcomes={data.outcomes}
        upcomingDeadlines={data.upcomingDeadlines}
        followUpsDue={data.followUpsDue}
        newDiscoveries={data.newDiscoveries}
        timezone={settings.timezone}
      />

      <div className="flex items-center justify-between gap-3 pt-1">
        <p className="font-label text-label-small uppercase tracking-wide text-on-surface-variant">Workspace pulse</p>
        <Link
          href="/opportunities"
          className="inline-flex items-center gap-1 font-label text-label-small text-on-surface-variant transition-colors hover:text-primary"
        >
          Explore pipeline
          <MaterialIcon name="arrow_upward" size="sm" aria-hidden="true" />
        </Link>
      </div>

      <DashboardTable
        recentActivity={data.recentActivity}
        opportunities={data.opportunities}
        timezone={settings.timezone}
      />
    </div>
  );
}

function getGreeting(timezone: string) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: timezone })
      .format(new Date())
      .replace(/\D/g, "")
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}