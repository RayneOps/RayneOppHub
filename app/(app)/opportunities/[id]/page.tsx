import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Archive,
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Layers,
  Pencil,
  RotateCcw,
  Sparkles,
  Trash2,
  UserCheck,
  Wallet,
} from "lucide-react";
import { requireUser, getSettingsOrDefaults } from "@/lib/auth";
import { getOpportunity } from "@/lib/data/opportunities";
import { getApplicationByOpportunity } from "@/lib/data/applications";
import { getActivityForEntity } from "@/lib/data/activity";
import { getStatusLabel, getStatusTone } from "@/lib/constants";
import { formatDate, formatDateTime, formatDeadline, formatMoney, relativeDeadline } from "@/lib/dates";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  approveOpportunity,
  dropOpportunity,
  permanentlyDeleteOpportunity,
  restoreOpportunity,
  setUnderReview,
} from "@/lib/actions/opportunities";
import { cn } from "@/lib/utils";

export default async function OpportunityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  const settings = await getSettingsOrDefaults(supabase, user.id);
  const opportunity = await getOpportunity(supabase, user.id, id);
  if (!opportunity) notFound();

  const [application, activity] = await Promise.all([
    getApplicationByOpportunity(supabase, user.id, id),
    getActivityForEntity(supabase, user.id, "opportunity", id),
  ]);

  const isArchived = Boolean(opportunity.archived_at);
  const isTerminal = ["won", "rejected", "dropped"].includes(opportunity.status);
  const deadline = opportunity.deadline_date
    ? formatDeadline(opportunity.deadline_date, opportunity.deadline_time, opportunity.deadline_timezone)
    : "No deadline";
  const relative = opportunity.deadline_date
    ? relativeDeadline(opportunity.deadline_date, settings.timezone)
    : null;
  const hasDetails =
    opportunity.eligibility ||
    opportunity.requirements ||
    opportunity.benefits ||
    opportunity.non_cash_benefits ||
    opportunity.geographic_restrictions ||
    opportunity.age_restrictions ||
    opportunity.research_notes;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={isArchived ? "/archived" : "/opportunities"}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-500 transition-colors hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {isArchived ? "Archived" : "Opportunities"}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {!isArchived && (
            <Button asChild variant="outline" size="sm">
              <Link href={`/opportunities/${opportunity.id}/edit`}>
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </Link>
            </Button>
          )}
          {!isArchived && !isTerminal && (
            <form action={dropOpportunity.bind(null, opportunity.id)}>
              <ConfirmSubmit variant="outline" size="sm" message="Archive this opportunity? You can restore it later.">
                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                Archive
              </ConfirmSubmit>
            </form>
          )}
          {isArchived && (
            <>
              <form action={restoreOpportunity.bind(null, opportunity.id)}>
                <SubmitButton variant="outline" size="sm">
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Restore
                </SubmitButton>
              </form>
              <form action={permanentlyDeleteOpportunity.bind(null, opportunity.id)}>
                <ConfirmSubmit
                  variant="destructive"
                  size="sm"
                  message="Permanently delete this opportunity and everything linked to it? This cannot be undone."
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete forever
                </ConfirmSubmit>
              </form>
            </>
          )}
        </div>
      </div>

      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="eyebrow flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-forest-500" aria-hidden="true" />
            {opportunity.opportunity_type} opportunity
          </span>
          <Badge tone={getStatusTone(opportunity.status)} dot>
            {getStatusLabel(opportunity.status)}
          </Badge>
          {isArchived && <Badge tone="stone">Archived</Badge>}
        </div>
        <h1 className="page-title max-w-3xl text-balance text-ink-900 dark:text-ink-100">{opportunity.title}</h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-500 dark:text-ink-400">
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            {opportunity.organisation || "No organisation"}
          </span>
          <span className="text-ink-300 dark:text-ink-600">·</span>
          <span className="inline-flex items-center gap-1.5 capitalize">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            {opportunity.category.replaceAll("_", " ")}
          </span>
          <span className="text-ink-300 dark:text-ink-600">·</span>
          <span>Discovered {formatDate(opportunity.discovery_date)}</span>
        </div>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
        <div className="space-y-5">
          {!isArchived && (application || (!isTerminal && opportunity.status === "discovered") || (!application && !isTerminal)) && (
            <Card className="overflow-hidden border-forest-200/80 dark:border-forest-800/70">
              <div className="flex flex-col gap-3 bg-forest-50/70 p-4 sm:flex-row sm:items-center sm:justify-between dark:bg-forest-900/20">
                <div>
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-forest-700 dark:text-forest-300">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Next action
                  </p>
                  <p className="mt-1 text-[13px] text-ink-600 dark:text-ink-300">
                    {application
                      ? "This opportunity already has an application. Continue the work there."
                      : "Move this forward when you are ready to pursue it."}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {opportunity.status === "discovered" && (
                    <form action={setUnderReview.bind(null, opportunity.id)}>
                      <SubmitButton variant="outline" size="sm">
                        <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                        Under review
                      </SubmitButton>
                    </form>
                  )}
                  {!application && !isTerminal && (
                    <form action={approveOpportunity.bind(null, opportunity.id)}>
                      <SubmitButton size="sm">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Approve to pursue
                      </SubmitButton>
                    </form>
                  )}
                  {application && (
                    <Button asChild size="sm">
                      <Link href={`/applications/${application.id}`}>
                        <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Open application
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <Field label="Eligibility" value={opportunity.eligibility} />
              <Field label="Requirements" value={opportunity.requirements} />
              <Field label="Benefits" value={opportunity.benefits} />
              <Field label="Non-cash benefits" value={opportunity.non_cash_benefits} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Geographic restrictions" value={opportunity.geographic_restrictions} />
                <Field label="Age restrictions" value={opportunity.age_restrictions} />
              </div>
              <Field label="Research notes" value={opportunity.research_notes} />
              {!hasDetails && (
                <p className="rounded-xl border border-dashed border-ink-200 px-4 py-6 text-center text-[13px] text-ink-500 dark:border-ink-700 dark:text-ink-400">
                  No additional details recorded yet. Use Edit to add eligibility, requirements, and benefits.
                </p>
              )}
              {(opportunity.source_url || opportunity.application_url) && (
                <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-ink-100 pt-4 dark:border-ink-800">
                  {opportunity.source_url && <ExternalLinkItem href={opportunity.source_url} label="Source" />}
                  {opportunity.application_url && <ExternalLinkItem href={opportunity.application_url} label="Application page" />}
                </div>
              )}
            </CardContent>
          </Card>

          {application && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Application</CardTitle>
                <Badge tone={getStatusTone(application.status, "application")} size="sm" dot>
                  {getStatusLabel(application.status, "application")}
                </Badge>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[13px] text-ink-500 dark:text-ink-400">
                  Track materials, responses, dates, and outcomes in the application workspace.
                </p>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/applications/${application.id}`}>
                    Open application <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {activity.length === 0 ? (
                <p className="text-[13px] text-ink-500 dark:text-ink-400">No activity recorded yet.</p>
              ) : (
                <ol className="relative" role="list">
                  <span className="absolute bottom-2 left-[3px] top-2 w-px bg-ink-100 dark:bg-ink-800" aria-hidden="true" />
                  {activity.map((entry, index) => (
                    <li key={entry.id} className="relative flex gap-4 pb-4 last:pb-0">
                      <span
                        className={cn(
                          "relative z-10 mt-1.5 h-[7px] w-[7px] shrink-0 rounded-full ring-4 ring-white dark:ring-ink-900",
                          index === 0 ? "bg-forest-500" : "bg-ink-300 dark:bg-ink-600"
                        )}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-[13px] leading-5 text-ink-800 dark:text-ink-200">{entry.summary}</p>
                        <p className="mt-0.5 text-[11px] text-ink-400 dark:text-ink-500">
                          {formatDateTime(entry.created_at, settings.timezone)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-ink-400" aria-hidden="true" />
                Deadline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[13px] font-medium leading-6 text-ink-900 dark:text-ink-100">{deadline}</p>
              {relative ? (
                <div
                  className={cn(
                    "mt-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset",
                    relative.variant === "overdue"
                      ? "bg-rose-50 text-rose-700 ring-rose-600/10 dark:bg-rose-900/30 dark:text-rose-300"
                      : relative.variant === "today" || relative.variant === "tomorrow"
                        ? "bg-amber-50 text-amber-700 ring-amber-600/10 dark:bg-amber-900/30 dark:text-amber-300"
                        : "bg-ink-50 text-ink-600 ring-ink-200/60 dark:bg-ink-800 dark:text-ink-300"
                  )}
                >
                  {relative.label}
                </div>
              ) : (
                <p className="mt-2 text-[11px] text-ink-400 dark:text-ink-500">No deadline set</p>
              )}
              {opportunity.expected_decision_date && (
                <div className="mt-4 border-t border-ink-100 pt-3 dark:border-ink-800">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">Expected decision</p>
                  <p className="mt-1 text-[13px] text-ink-700 dark:text-ink-300">{formatDate(opportunity.expected_decision_date)}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-ink-400" aria-hidden="true" />
                Value & effort
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-ink-500 dark:text-ink-400">Cash value</span>
                <span className="text-[13px] font-medium text-ink-900 dark:text-ink-100">
                  {formatMoney(opportunity.cash_value, opportunity.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-ink-500 dark:text-ink-400">Effort</span>
                <span className="text-[13px] font-medium capitalize text-ink-900 dark:text-ink-100">
                  {opportunity.effort_estimate || "Not set"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-ink-100 pt-3 dark:border-ink-800">
                <span className="text-[11px] text-ink-500 dark:text-ink-400">Discovered</span>
                <span className="text-[13px] text-ink-700 dark:text-ink-300">{formatDate(opportunity.discovery_date)}</span>
              </div>
            </CardContent>
          </Card>

          {!isArchived && !application && !isTerminal && (
            <Card>
              <CardContent className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">Ready to pursue?</p>
                <p className="text-xs leading-5 text-ink-500 dark:text-ink-400">
                  Approving creates an application so you can track materials, responses, and outcomes.
                </p>
                <form action={approveOpportunity.bind(null, opportunity.id)} className="pt-1">
                  <SubmitButton className="w-full" size="sm">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Approve to pursue
                  </SubmitButton>
                </form>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div>
      <h3 className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">{label}</h3>
      <p className="mt-1 whitespace-pre-wrap text-[13px] leading-6 text-ink-700 dark:text-ink-300">{value}</p>
    </div>
  );
}

function ExternalLinkItem({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-forest-700 hover:underline dark:text-forest-300"
    >
      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </a>
  );
}
