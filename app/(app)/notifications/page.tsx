import Link from "next/link";
import {
  Bell,
  BellOff,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Gavel,
  Mail,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { requireUser, getSettingsOrDefaults } from "@/lib/auth";
import { getDashboardData } from "@/lib/data/dashboard";
import { getDismissedKeys } from "@/lib/data/notifications";
import { buildNotifications, type NotificationItem } from "@/lib/notifications";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { dismissNotificationAction, restoreNotificationAction } from "@/lib/actions/notifications";
import { formatDate } from "@/lib/dates";

export const metadata = { title: "Notifications · Opportunity Hub" };

const GROUP_ORDER = ["Reminders", "Deadlines", "Follow-ups", "Decisions", "Responses", "Preparation", "New Discoveries"];

const GROUP_ICONS: Record<string, React.ReactNode> = {
  Reminders: <Bell className="h-3.5 w-3.5" aria-hidden="true" />,
  Deadlines: <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />,
  "Follow-ups": <Send className="h-3.5 w-3.5" aria-hidden="true" />,
  Decisions: <Gavel className="h-3.5 w-3.5" aria-hidden="true" />,
  Responses: <Mail className="h-3.5 w-3.5" aria-hidden="true" />,
  Preparation: <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />,
  "New Discoveries": <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />,
};

export default async function NotificationsPage() {
  const { supabase, user } = await requireUser();
  const settings = await getSettingsOrDefaults(supabase, user.id);
  const [data, dismissedKeys] = await Promise.all([
    getDashboardData(supabase, user.id, settings),
    getDismissedKeys(supabase, user.id),
  ]);

  const params = {
    opportunities: data.opportunities,
    applications: data.applications,
    reminders: data.reminders,
    responses: data.responses,
    settings,
    today: data.today,
  };
  const all = buildNotifications({ ...params, dismissedKeys: new Set<string>() });
  const visible = buildNotifications({ ...params, dismissedKeys });
  const visibleKeys = new Set(visible.map((item) => item.key));
  const dismissed = all.filter((item) => !visibleKeys.has(item.key));
  const overdue = visible.filter((item) => item.severity === "overdue").length;

  const groups = GROUP_ORDER.map((group) => ({
    group,
    items: visible.filter((item) => item.group === group),
  })).filter((entry) => entry.items.length > 0);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        description="Derived from your deadlines, follow-ups, reminders, and recorded responses. Dismissing hides an item until its date changes."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <NotificationMetric label="Active" value={visible.length} icon={<Bell className="h-4 w-4" />} />
        <NotificationMetric label="Overdue" value={overdue} icon={<CalendarClock className="h-4 w-4" />} tone="danger" />
        <NotificationMetric label="Dismissed" value={dismissed.length} icon={<BellOff className="h-4 w-4" />} tone="muted" />
      </div>

      {visible.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={<CheckCircle2 className="h-5 w-5" />}
              title="You're all caught up"
              description="No active notifications. New deadlines and follow-ups will appear here."
              action={{ label: "Back to dashboard", href: "/" }}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-5">
          {groups.map(({ group, items }) => (
            <section key={group} aria-labelledby={`group-${group}`} className="space-y-2">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <h2 id={`group-${group}`} className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-500 dark:text-ink-400">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-400">
                    {GROUP_ICONS[group]}
                  </span>
                  {group}
                </h2>
                <span className="font-mono text-[10px] text-ink-400 dark:text-ink-500">{items.length}</span>
              </div>
              <Card>
                <CardContent className="divide-y divide-ink-100 p-0 dark:divide-ink-800">
                  {items.map((item) => (
                    <NotificationRow key={item.key} item={item} showRestore={false} />
                  ))}
                </CardContent>
              </Card>
            </section>
          ))}
        </div>
      )}

      {dismissed.length > 0 && (
        <details className="group rounded-xl border border-ink-200/90 bg-white shadow-[0_1px_2px_rgba(20,20,18,0.02)] dark:border-ink-800 dark:bg-ink-900">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3">
            <span className="inline-flex items-center gap-2 text-[13px] font-medium text-ink-700 dark:text-ink-300">
              <BellOff className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
              Dismissed notifications
              <span className="rounded-md bg-ink-100 px-1.5 py-0.5 font-mono text-[10px] text-ink-500 dark:bg-ink-800 dark:text-ink-400">
                {dismissed.length}
              </span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-ink-400 transition-transform group-open:rotate-180 dark:text-ink-500" aria-hidden="true" />
          </summary>
          <ul className="divide-y divide-ink-100 border-t border-ink-100 dark:divide-ink-800 dark:border-ink-800" role="list">
            {dismissed.map((item) => (
              <NotificationRow key={item.key} item={item} showRestore />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function NotificationRow({ item, showRestore }: { item: NotificationItem; showRestore: boolean }) {
  const severity =
    item.severity === "overdue" ? "overdue" : item.severity === "due_soon" ? "due_soon" : "info";
  const accent =
    severity === "overdue"
      ? "bg-rose-500"
      : severity === "due_soon"
        ? "bg-amber-500"
        : "bg-ink-300 dark:bg-ink-600";

  return (
    <li className="relative flex items-start justify-between gap-3 px-4 py-3.5 hover:bg-ink-50/40 dark:hover:bg-ink-800/20">
      <span className={`absolute bottom-3 left-0 top-3 w-[2px] rounded-full ${accent}`} aria-hidden="true" />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={item.href}
            className="text-[13px] font-medium text-ink-900 hover:text-forest-700 hover:underline dark:text-ink-100 dark:hover:text-forest-300"
          >
            {item.title}
          </Link>
          <Badge tone={severity === "overdue" ? "rose" : severity === "due_soon" ? "amber" : "neutral"} size="sm" dot>
            {severity === "overdue" ? "Overdue" : severity === "due_soon" ? "Due soon" : "Info"}
          </Badge>
        </div>
        <p className="mt-1 text-[12px] leading-5 text-ink-600 dark:text-ink-300">{item.description}</p>
        <p className="mt-1 text-[10px] text-ink-400 dark:text-ink-500">{formatDate(item.date)}</p>
      </div>
      {showRestore ? (
        <form action={restoreNotificationAction.bind(null, item.key)} className="shrink-0">
          <SubmitButton variant="ghost" size="sm" className="h-7 w-7 px-0" aria-label={`Restore ${item.title}`}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </SubmitButton>
        </form>
      ) : (
        <form action={dismissNotificationAction.bind(null, item.key)} className="shrink-0">
          <SubmitButton variant="ghost" size="sm" className="h-7 w-7 px-0" aria-label={`Dismiss ${item.title}`}>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </SubmitButton>
        </form>
      )}
    </li>
  );
}

function NotificationMetric({
  label,
  value,
  icon,
  tone = "neutral",
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone?: "neutral" | "danger" | "muted";
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-ink-200/90 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(20,20,18,0.025)] dark:border-ink-800 dark:bg-ink-900">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">{label}</p>
        <p className="mt-1 text-xl font-semibold tracking-tight text-ink-900 tabular-nums dark:text-ink-100">{value}</p>
      </div>
      <span
        className={
          tone === "danger"
            ? "flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-600/10 dark:bg-rose-900/30 dark:text-rose-300"
            : tone === "muted"
              ? "flex h-8 w-8 items-center justify-center rounded-lg bg-ink-50 text-ink-400 ring-1 ring-inset ring-ink-200/70 dark:bg-ink-800 dark:text-ink-500 dark:ring-ink-700"
              : "flex h-8 w-8 items-center justify-center rounded-lg bg-forest-50 text-forest-700 ring-1 ring-inset ring-forest-700/10 dark:bg-forest-900/40 dark:text-forest-300"
        }
      >
        {icon}
      </span>
    </div>
  );
}
