"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Columns3, Gavel, List } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getStatusLabel, getStatusTone } from "@/lib/constants";
import { formatDate, relativeDeadline } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { ApplicationWithOpportunity } from "@/lib/data/applications";

interface ApplicationsViewProps {
  items: ApplicationWithOpportunity[];
  timezone: string;
}

const columns = [
  {
    key: "preparing",
    label: "Preparing",
    description: "Getting ready to submit",
    statuses: ["preparing"],
    dot: "bg-indigo-500",
  },
  {
    key: "submitted",
    label: "Submitted",
    description: "Sent and acknowledged",
    statuses: ["submitted", "acknowledged"],
    dot: "bg-violet-500",
  },
  {
    key: "review",
    label: "In review",
    description: "Waiting on a response",
    statuses: ["awaiting_response", "information_requested"],
    dot: "bg-amber-500",
  },
  {
    key: "interview",
    label: "Interview",
    description: "Conversations underway",
    statuses: ["interview_invited", "shortlisted"],
    dot: "bg-teal-500",
  },
  {
    key: "outcome",
    label: "Outcome",
    description: "Closed applications",
    statuses: ["won", "rejected"],
    dot: "bg-emerald-500",
  },
] as const;

export function ApplicationsView({ items, timezone }: ApplicationsViewProps) {
  const [view, setView] = useState<"board" | "table">("board");

  return (
    <section aria-label="Applications">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-[11px] text-ink-500 dark:text-ink-400">
          {items.length} application{items.length === 1 ? "" : "s"} in this view
        </p>
        <div className="flex rounded-lg border border-ink-200/90 bg-white p-0.5 shadow-[0_1px_1px_rgba(20,20,18,0.03)] dark:border-ink-800 dark:bg-ink-900" role="group" aria-label="Application view">
          <ViewButton active={view === "board"} onClick={() => setView("board")}>
            <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
            Board
          </ViewButton>
          <ViewButton active={view === "table"} onClick={() => setView("table")}>
            <List className="h-3.5 w-3.5" aria-hidden="true" />
            Table
          </ViewButton>
        </div>
      </div>

      {view === "board" ? (
        <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
          <div className="grid min-w-[980px] grid-cols-5 gap-3 lg:min-w-0">
            {columns.map((column) => {
              const columnItems = items.filter((item) => (column.statuses as readonly string[]).includes(item.status));
              return (
                <div key={column.key} className="min-w-0 rounded-2xl border border-ink-200/80 bg-ink-50/50 p-2.5 dark:border-ink-800 dark:bg-ink-900/40">
                  <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", column.dot)} aria-hidden="true" />
                      <h2 className="truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-600 dark:text-ink-300">
                        {column.label}
                      </h2>
                    </div>
                    <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] text-ink-500 ring-1 ring-inset ring-ink-200/70 dark:bg-ink-800 dark:text-ink-400 dark:ring-ink-700">
                      {columnItems.length}
                    </span>
                  </div>
                  <p className="mb-3 px-1 text-[10px] text-ink-400 dark:text-ink-500">{column.description}</p>
                  <div className="space-y-2">
                    {columnItems.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-ink-200 bg-white/40 px-3 py-8 text-center text-[11px] text-ink-400 dark:border-ink-700 dark:bg-ink-900/30 dark:text-ink-500">
                        Nothing here
                      </div>
                    ) : (
                      columnItems.map((application) => (
                        <ApplicationCard key={application.id} application={application} timezone={timezone} />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-ink-200/90 bg-white shadow-[0_1px_2px_rgba(20,20,18,0.03)] dark:border-ink-800 dark:bg-ink-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead>
                <tr className="border-b border-ink-100/90 dark:border-ink-800">
                  <th className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400 dark:text-ink-500">Application</th>
                  <th className="px-3 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400 dark:text-ink-500">Status</th>
                  <th className="px-3 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400 dark:text-ink-500">Submitted</th>
                  <th className="px-3 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400 dark:text-ink-500">Follow-up</th>
                  <th className="px-3 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400 dark:text-ink-500">Decision</th>
                  <th className="px-5 py-3 text-right text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400 dark:text-ink-500">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100/80 dark:divide-ink-800/80">
                {items.map((application) => {
                  const followUp = application.follow_up_date ? relativeDeadline(application.follow_up_date, timezone) : null;
                  const decision = application.expected_decision_date ? relativeDeadline(application.expected_decision_date, timezone) : null;
                  return (
                    <tr key={application.id} className="group transition-colors hover:bg-ink-50/60 dark:hover:bg-ink-800/30">
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/applications/${application.id}`}
                          className="block max-w-[22rem] truncate text-[13px] font-medium text-ink-900 group-hover:text-forest-700 dark:text-ink-100 dark:group-hover:text-forest-300"
                        >
                          {application.opportunities?.title || "Application"}
                        </Link>
                        <p className="mt-0.5 max-w-[22rem] truncate text-[11px] text-ink-500 dark:text-ink-400">
                          {application.opportunities?.organisation || "No organisation"}
                          {application.reference_number ? ` · Ref ${application.reference_number}` : ""}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <Badge tone={getStatusTone(application.status, "application")} size="sm" dot>
                          {getStatusLabel(application.status, "application")}
                        </Badge>
                      </td>
                      <td className="px-3 py-3.5 text-[11px] text-ink-500 dark:text-ink-400">
                        {application.submission_date ? formatDate(application.submission_date) : "—"}
                      </td>
                      <td className="px-3 py-3.5 text-[11px]">
                        {followUp ? (
                          <span className={followUp.variant === "overdue" ? "font-medium text-rose-600 dark:text-rose-400" : "text-ink-600 dark:text-ink-300"}>
                            {followUp.label}
                          </span>
                        ) : (
                          <span className="text-ink-400 dark:text-ink-500">—</span>
                        )}
                      </td>
                      <td className="px-3 py-3.5 text-[11px]">
                        {decision ? (
                          <span className={decision.variant === "overdue" ? "font-medium text-rose-600 dark:text-rose-400" : "text-ink-600 dark:text-ink-300"}>
                            {decision.label}
                          </span>
                        ) : (
                          <span className="text-ink-400 dark:text-ink-500">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/applications/${application.id}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-ink-400 transition-colors hover:bg-forest-50 hover:text-forest-700 dark:text-ink-500 dark:hover:bg-forest-900/40 dark:hover:text-forest-300"
                          aria-label={`Open ${application.opportunities?.title || "application"}`}
                        >
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

function ApplicationCard({ application, timezone }: { application: ApplicationWithOpportunity; timezone: string }) {
  const followUp = application.follow_up_date ? relativeDeadline(application.follow_up_date, timezone) : null;
  const decision = application.expected_decision_date ? relativeDeadline(application.expected_decision_date, timezone) : null;

  return (
    <Link
      href={`/applications/${application.id}`}
      className="group block rounded-xl border border-ink-200/90 bg-white p-3 shadow-[0_1px_1px_rgba(20,20,18,0.02)] transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:border-ink-300 hover:shadow-[0_8px_20px_-14px_rgba(20,20,18,0.35)] dark:border-ink-800 dark:bg-ink-900 dark:hover:border-ink-700"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="line-clamp-2 text-[12px] font-medium leading-5 text-ink-900 group-hover:text-forest-700 dark:text-ink-100 dark:group-hover:text-forest-300">
          {application.opportunities?.title || "Application"}
        </p>
        <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-300 transition-colors group-hover:text-forest-600 dark:text-ink-600 dark:group-hover:text-forest-300" aria-hidden="true" />
      </div>
      <p className="mt-0.5 truncate text-[10px] text-ink-500 dark:text-ink-400">
        {application.opportunities?.organisation || "No organisation"}
      </p>
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <Badge tone={getStatusTone(application.status, "application")} size="sm" dot>
          {getStatusLabel(application.status, "application")}
        </Badge>
        {application.reference_number && (
          <span className="truncate rounded bg-ink-50 px-1.5 py-0.5 font-mono text-[9px] text-ink-500 dark:bg-ink-800 dark:text-ink-400">
            {application.reference_number}
          </span>
        )}
      </div>
      <div className="mt-2.5 space-y-1 border-t border-ink-100 pt-2 dark:border-ink-800">
        {followUp && (
          <p className="flex items-center gap-1 text-[10px] text-ink-500 dark:text-ink-400">
            <CalendarDays className="h-2.5 w-2.5" aria-hidden="true" />
            <span className="truncate">Follow-up {followUp.label.toLowerCase()}</span>
          </p>
        )}
        {decision && (
          <p className="flex items-center gap-1 text-[10px] text-ink-500 dark:text-ink-400">
            <Gavel className="h-2.5 w-2.5" aria-hidden="true" />
            <span className="truncate">Decision {decision.label.toLowerCase()}</span>
          </p>
        )}
        {!followUp && !decision && <p className="text-[10px] text-ink-400 dark:text-ink-500">No dates set</p>}
      </div>
    </Link>
  );
}

function ViewButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-medium transition-colors",
        active
          ? "bg-ink-900 text-white shadow-sm dark:bg-ink-100 dark:text-ink-900"
          : "text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-100"
      )}
    >
      {children}
    </button>
  );
}
