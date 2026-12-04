"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Columns3, Gavel, List, MessageSquarePlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { APPLICATION_STATUSES, getStatusLabel, getStatusTone } from "@/lib/constants";
import { updateApplicationStatusForm } from "@/lib/actions/applications";
import { formatDate, relativeDeadline } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { ApplicationWithOpportunity } from "@/lib/data/applications";

interface ApplicationsViewProps {
  items: ApplicationWithOpportunity[];
  timezone: string;
}

const columns = [
  { key: "preparing", label: "Preparing", description: "Getting ready to submit", statuses: ["preparing"], dot: "bg-primary" },
  { key: "submitted", label: "Submitted", description: "Sent and acknowledged", statuses: ["submitted", "acknowledged"], dot: "bg-primary-container" },
  { key: "review", label: "In review", description: "Waiting on a response", statuses: ["awaiting_response", "information_requested"], dot: "bg-warning" },
  { key: "interview", label: "Interview", description: "Conversations underway", statuses: ["interview_invited", "shortlisted"], dot: "bg-info" },
  { key: "outcome", label: "Outcome", description: "Closed applications", statuses: ["won", "rejected"], dot: "bg-success" },
] as const;

type StageKey = "all" | (typeof columns)[number]["key"];

export function ApplicationsView({ items, timezone }: ApplicationsViewProps) {
  const [view, setView] = useState<"board" | "table">("board");
  const [stage, setStage] = useState<StageKey>("all");

  const inColumn = (column: (typeof columns)[number]) =>
    items.filter((item) => (column.statuses as readonly string[]).includes(item.status));
  const stageItems =
    stage === "all" ? items : inColumn(columns.find((column) => column.key === stage) ?? columns[0]);

  return (
    <section aria-label="Applications" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-body-small text-on-surface-variant">
          {items.length} application{items.length === 1 ? "" : "s"} in this view
        </p>
        <div
          className="hidden rounded-lg border border-outline-variant bg-surface-container-lowest p-0.5 md:flex"
          role="group"
          aria-label="Application view"
        >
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

      {items.length === 0 && (
        <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-12 text-center">
          <p className="font-headline text-title-small text-on-surface">No applications yet</p>
          <p className="mx-auto mt-1 max-w-sm text-body-medium text-on-surface-variant">
            Approve an opportunity to pursue it and an application is created here for you to track.
          </p>
          <Link href="/opportunities" className="mt-4 inline-flex text-label-large text-primary hover:underline">
            Go to opportunities
          </Link>
        </div>
      )}

      {items.length > 0 && (
        <>
          {/* Mobile: stage switcher + cards */}
          <div className="md:hidden">
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 scrollbar-hide" role="tablist" aria-label="Application stage">
              <StageChip active={stage === "all"} onClick={() => setStage("all")} count={items.length}>
                All
              </StageChip>
              {columns.map((column) => (
                <StageChip
                  key={column.key}
                  active={stage === column.key}
                  onClick={() => setStage(column.key)}
                  count={inColumn(column).length}
                >
                  {column.label}
                </StageChip>
              ))}
            </div>
            <ul className="mt-2 space-y-3" role="list">
              {stageItems.length === 0 ? (
                <li className="rounded-xl border border-dashed border-outline-variant px-4 py-10 text-center text-body-medium text-on-surface-variant">
                  Nothing in this stage.
                </li>
              ) : (
                stageItems.map((application) => (
                  <li key={application.id}>
                    <ApplicationCard application={application} timezone={timezone} />
                  </li>
                ))
              )}
            </ul>
          </div>

          {/* Desktop: board or table */}
          <div className="hidden md:block">
            {view === "board" ? (
              <div className="overflow-x-auto pb-2">
                <div className="grid min-w-[1040px] grid-cols-5 gap-3 xl:min-w-0">
                  {columns.map((column) => {
                    const columnItems = inColumn(column);
                    return (
                      <div key={column.key} className="min-w-0 rounded-xl border border-border-subtle bg-surface-container-low/70 p-2.5">
                        <div className="mb-1 flex items-center justify-between gap-2 px-1">
                          <div className="flex min-w-0 items-center gap-2">
                            <span className={cn("h-2 w-2 shrink-0 rounded-full", column.dot)} aria-hidden="true" />
                            <h2 className="truncate text-label-medium uppercase tracking-wider text-on-surface">{column.label}</h2>
                          </div>
                          <span className="rounded-md bg-surface-container-lowest px-1.5 py-0.5 font-mono text-mono-sm text-on-surface-variant ring-1 ring-inset ring-border-subtle">
                            {columnItems.length}
                          </span>
                        </div>
                        <p className="mb-3 px-1 text-label-small text-on-surface-variant">{column.description}</p>
                        <div className="space-y-2">
                          {columnItems.length === 0 ? (
                            <div className="rounded-lg border border-dashed border-outline-variant bg-surface-container-lowest/50 px-3 py-8 text-center text-body-small text-on-surface-variant">
                              Nothing here
                            </div>
                          ) : (
                            columnItems.map((application) => (
                              <ApplicationCard key={application.id} application={application} timezone={timezone} compact />
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <ApplicationsTable items={items} timezone={timezone} />
            )}
          </div>
        </>
      )}
    </section>
  );
}

function ApplicationsTable({ items, timezone }: ApplicationsViewProps) {
  const head = "px-3 py-3 text-left text-label-small uppercase tracking-wider text-on-surface-variant";
  return (
    <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface-container-lowest shadow-[0_1px_2px_rgba(18,20,23,0.04)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead>
            <tr className="border-b border-border-subtle bg-surface-container-low/60">
              <th className={cn(head, "px-5")}>Application</th>
              <th className={head}>Status</th>
              <th className={head}>Submitted</th>
              <th className={head}>Follow-up</th>
              <th className={head}>Decision</th>
              <th className={cn(head, "px-5 text-right")}>Open</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {items.map((application) => {
              const followUp = application.follow_up_date ? relativeDeadline(application.follow_up_date, timezone) : null;
              const decision = application.expected_decision_date ? relativeDeadline(application.expected_decision_date, timezone) : null;
              return (
                <tr key={application.id} className="group transition-colors hover:bg-primary-tint/40">
                  <td className="px-5 py-3.5">
                    <Link
                      href={`/applications/${application.id}`}
                      className="block max-w-[22rem] truncate text-body-medium font-medium text-on-surface group-hover:text-primary"
                    >
                      {application.opportunities?.title || "Application"}
                    </Link>
                    <p className="mt-0.5 max-w-[22rem] truncate text-body-small text-on-surface-variant">
                      {application.opportunities?.organisation || "No organisation"}
                      {application.reference_number ? ` · Ref ${application.reference_number}` : ""}
                    </p>
                  </td>
                  <td className="px-3 py-3.5">
                    <Badge tone={getStatusTone(application.status, "application")} size="sm" dot>
                      {getStatusLabel(application.status, "application")}
                    </Badge>
                  </td>
                  <td className="px-3 py-3.5 text-body-small text-on-surface-variant">
                    {application.submission_date ? formatDate(application.submission_date) : "—"}
                  </td>
                  <td className="px-3 py-3.5 text-body-small">
                    {followUp ? (
                      <span className={followUp.variant === "overdue" ? "font-medium text-error" : "text-on-surface"}>{followUp.label}</span>
                    ) : (
                      <span className="text-on-surface-variant">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3.5 text-body-small">
                    {decision ? (
                      <span className={decision.variant === "overdue" ? "font-medium text-error" : "text-on-surface"}>{decision.label}</span>
                    ) : (
                      <span className="text-on-surface-variant">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Link
                      href={`/applications/${application.id}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-primary-fixed hover:text-primary"
                      aria-label={`Open ${application.opportunities?.title || "application"}`}
                    >
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ApplicationCard({
  application,
  timezone,
  compact = false,
}: {
  application: ApplicationWithOpportunity;
  timezone: string;
  compact?: boolean;
}) {
  const followUp = application.follow_up_date ? relativeDeadline(application.follow_up_date, timezone) : null;
  const decision = application.expected_decision_date ? relativeDeadline(application.expected_decision_date, timezone) : null;
  const followUpOverdue = followUp?.variant === "overdue";

  return (
    <article className="card-lift rounded-xl border border-border-subtle bg-surface-container-lowest p-3.5 shadow-[0_1px_2px_rgba(18,20,23,0.04)]">
      <Link href={`/applications/${application.id}`} className="group block">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 font-headline text-title-small text-on-surface group-hover:text-primary">
            {application.opportunities?.title || "Application"}
          </h3>
          <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-outline transition-colors group-hover:text-primary" aria-hidden="true" />
        </div>
        <p className="mt-0.5 truncate text-body-small text-on-surface-variant">
          {application.opportunities?.organisation || "No organisation"}
        </p>
      </Link>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <Badge tone={getStatusTone(application.status, "application")} size="sm" dot>
          {getStatusLabel(application.status, "application")}
        </Badge>
        {application.reference_number && (
          <span className="truncate rounded bg-surface-container-low px-1.5 py-0.5 font-mono text-mono-sm text-on-surface-variant">
            {application.reference_number}
          </span>
        )}
      </div>

      <div className="mt-3 space-y-1 border-t border-border-subtle pt-2.5">
        {followUp && (
          <p className={cn("flex items-center gap-1.5 text-body-small", followUpOverdue ? "font-medium text-error" : "text-on-surface-variant")}>
            <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Follow-up {followUp.label.toLowerCase()}</span>
          </p>
        )}
        {decision && (
          <p className="flex items-center gap-1.5 text-body-small text-on-surface-variant">
            <Gavel className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Decision {decision.label.toLowerCase()}</span>
          </p>
        )}
        {!followUp && !decision && <p className="text-body-small text-on-surface-variant">No dates set</p>}
      </div>

      <div className={cn("mt-3 flex items-center gap-2", compact && "flex-wrap")}>
        <Link
          href={`/applications/${application.id}#responses`}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-outline-variant px-3 text-label-large text-on-surface transition-colors hover:border-primary/40 hover:bg-primary-tint/60"
        >
          <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
          Log reply
        </Link>
        <details className="group/move relative">
          <summary className="inline-flex h-9 cursor-pointer list-none items-center rounded-lg px-3 text-label-large text-primary transition-colors marker:hidden hover:bg-primary-tint/60 [&::-webkit-details-marker]:hidden">
            Move status
          </summary>
          <form
            action={updateApplicationStatusForm}
            className="absolute left-0 z-10 mt-1 w-56 space-y-2 rounded-xl border border-border-subtle bg-surface-container-lowest p-3 shadow-[0_8px_24px_rgba(18,20,23,0.14)]"
          >
            <input type="hidden" name="id" value={application.id} />
            <label htmlFor={`status-${application.id}`} className="sr-only">
              New status
            </label>
            <select
              id={`status-${application.id}`}
              name="status"
              defaultValue={application.status}
              className="h-10 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-2.5 text-body-medium text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              {APPLICATION_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
            <ConfirmSubmit size="sm" className="h-9 w-full" message="Move this application to the selected status?" pendingText="Moving…">
              Confirm move
            </ConfirmSubmit>
          </form>
        </details>
      </div>
    </article>
  );
}

function StageChip({
  active,
  onClick,
  count,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-label-large transition-colors",
        active
          ? "border-primary bg-primary text-on-primary"
          : "border-outline-variant bg-surface-container-lowest text-on-surface-variant"
      )}
    >
      {children}
      <span
        className={cn(
          "rounded-full px-1.5 text-label-small",
          active ? "bg-white/20 text-on-primary" : "bg-surface-container-low text-on-surface-variant"
        )}
      >
        {count}
      </span>
    </button>
  );
}

function ViewButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-label-large transition-colors",
        active ? "bg-primary-fixed text-on-primary-fixed" : "text-on-surface-variant hover:text-on-surface"
      )}
    >
      {children}
    </button>
  );
}
