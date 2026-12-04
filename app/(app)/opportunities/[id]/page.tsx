import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArchiveRestore,
  ArrowLeft,
  ArrowUpRight,
  CalendarClock,
  ExternalLink,
  FileText,
  Gavel,
  Gauge,
  Pencil,
  Rocket,
  Search,
  Trash2,
  Wallet,
} from "lucide-react";
import { getSettingsOrDefaults, requireUser } from "@/lib/auth";
import { getOpportunity } from "@/lib/data/opportunities";
import { getApplicationByOpportunity } from "@/lib/data/applications";
import { getActivityForEntity } from "@/lib/data/activity";
import {
  approveOpportunity,
  dropOpportunity,
  restoreOpportunity,
  setUnderReview,
} from "@/lib/actions/opportunities";
import { EFFORT_ESTIMATES, getCategoryOptions, getStatusLabel, getStatusTone } from "@/lib/constants";
import { formatDate, formatDateTime, formatDeadline, formatMoney, relativeDeadline } from "@/lib/dates";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { cn } from "@/lib/utils";

export const metadata = { title: "Opportunity · Opportunity Hub" };

const TEXT_SECTIONS = [
  { key: "eligibility", label: "Eligibility" },
  { key: "geographic_restrictions", label: "Geographic restrictions" },
  { key: "age_restrictions", label: "Age restrictions" },
  { key: "benefits", label: "Benefits and rewards" },
  { key: "non_cash_benefits", label: "Non-cash benefits" },
  { key: "requirements", label: "Requirements and deliverables" },
  { key: "research_notes", label: "Research notes" },
] as const;

export default async function OpportunityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  const settings = await getSettingsOrDefaults(supabase, user.id);

  const opportunity = await getOpportunity(supabase, user.id, id);
  if (!opportunity) notFound();

  const [application, activity] = await Promise.all([
    getApplicationByOpportunity(supabase, user.id, id),
    getActivityForEntity(supabase, user.id, "opportunity", id, 20),
  ]);

  const archived = Boolean(opportunity.archived_at);
  const deadline = opportunity.deadline_date ? relativeDeadline(opportunity.deadline_date, settings.timezone) : null;
  const effort = EFFORT_ESTIMATES.find((item) => item.value === opportunity.effort_estimate)?.label ?? null;
  const categoryOptions: readonly { value: string; label: string }[] = getCategoryOptions(opportunity.opportunity_type);
  const categoryLabel = categoryOptions.find((option) => option.value === opportunity.category)?.label ?? opportunity.category;
  const canReview = !application && !archived && opportunity.status === "discovered";
  const canApprove = !application && !archived;
  const sections = TEXT_SECTIONS.filter((section) => Boolean(opportunity[section.key]?.trim()));

  const backHref = opportunity.opportunity_type === "product" ? "/products" : "/usman";
  const backLabel = opportunity.opportunity_type === "product" ? "Products & Ventures" : "Personal opportunities";

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-label-large text-on-surface-variant transition-colors hover:text-on-surface"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {backLabel}
      </Link>

      {archived && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/25 bg-warning-container/60 px-4 py-3 text-on-warning-container">
          <p className="text-body-medium">This opportunity is archived. It is hidden from your active lists.</p>
          <form action={restoreOpportunity.bind(null, opportunity.id)}>
            <ConfirmSubmit variant="outline" size="sm" message="Restore this opportunity to your active lists?">
              <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
              Restore
            </ConfirmSubmit>
          </form>
        </div>
      )}

      <header className="flex flex-col gap-5 border-b border-border-subtle pb-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={getStatusTone(opportunity.status, "opportunity")} dot>
              {getStatusLabel(opportunity.status, "opportunity")}
            </Badge>
            <span className="text-label-medium text-on-surface-variant">{categoryLabel}</span>
            <span className="text-on-surface-variant" aria-hidden="true">·</span>
            <span className="text-label-medium text-on-surface-variant">
              {opportunity.opportunity_type === "product"
                ? opportunity.products?.name ?? "Product opportunity"
                : "Personal"}
            </span>
          </div>
          <h1 className="page-title mt-3 text-on-surface">{opportunity.title}</h1>
          {opportunity.organisation && (
            <p className="mt-1.5 text-body-large text-on-surface-variant">{opportunity.organisation}</p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {opportunity.source_url && (
              <Button asChild variant="outline" size="sm">
                <a href={opportunity.source_url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Official source
                </a>
              </Button>
            )}
            {opportunity.application_url && (
              <Button asChild variant="outline" size="sm">
                <a href={opportunity.application_url} target="_blank" rel="noopener noreferrer">
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  Application portal
                </a>
              </Button>
            )}
          </div>
        </div>

        <div className="hidden shrink-0 flex-wrap items-center gap-2 lg:flex">
          <PrimaryActions
            id={opportunity.id}
            applicationId={application?.id ?? null}
            canReview={canReview}
            canApprove={canApprove}
            archived={archived}
          />
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Card>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <Fact icon={<CalendarClock className="h-4 w-4" />} label="Deadline">
                <p className="text-body-medium font-medium text-on-surface">
                  {formatDeadline(opportunity.deadline_date, opportunity.deadline_time, opportunity.deadline_timezone)}
                </p>
                {deadline && (
                  <p
                    className={cn(
                      "mt-0.5 text-body-small",
                      deadline.variant === "overdue" ? "font-medium text-error" : "text-on-surface-variant"
                    )}
                  >
                    {deadline.label}
                  </p>
                )}
              </Fact>
              <Fact icon={<Gavel className="h-4 w-4" />} label="Expected decision">
                <p className="text-body-medium font-medium text-on-surface">
                  {opportunity.expected_decision_date ? formatDate(opportunity.expected_decision_date) : "Not set"}
                </p>
              </Fact>
              <Fact icon={<Wallet className="h-4 w-4" />} label="Cash value">
                <p className="text-body-medium font-medium text-on-surface">
                  {opportunity.cash_value !== null ? formatMoney(opportunity.cash_value, opportunity.currency) : "None listed"}
                </p>
              </Fact>
              <Fact icon={<Gauge className="h-4 w-4" />} label="Estimated effort">
                <p className="text-body-medium font-medium text-on-surface">{effort ?? "Not estimated"}</p>
              </Fact>
              <Fact icon={<Search className="h-4 w-4" />} label="Discovered">
                <p className="text-body-medium font-medium text-on-surface">{formatDate(opportunity.discovery_date)}</p>
              </Fact>
            </CardContent>
          </Card>

          {sections.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
                <FileText className="h-6 w-6 text-on-surface-variant" aria-hidden="true" />
                <p className="text-body-medium text-on-surface-variant">
                  No eligibility, benefit or requirement details recorded yet.
                </p>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/opportunities/${opportunity.id}/edit`}>Add details</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            sections.map((section) => (
              <Card key={section.key}>
                <CardHeader>
                  <CardTitle>{section.label}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap text-body-medium leading-6 text-on-surface">
                    {opportunity[section.key]}
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Application</CardTitle>
            </CardHeader>
            <CardContent>
              {application ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-body-medium text-on-surface-variant">Status</span>
                    <Badge tone={getStatusTone(application.status, "application")} dot>
                      {getStatusLabel(application.status, "application")}
                    </Badge>
                  </div>
                  <Button asChild className="w-full">
                    <Link href={`/applications/${application.id}`}>
                      Open application
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              ) : archived ? (
                <p className="text-body-medium text-on-surface-variant">Restore this opportunity to pursue it.</p>
              ) : (
                <div className="space-y-4">
                  <p className="text-body-medium text-on-surface-variant">
                    You are not pursuing this yet. Approving it creates an application you can track through to the outcome.
                  </p>
                  <form action={approveOpportunity.bind(null, opportunity.id)}>
                    <ConfirmSubmit className="w-full" message="Approve to pursue and create an application?" pendingText="Creating…">
                      <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                      Approve to pursue
                    </ConfirmSubmit>
                  </form>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {activity.length === 0 ? (
                <p className="text-body-medium text-on-surface-variant">No activity recorded yet.</p>
              ) : (
                <ol className="relative space-y-4 border-l border-border-subtle pl-5">
                  {activity.map((entry) => (
                    <li key={entry.id} className="relative">
                      <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full border-2 border-primary bg-surface-container-lowest" aria-hidden="true" />
                      <p className="text-body-medium text-on-surface">{entry.summary}</p>
                      <p className="mt-0.5 text-body-small text-on-surface-variant">
                        {formatDateTime(entry.created_at, settings.timezone)}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>

          {!archived && (
            <Card>
              <CardContent className="space-y-3">
                <Button asChild variant="outline" className="w-full">
                  <Link href={`/opportunities/${opportunity.id}/edit`}>
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit details
                  </Link>
                </Button>
                <form action={dropOpportunity.bind(null, opportunity.id)}>
                  <ConfirmSubmit
                    variant="ghost"
                    className="w-full text-error hover:bg-error-container/50 hover:text-error"
                    message="Archive this opportunity? You can restore it later from Archived."
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Archive opportunity
                  </ConfirmSubmit>
                </form>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>

      {/* Mobile action bar, sits above the bottom navigation */}
      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-border-subtle bg-surface-container-lowest/95 px-4 py-2.5 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-md items-center gap-2">
          <PrimaryActions
            id={opportunity.id}
            applicationId={application?.id ?? null}
            canReview={canReview}
            canApprove={canApprove}
            archived={archived}
            compact
          />
        </div>
      </div>
    </div>
  );
}

function Fact({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-tint text-primary" aria-hidden="true">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-label-medium uppercase tracking-wide text-on-surface-variant">{label}</p>
        <div className="mt-1">{children}</div>
      </div>
    </div>
  );
}

function PrimaryActions({
  id,
  applicationId,
  canReview,
  canApprove,
  archived,
  compact = false,
}: {
  id: string;
  applicationId: string | null;
  canReview: boolean;
  canApprove: boolean;
  archived: boolean;
  compact?: boolean;
}) {
  const grow = compact ? "flex-1" : "";
  if (archived) {
    return (
      <form action={restoreOpportunity.bind(null, id)} className={grow}>
        <ConfirmSubmit variant="outline" className="w-full" message="Restore this opportunity to your active lists?">
          <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
          Restore
        </ConfirmSubmit>
      </form>
    );
  }
  return (
    <>
      <Button asChild variant="outline" className={grow}>
        <Link href={`/opportunities/${id}/edit`}>
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          Edit
        </Link>
      </Button>
      {applicationId ? (
        <Button asChild className={grow}>
          <Link href={`/applications/${applicationId}`}>
            Open application
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      ) : (
        <>
          {canReview && (
            <form action={setUnderReview.bind(null, id)} className={grow}>
              <ConfirmSubmit variant="outline" className="w-full" message="Move this opportunity under review?">
                Start review
              </ConfirmSubmit>
            </form>
          )}
          {canApprove && (
            <form action={approveOpportunity.bind(null, id)} className={grow}>
              <ConfirmSubmit className="w-full" message="Approve to pursue and create an application?" pendingText="Creating…">
                <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                Approve
              </ConfirmSubmit>
            </form>
          )}
        </>
      )}
    </>
  );
}
