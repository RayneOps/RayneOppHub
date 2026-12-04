import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Clock, Flag, Sparkles, Target, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { getStatusLabel, getStatusTone } from "@/lib/constants";
import { formatDate, relativeDeadline } from "@/lib/dates";
import type { Opportunity } from "@/lib/supabase/types";
import type { ApplicationWithOpportunity } from "@/lib/data/applications";

interface DashboardCardsProps {
  activeCount: number;
  activeApplicationsCount: number;
  applicationStatusCounts: Record<string, number>;
  outcomes: { won: number; rejected: number; dropped: number };
  upcomingDeadlines: Opportunity[];
  followUpsDue: ApplicationWithOpportunity[];
  newDiscoveries: Opportunity[];
  timezone: string;
}

export function DashboardCards({
  activeCount,
  activeApplicationsCount,
  applicationStatusCounts,
  outcomes,
  upcomingDeadlines,
  followUpsDue,
  newDiscoveries,
  timezone,
}: DashboardCardsProps) {
  const totalApplications = Object.values(applicationStatusCounts).reduce((a, b) => a + b, 0);
  const decided = outcomes.won + outcomes.rejected;
  const winRate = decided > 0 ? Math.round((outcomes.won / decided) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Active opportunities"
          value={activeCount}
          note="Currently in flight"
          icon={<Target className="h-[18px] w-[18px]" />}
          iconClass="bg-forest-100 text-forest-700 dark:bg-forest-900/60 dark:text-forest-300"
          href="/opportunities"
        />
        <StatCard
          label="Active applications"
          value={activeApplicationsCount}
          note={`${totalApplications} tracked in total`}
          icon={<Flag className="h-[18px] w-[18px]" />}
          iconClass="bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300"
          href="/applications"
        />
        <StatCard
          label="Upcoming deadlines"
          value={upcomingDeadlines.length}
          note="Across your pipeline"
          icon={<Clock className="h-[18px] w-[18px]" />}
          iconClass="bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-300"
          href="/calendar"
        />
        <StatCard
          label="Follow-ups due"
          value={followUpsDue.length}
          note="Next seven days"
          icon={<AlertTriangle className="h-[18px] w-[18px]" />}
          iconClass="bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-300"
          href="/applications"
          attention={followUpsDue.length > 0}
        />
        <StatCard
          label="Win rate"
          value={`${winRate}%`}
          note={`${outcomes.won} won / ${decided || 0} decided`}
          icon={<TrendingUp className="h-[18px] w-[18px]" />}
          iconClass="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-300"
          href="/applications?status=won"
          progress={winRate}
          className="col-span-2 lg:col-span-1"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Upcoming deadlines"
          icon={<Clock className="h-3.5 w-3.5" aria-hidden="true" />}
          href="/calendar"
          linkLabel="Calendar"
        >
          {upcomingDeadlines.length === 0 ? (
            <EmptyState title="No upcoming deadlines" description="Your pipeline is clear." className="py-7" />
          ) : (
            <ul className="divide-y divide-ink-100 dark:divide-ink-800/70" role="list">
              {upcomingDeadlines.slice(0, 5).map((opp) => {
                const rel = opp.deadline_date ? relativeDeadline(opp.deadline_date, timezone) : null;
                return (
                  <li key={opp.id} className="group/row">
                    <Link
                      href={`/opportunities/${opp.id}`}
                      className="flex items-center gap-3 py-2.5 transition-colors hover:bg-ink-50/70 dark:hover:bg-ink-800/30"
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 shrink-0 rounded-full",
                          rel?.variant === "overdue" ? "bg-rose-500" : rel?.variant === "today" || rel?.variant === "tomorrow" ? "bg-amber-500" : "bg-ink-300 dark:bg-ink-600"
                        )}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-ink-900 group-hover/row:text-forest-700 dark:text-ink-100 dark:group-hover/row:text-forest-300">
                          {opp.title}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-ink-500 dark:text-ink-400">
                          {opp.organisation || "No organisation"}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 text-[11px] font-medium",
                          rel?.variant === "overdue" ? "text-rose-600 dark:text-rose-400" : "text-ink-500 dark:text-ink-400"
                        )}
                      >
                        {rel?.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel
          title="Follow-ups due"
          icon={<Flag className="h-3.5 w-3.5" aria-hidden="true" />}
          href="/applications"
          linkLabel="Applications"
        >
          {followUpsDue.length === 0 ? (
            <EmptyState title="No follow-ups due" description="You are on top of things." className="py-7" />
          ) : (
            <ul className="divide-y divide-ink-100 dark:divide-ink-800/70" role="list">
              {followUpsDue.slice(0, 5).map((app) => (
                <li key={app.id} className="group/row">
                  <Link
                    href={`/applications/${app.id}`}
                    className="flex items-center gap-3 py-2.5 transition-colors hover:bg-ink-50/70 dark:hover:bg-ink-800/30"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-ink-900 group-hover/row:text-forest-700 dark:text-ink-100 dark:group-hover/row:text-forest-300">
                        {app.opportunities?.title || "Application"}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-ink-500 dark:text-ink-400">
                        {app.opportunities?.organisation || "No organisation"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge tone={getStatusTone(app.status, "application")} size="sm" dot>
                        {getStatusLabel(app.status, "application")}
                      </Badge>
                      <span className="text-[11px] text-ink-500 dark:text-ink-400">
                        {app.follow_up_date ? relativeDeadline(app.follow_up_date, timezone).label : "No date"}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="New discoveries"
          icon={<Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
          href="/opportunities?status=discovered"
          linkLabel="Review all"
        >
          {newDiscoveries.length === 0 ? (
            <EmptyState
              title="No new discoveries"
              description="Add opportunities to start building your pipeline."
              action={{ label: "Add opportunity", href: "/opportunities/new" }}
              className="py-7"
            />
          ) : (
            <ul className="divide-y divide-ink-100 dark:divide-ink-800/70" role="list">
              {newDiscoveries.slice(0, 5).map((opp) => (
                <li key={opp.id} className="group/row">
                  <Link
                    href={`/opportunities/${opp.id}`}
                    className="flex items-center gap-3 py-2.5 transition-colors hover:bg-ink-50/70 dark:hover:bg-ink-800/30"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-forest-50 text-forest-600 ring-1 ring-inset ring-forest-600/10 dark:bg-forest-900/40 dark:text-forest-300">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-ink-900 group-hover/row:text-forest-700 dark:text-ink-100 dark:group-hover/row:text-forest-300">
                        {opp.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-ink-500 dark:text-ink-400">
                        {opp.organisation || "No organisation"}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-ink-400 dark:text-ink-500">
                      {formatDate(opp.discovery_date)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  note,
  icon,
  iconClass,
  href,
  attention,
  progress,
  className,
}: {
  label: string;
  value: number | string;
  note: string;
  icon: React.ReactNode;
  iconClass: string;
  href: string;
  attention?: boolean;
  progress?: number;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-ink-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(20,20,18,0.03)] transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:border-ink-300 hover:shadow-[0_10px_30px_-18px_rgba(20,20,18,0.35)] dark:border-ink-800 dark:bg-ink-900 dark:hover:border-ink-700",
        attention && "border-amber-200/90 dark:border-amber-900/60",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-500 dark:text-ink-400">{label}</p>
        <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", iconClass)} aria-hidden="true">
          {icon}
        </span>
      </div>
      <p className="mt-3 text-[1.7rem] font-semibold leading-none tracking-[-0.04em] text-ink-900 dark:text-ink-50">
        {value}
      </p>
      <p className="mt-2 truncate text-[11px] text-ink-500 dark:text-ink-400">{note}</p>
      {typeof progress === "number" && (
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800" aria-hidden="true">
          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} />
        </div>
      )}
      <ArrowUpRight
        className="absolute right-4 bottom-4 h-3.5 w-3.5 translate-y-1 text-ink-300 opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100 dark:text-ink-600"
        aria-hidden="true"
      />
    </Link>
  );
}

function Panel({
  title,
  icon,
  href,
  linkLabel,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  href: string;
  linkLabel: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-ink-200/90 bg-white shadow-[0_1px_2px_rgba(20,20,18,0.03)] dark:border-ink-800 dark:bg-ink-900">
      <div className="flex items-center justify-between gap-3 border-b border-ink-100/90 px-4 py-3 dark:border-ink-800">
        <h2 className="flex items-center gap-2 text-[13px] font-semibold tracking-[-0.01em] text-ink-900 dark:text-ink-100">
          <span className="text-ink-400 dark:text-ink-500">{icon}</span>
          {title}
        </h2>
        <Link
          href={href}
          className="text-[11px] font-medium text-ink-500 transition-colors hover:text-forest-700 dark:text-ink-400 dark:hover:text-forest-300"
        >
          {linkLabel}
        </Link>
      </div>
      <div className="px-4 pb-2">{children}</div>
    </section>
  );
}
