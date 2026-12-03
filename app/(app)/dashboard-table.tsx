import Link from "next/link";
import { Activity, ArrowUpRight, Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { getStatusLabel, getStatusTone } from "@/lib/constants";
import { formatDateTime, relativeDeadline } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { ActivityLog, Opportunity } from "@/lib/supabase/types";

interface DashboardTableProps {
  recentActivity: ActivityLog[];
  opportunities: Opportunity[];
  timezone: string;
}

export function DashboardTable({ recentActivity, opportunities, timezone }: DashboardTableProps) {
  const activeOpps = opportunities.filter((o) => !["won", "rejected", "dropped"].includes(o.status));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="overflow-hidden rounded-2xl border border-ink-200/90 bg-white shadow-[0_1px_2px_rgba(20,20,18,0.03)] dark:border-ink-800 dark:bg-ink-900">
        <div className="flex items-center justify-between border-b border-ink-100/90 px-5 py-4 dark:border-ink-800">
          <div>
            <h2 className="section-title flex items-center gap-2 text-ink-900 dark:text-ink-100">
              <span className="text-ink-400 dark:text-ink-500">
                <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              Opportunity pipeline
            </h2>
            <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">Active records, ordered by what matters next.</p>
          </div>
          <Link
            href="/opportunities"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-500 transition-colors hover:text-forest-700 dark:text-ink-400 dark:hover:text-forest-300"
          >
            View all <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
        {activeOpps.length === 0 ? (
          <EmptyState
            title="No opportunities yet"
            description="Start tracking your opportunities."
            action={{ label: "Add opportunity", href: "/opportunities/new" }}
            className="py-10"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-ink-100/80 dark:border-ink-800/80">
                  <th className="px-5 py-2.5 text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400 dark:text-ink-500">
                    Opportunity
                  </th>
                  <th className="hidden px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400 md:table-cell dark:text-ink-500">
                    Deadline
                  </th>
                  <th className="px-5 py-2.5 text-right text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400 dark:text-ink-500">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100/80 dark:divide-ink-800/80">
                {activeOpps.slice(0, 8).map((opp) => {
                  const rel = opp.deadline_date ? relativeDeadline(opp.deadline_date, timezone) : null;
                  return (
                    <tr key={opp.id} className="group transition-colors hover:bg-ink-50/60 dark:hover:bg-ink-800/30">
                      <td className="px-5 py-3">
                        <Link
                          href={`/opportunities/${opp.id}`}
                          className="block max-w-[18rem] truncate text-[13px] font-medium text-ink-900 group-hover:text-forest-700 dark:text-ink-100 dark:group-hover:text-forest-300"
                        >
                          {opp.title}
                        </Link>
                        <p className="mt-0.5 max-w-[18rem] truncate text-[11px] text-ink-500 dark:text-ink-400">
                          {opp.organisation || "No organisation"} · <span className="capitalize">{opp.opportunity_type}</span>
                        </p>
                      </td>
                      <td className="hidden px-3 py-3 md:table-cell">
                        {rel ? (
                          <span
                            className={cn(
                              "text-[11px] font-medium",
                              rel.variant === "overdue" && "text-rose-600 dark:text-rose-400",
                              (rel.variant === "today" || rel.variant === "tomorrow") && "text-amber-600 dark:text-amber-400",
                              rel.variant !== "overdue" && rel.variant !== "today" && rel.variant !== "tomorrow" && "text-ink-500 dark:text-ink-400"
                            )}
                          >
                            {rel.label}
                          </span>
                        ) : (
                          <span className="text-[11px] text-ink-400 dark:text-ink-500">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Badge tone={getStatusTone(opp.status)} size="sm" dot>
                          {getStatusLabel(opp.status)}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-ink-200/90 bg-white shadow-[0_1px_2px_rgba(20,20,18,0.03)] dark:border-ink-800 dark:bg-ink-900">
        <div className="flex items-center justify-between border-b border-ink-100/90 px-5 py-4 dark:border-ink-800">
          <div>
            <h2 className="section-title flex items-center gap-2 text-ink-900 dark:text-ink-100">
              <span className="text-ink-400 dark:text-ink-500">
                <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              Recent activity
            </h2>
            <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">A quiet record of what changed.</p>
          </div>
        </div>
        {recentActivity.length === 0 ? (
          <EmptyState
            title="No recent activity"
            description="Activity will appear here as you use the app."
            className="py-10"
          />
        ) : (
          <ol className="relative px-5 py-4" role="list">
            <span className="absolute bottom-6 left-[27px] top-6 w-px bg-ink-100 dark:bg-ink-800" aria-hidden="true" />
            {recentActivity.slice(0, 8).map((activity, index) => (
              <li key={activity.id} className="relative flex gap-3.5 pb-4 last:pb-0">
                <span
                  className={cn(
                    "relative z-10 mt-1 flex h-2 w-2 shrink-0 rounded-full ring-4 ring-white dark:ring-ink-900",
                    index === 0 ? "bg-forest-500" : "bg-ink-300 dark:bg-ink-600"
                  )}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] leading-5 text-ink-800 dark:text-ink-200">{activity.summary}</p>
                  <p className="mt-0.5 text-[11px] text-ink-400 dark:text-ink-500">
                    {formatDateTime(activity.created_at, timezone)}
                    {activity.entity_type ? ` · ${activity.entity_type}` : ""}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
