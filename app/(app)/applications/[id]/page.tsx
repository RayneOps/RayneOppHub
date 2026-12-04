import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  MessageSquare,
  Plus,
  Trash2,
} from "lucide-react";
import { requireUser, getSettingsOrDefaults } from "@/lib/auth";
import { getApplication } from "@/lib/data/applications";
import { getMaterials } from "@/lib/data/materials";
import { getResponses } from "@/lib/data/responses";
import { getActivityForEntity } from "@/lib/data/activity";
import { getTodayInTimeZone, formatDate, formatDateTime, formatTime } from "@/lib/dates";
import { APPLICATION_STATUSES, getStatusLabel, getStatusTone } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { SubmitButton } from "@/components/ui/submit-button";
import { ApplicationForm } from "@/components/applications/application-form";
import { MaterialForm } from "@/components/materials/material-form";
import { ResponseForm } from "@/components/responses/response-form";
import { deleteMaterial } from "@/lib/actions/materials";
import { deleteResponse } from "@/lib/actions/responses";
import { updateApplicationStatusForm } from "@/lib/actions/applications";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-9 w-full rounded-lg border border-ink-300/90 bg-white px-2.5 pr-8 text-[13px] text-ink-800 shadow-[0_1px_1px_rgba(20,20,18,0.02)] outline-none transition-[border-color,box-shadow] focus:border-forest-600 focus:shadow-[0_0_0_3px_rgba(30,92,74,0.08)] dark:border-ink-700 dark:bg-ink-950/40 dark:text-ink-200";

export default async function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  const application = await getApplication(supabase, user.id, id);
  if (!application) notFound();

  const settings = await getSettingsOrDefaults(supabase, user.id);
  const [materials, responses, activity] = await Promise.all([
    getMaterials(supabase, { userId: user.id, applicationId: id }),
    getResponses(supabase, { userId: user.id, applicationId: id }),
    getActivityForEntity(supabase, user.id, "application", id),
  ]);
  const today = getTodayInTimeZone(settings.timezone);
  const completedMaterials = materials.filter((material) => material.status === "ready" || material.status === "submitted").length;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/applications"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-500 transition-colors hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Applications
        </Link>
        {application.opportunities && (
          <Button asChild variant="outline" size="sm">
            <Link href={`/opportunities/${application.opportunities.id}`}>
              View opportunity <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        )}
      </div>

      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="eyebrow flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-forest-500" aria-hidden="true" />
            Application workspace
          </span>
          <Badge tone={getStatusTone(application.status, "application")} dot>
            {getStatusLabel(application.status, "application")}
          </Badge>
        </div>
        <h1 className="page-title max-w-3xl text-balance text-ink-900 dark:text-ink-100">
          {application.opportunities?.title || "Application"}
        </h1>
        <p className="text-[13px] text-ink-500 dark:text-ink-400">
          {application.opportunities?.organisation || "No organisation"}
          {application.reference_number ? ` · Ref ${application.reference_number}` : ""}
        </p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Application details</CardTitle>
            </CardHeader>
            <CardContent>
              <ApplicationForm application={application} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-ink-400" aria-hidden="true" />
                  Materials
                  <span className="rounded-md bg-ink-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-500 dark:bg-ink-800 dark:text-ink-400">
                    {materials.length}
                  </span>
                </CardTitle>
                <p className="mt-0.5 text-[11px] text-ink-500 dark:text-ink-400">
                  {completedMaterials} of {materials.length} ready or submitted
                </p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-50 text-forest-600 ring-1 ring-inset ring-forest-600/10 dark:bg-forest-900/40 dark:text-forest-300">
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {materials.length === 0 ? (
                <p className="rounded-xl border border-dashed border-ink-200 px-4 py-6 text-center text-[13px] text-ink-500 dark:border-ink-700 dark:text-ink-400">
                  No materials tracked yet. Add essays, references, transcripts, or forms below.
                </p>
              ) : (
                <ul className="divide-y divide-ink-100 dark:divide-ink-800" role="list">
                  {materials.map((material) => (
                    <li key={material.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <Link
                          href={`/materials/${material.id}`}
                          className="text-[13px] font-medium text-ink-900 hover:text-forest-700 hover:underline dark:text-ink-100 dark:hover:text-forest-300"
                        >
                          {material.name}
                        </Link>
                        {material.description && (
                          <p className="mt-0.5 line-clamp-2 text-[11px] leading-5 text-ink-500 dark:text-ink-400">{material.description}</p>
                        )}
                        {material.file_reference && (
                          <p className="mt-0.5 break-all font-mono text-[10px] text-ink-400 dark:text-ink-500">{material.file_reference}</p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <Badge tone={getStatusTone(material.status, "material")} size="sm" dot>
                          {getStatusLabel(material.status, "material")}
                        </Badge>
                        <form action={deleteMaterial.bind(null, material.id)}>
                          <ConfirmSubmit
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 px-0"
                            message={`Delete material "${material.name}"?`}
                            aria-label={`Delete ${material.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </ConfirmSubmit>
                        </form>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <details className="group/add rounded-xl border border-ink-200/80 bg-ink-50/40 p-3 dark:border-ink-800 dark:bg-ink-950/30">
                <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[12px] font-medium text-ink-700 dark:text-ink-300">
                  <Plus className="h-3.5 w-3.5 text-forest-600 transition-transform group-open/add:rotate-45 dark:text-forest-300" aria-hidden="true" />
                  Add material
                </summary>
                <div className="mt-4">
                  <MaterialForm applicationId={application.id} />
                </div>
              </details>
            </CardContent>
          </Card>

          <Card id="responses" className="scroll-mt-24">
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-ink-400" aria-hidden="true" />
                  Responses
                  <span className="rounded-md bg-ink-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-500 dark:bg-ink-800 dark:text-ink-400">
                    {responses.length}
                  </span>
                </CardTitle>
                <p className="mt-0.5 text-[11px] text-ink-500 dark:text-ink-400">Record emails and messages manually as they arrive.</p>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {responses.length === 0 ? (
                <p className="rounded-xl border border-dashed border-ink-200 px-4 py-6 text-center text-[13px] text-ink-500 dark:border-ink-700 dark:text-ink-400">
                  No responses recorded yet.
                </p>
              ) : (
                <ul className="space-y-2.5" role="list">
                  {responses.map((response) => (
                    <li key={response.id} id={`response-${response.id}`} className="rounded-xl border border-ink-200/80 bg-white p-3 dark:border-ink-800 dark:bg-ink-950/20">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge tone="violet" size="sm">
                            {response.response_type.replaceAll("_", " ")}
                          </Badge>
                          <span className="text-[10px] text-ink-400 dark:text-ink-500">{formatDate(response.received_date)}</span>
                        </div>
                        <form action={deleteResponse.bind(null, response.id)}>
                          <ConfirmSubmit
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 px-0"
                            message="Delete this recorded response?"
                            aria-label="Delete response"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </ConfirmSubmit>
                        </form>
                      </div>
                      <p className="mt-2 text-[13px] font-medium text-ink-900 dark:text-ink-100">{response.summary}</p>
                      {response.message_text && (
                        <p className="mt-1 whitespace-pre-wrap text-[12px] leading-5 text-ink-600 dark:text-ink-300">{response.message_text}</p>
                      )}
                      {(response.next_action || response.next_action_due) && (
                        <p className="mt-2 rounded-md bg-amber-50 px-2 py-1 text-[10px] text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">
                          Next action: {response.next_action || "—"}
                          {response.next_action_due ? ` (due ${formatDate(response.next_action_due)})` : ""}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              <details className="group/add rounded-xl border border-ink-200/80 bg-ink-50/40 p-3 dark:border-ink-800 dark:bg-ink-950/30">
                <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[12px] font-medium text-ink-700 dark:text-ink-300">
                  <Plus className="h-3.5 w-3.5 text-forest-600 transition-transform group-open/add:rotate-45 dark:text-forest-300" aria-hidden="true" />
                  Record response
                </summary>
                <div className="mt-4">
                  <ResponseForm applicationId={application.id} today={today} />
                </div>
              </details>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-ink-400" aria-hidden="true" />
                Activity
              </CardTitle>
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
                <CheckCircle2 className="h-4 w-4 text-ink-400" aria-hidden="true" />
                Quick status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form action={updateApplicationStatusForm} className="space-y-3">
                <input type="hidden" name="id" value={application.id} />
                <label htmlFor="quick-status" className="sr-only">
                  Application status
                </label>
                <select id="quick-status" name="status" defaultValue={application.status} className={fieldClass}>
                  {APPLICATION_STATUSES.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
                <SubmitButton size="sm" className="w-full" pendingText="Updating...">
                  Update status
                </SubmitButton>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-ink-400" aria-hidden="true" />
                Key dates
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <DateRow label="Submitted" value={application.submission_date ? formatDate(application.submission_date) : "Not submitted"} />
              <DateRow label="Follow-up" value={application.follow_up_date ? formatDate(application.follow_up_date) : "None"} />
              <DateRow
                label="Expected decision"
                value={application.expected_decision_date ? formatDate(application.expected_decision_date) : "None"}
              />
              <DateRow
                label="Interview"
                value={
                  application.interview_date
                    ? `${formatDate(application.interview_date)}${application.interview_time ? ` at ${formatTime(application.interview_time)}` : ""}`
                    : "None"
                }
              />
            </CardContent>
          </Card>

          {application.opportunities && (
            <Card>
              <CardContent className="space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">Linked opportunity</p>
                <p className="text-[13px] font-medium leading-5 text-ink-900 dark:text-ink-100">{application.opportunities.title}</p>
                <p className="text-[11px] text-ink-500 dark:text-ink-400">{application.opportunities.organisation || "No organisation"}</p>
                <Button asChild variant="outline" size="sm" className="mt-1 w-full">
                  <Link href={`/opportunities/${application.opportunities.id}`}>
                    Open opportunity <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}

function DateRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-ink-100 pb-3 last:border-0 last:pb-0 dark:border-ink-800">
      <span className="text-[11px] text-ink-500 dark:text-ink-400">{label}</span>
      <span className="text-right text-[12px] font-medium text-ink-800 dark:text-ink-200">{value}</span>
    </div>
  );
}
