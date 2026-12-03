import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight, Check, Clock3, Pencil, Plus, Trash2 } from "lucide-react";
import { requireUser, getSettingsOrDefaults } from "@/lib/auth";
import { getActiveOpportunitiesForCalendar, getOpportunityOptions } from "@/lib/data/opportunities";
import { getApplicationsForCalendar, getApplicationOptions } from "@/lib/data/applications";
import { getReminders } from "@/lib/data/reminders";
import { getMonthName, getTodayInTimeZone, monthGrid } from "@/lib/dates";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { SubmitButton } from "@/components/ui/submit-button";
import { ReminderForm } from "@/components/reminders/reminder-form";
import { completeReminder, deleteReminder, dismissReminder, reopenReminder } from "@/lib/actions/reminders";
import { toParamRecord, type RawSearchParams } from "@/lib/search-params";
import { cn } from "@/lib/utils";

type CalendarEvent = {
  date: string;
  label: string;
  href: string;
  kind: "deadline" | "follow-up" | "decision" | "interview" | "reminder";
  time?: string | null;
};

export const metadata = { title: "Calendar · Opportunity Hub" };

const KIND_STYLES: Record<CalendarEvent["kind"], { dot: string; chip: string; label: string }> = {
  deadline: {
    dot: "bg-rose-500",
    chip: "bg-rose-50 text-rose-700 ring-rose-600/10 dark:bg-rose-900/30 dark:text-rose-300 dark:ring-rose-300/10",
    label: "Deadline",
  },
  "follow-up": {
    dot: "bg-amber-500",
    chip: "bg-amber-50 text-amber-700 ring-amber-600/10 dark:bg-amber-900/30 dark:text-amber-300 dark:ring-amber-300/10",
    label: "Follow-up",
  },
  decision: {
    dot: "bg-violet-500",
    chip: "bg-violet-50 text-violet-700 ring-violet-600/10 dark:bg-violet-900/30 dark:text-violet-300 dark:ring-violet-300/10",
    label: "Decision",
  },
  interview: {
    dot: "bg-teal-500",
    chip: "bg-teal-50 text-teal-700 ring-teal-600/10 dark:bg-teal-900/30 dark:text-teal-300 dark:ring-teal-300/10",
    label: "Interview",
  },
  reminder: {
    dot: "bg-blue-500",
    chip: "bg-blue-50 text-blue-700 ring-blue-600/10 dark:bg-blue-900/30 dark:text-blue-300 dark:ring-blue-300/10",
    label: "Reminder",
  },
};

export default async function CalendarPage({ searchParams }: { searchParams: RawSearchParams }) {
  const { supabase, user } = await requireUser();
  const settings = await getSettingsOrDefaults(supabase, user.id);
  const params = toParamRecord(await searchParams);
  const today = getTodayInTimeZone(settings.timezone);

  const monthParam = /^\d{4}-\d{2}$/.test(params.month ?? "") ? params.month! : today.slice(0, 7);
  const [year, monthNumber] = monthParam.split("-").map(Number);
  const monthIndex = monthNumber - 1;

  const [opportunities, applications, applicationOptions, opportunityOptions, reminders] = await Promise.all([
    getActiveOpportunitiesForCalendar(supabase, user.id),
    getApplicationsForCalendar(supabase, user.id),
    getApplicationOptions(supabase, user.id),
    getOpportunityOptions(supabase, user.id),
    getReminders(supabase, { userId: user.id, includeCompleted: true, includeDismissed: true }),
  ]);

  const events: CalendarEvent[] = [];
  for (const opportunity of opportunities) {
    if (opportunity.deadline_date) {
      events.push({
        date: opportunity.deadline_date,
        label: `Deadline: ${opportunity.title}`,
        href: `/opportunities/${opportunity.id}`,
        kind: "deadline",
        time: opportunity.deadline_time,
      });
    }
  }
  for (const application of applications) {
    const title = application.opportunities?.title || "Application";
    if (application.follow_up_date) {
      events.push({ date: application.follow_up_date, label: `Follow-up: ${title}`, href: `/applications/${application.id}`, kind: "follow-up" });
    }
    if (application.expected_decision_date) {
      events.push({ date: application.expected_decision_date, label: `Decision: ${title}`, href: `/applications/${application.id}`, kind: "decision" });
    }
    if (application.interview_date) {
      events.push({
        date: application.interview_date,
        label: `Interview: ${title}`,
        href: `/applications/${application.id}`,
        kind: "interview",
        time: application.interview_time,
      });
    }
  }
  for (const reminder of reminders) {
    if (!reminder.completed_at && !reminder.dismissed_at) {
      events.push({ date: reminder.due_date, label: `Reminder: ${reminder.title}`, href: "/calendar", kind: "reminder", time: reminder.due_time });
    }
  }

  const eventsByDate = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const list = eventsByDate.get(event.date) ?? [];
    list.push(event);
    eventsByDate.set(event.date, list);
  }

  const grid = monthGrid(year, monthIndex);
  const nextMonth = new Date(Date.UTC(year, monthIndex + 1, 1));
  const prevMonth = new Date(Date.UTC(year, monthIndex - 1, 1));
  const activeReminders = reminders.filter((reminder) => !reminder.completed_at && !reminder.dismissed_at);
  const finishedReminders = reminders.filter((reminder) => reminder.completed_at || reminder.dismissed_at);
  const monthEvents = events.filter((event) => event.date.startsWith(monthParam)).sort((a, b) => a.date.localeCompare(b.date));
  const overdueReminders = activeReminders.filter((reminder) => reminder.due_date < today).length;
  const monthLabel = `${getMonthName(monthIndex)} ${year}`;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Schedule"
        title="Calendar"
        description={`Deadlines, follow-ups, interviews, expected decisions, and reminders in ${settings.timezone}.`}
        actions={
          <Button asChild variant="outline">
            <Link href="#add-reminder">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add reminder
            </Link>
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <CalendarMetric label={`Events in ${getMonthName(monthIndex)}`} value={monthEvents.length} icon={<CalendarDays className="h-4 w-4" />} />
        <CalendarMetric label="Active reminders" value={activeReminders.length} icon={<Clock3 className="h-4 w-4" />} />
        <CalendarMetric
          label="Overdue reminders"
          value={overdueReminders}
          icon={<Clock3 className="h-4 w-4" />}
          tone={overdueReminders > 0 ? "danger" : "neutral"}
        />
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between gap-3 px-4 py-3 sm:px-5">
          <div className="flex items-baseline gap-2">
            <CardTitle className="text-base">{monthLabel}</CardTitle>
            {monthParam === today.slice(0, 7) && (
              <span className="rounded-md bg-forest-50 px-1.5 py-0.5 text-[10px] font-medium text-forest-700 ring-1 ring-inset ring-forest-700/10 dark:bg-forest-900/40 dark:text-forest-300 dark:ring-forest-300/10">
                Current month
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <Button asChild variant="outline" size="sm" className="h-8 w-8 px-0">
              <Link href={`/calendar?month=${prevMonth.toISOString().slice(0, 7)}`} aria-label="Previous month">
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/calendar">Today</Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="h-8 w-8 px-0">
              <Link href={`/calendar?month=${nextMonth.toISOString().slice(0, 7)}`} aria-label="Next month">
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <div className="min-w-[680px]">
            <div className="grid grid-cols-7 border-b border-ink-200 bg-ink-50/50 text-center dark:border-ink-800 dark:bg-ink-950/30">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                <div key={day} className="py-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {grid.flat().map((cell) => {
                const dayEvents = cell.isCurrentMonth ? eventsByDate.get(cell.date) ?? [] : [];
                const isToday = cell.date === today;
                return (
                  <div
                    key={cell.date}
                    className={cn(
                      "min-h-[112px] border-b border-r border-ink-100 p-1.5 last:border-r-0 dark:border-ink-800",
                      cell.isCurrentMonth ? "bg-white dark:bg-ink-900" : "bg-ink-50/50 text-ink-400 dark:bg-ink-950/30",
                      isToday && "bg-forest-50/70 dark:bg-forest-900/20"
                    )}
                  >
                    <div className="mb-1.5 flex items-center justify-between">
                      <span
                        className={cn(
                          "flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono text-[11px] text-ink-500 dark:text-ink-400",
                          isToday && "bg-forest-700 font-semibold text-white dark:bg-forest-500 dark:text-forest-950"
                        )}
                      >
                        {Number(cell.date.slice(8, 10))}
                      </span>
                      {dayEvents.length > 2 && (
                        <span className="text-[9px] font-medium text-ink-400 dark:text-ink-500">+{dayEvents.length - 2}</span>
                      )}
                    </div>
                    <div className="space-y-1">
                      {dayEvents.slice(0, 2).map((event, index) => {
                        const style = KIND_STYLES[event.kind];
                        return (
                          <Link
                            key={`${event.kind}-${index}-${event.label}`}
                            href={event.href}
                            className="flex items-center gap-1 rounded-md px-1 py-0.5 text-[10px] leading-4 text-ink-700 transition-colors hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800"
                            title={event.label}
                          >
                            <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", style.dot)} aria-hidden="true" />
                            <span className="truncate">{event.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-ink-400" aria-hidden="true" />
              {monthLabel} agenda
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {monthEvents.length === 0 ? (
              <EmptyState title="Nothing scheduled" description="No deadlines or events in this month." className="py-10" />
            ) : (
              <ul className="divide-y divide-ink-100 dark:divide-ink-800" role="list">
                {monthEvents.map((event, index) => {
                  const style = KIND_STYLES[event.kind];
                  return (
                    <li key={`${event.date}-${event.kind}-${index}`}>
                      <Link
                        href={event.href}
                        className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-ink-50/60 dark:hover:bg-ink-800/20"
                      >
                        <div className="flex w-9 shrink-0 flex-col items-center rounded-lg border border-ink-200/80 bg-ink-50/60 py-1 dark:border-ink-800 dark:bg-ink-950/30">
                          <span className="text-[9px] font-semibold uppercase text-ink-400 dark:text-ink-500">
                            {new Date(`${event.date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" })}
                          </span>
                          <span className="font-mono text-sm font-semibold tabular-nums text-ink-800 dark:text-ink-200">
                            {event.date.slice(8, 10)}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12px] font-medium text-ink-900 dark:text-ink-100">{event.label}</p>
                          <div className="mt-1 flex items-center gap-1.5">
                            <span className={cn("rounded px-1.5 py-0.5 text-[9px] font-medium ring-1 ring-inset", style.chip)}>
                              {style.label}
                            </span>
                            {event.time && (
                              <span className="font-mono text-[9px] text-ink-400 dark:text-ink-500">{event.time.slice(0, 5)}</span>
                            )}
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card id="add-reminder" className="scroll-mt-24">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-ink-400" aria-hidden="true" />
              Reminders
              {overdueReminders > 0 && (
                <Badge tone="rose" size="sm" dot>
                  {overdueReminders} overdue
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeReminders.length === 0 ? (
              <p className="rounded-xl border border-dashed border-ink-200 px-4 py-6 text-center text-[12px] text-ink-500 dark:border-ink-700 dark:text-ink-400">
                No active reminders. Add one below.
              </p>
            ) : (
              <ul className="divide-y divide-ink-100 dark:divide-ink-800" role="list">
                {activeReminders.map((reminder) => {
                  const isOverdue = reminder.due_date < today;
                  return (
                    <li key={reminder.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0">
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-medium text-ink-900 dark:text-ink-100">{reminder.title}</p>
                        <p className={cn("mt-0.5 font-mono text-[10px]", isOverdue ? "text-rose-600 dark:text-rose-400" : "text-ink-500 dark:text-ink-400")}>
                          {reminder.due_date}
                          {reminder.due_time ? ` · ${reminder.due_time.slice(0, 5)}` : ""}
                          {isOverdue ? " · overdue" : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-0.5">
                        <form action={completeReminder.bind(null, reminder.id)}>
                          <SubmitButton variant="ghost" size="sm" className="h-7 w-7 px-0" aria-label={`Complete ${reminder.title}`}>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          </SubmitButton>
                        </form>
                        <form action={dismissReminder.bind(null, reminder.id)}>
                          <SubmitButton variant="ghost" size="sm" className="h-7 px-2" aria-label={`Dismiss ${reminder.title}`}>
                            Dismiss
                          </SubmitButton>
                        </form>
                        <Link
                          href={`/calendar/${reminder.id}/edit`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700 dark:text-ink-500 dark:hover:bg-ink-800 dark:hover:text-ink-200"
                          aria-label={`Edit ${reminder.title}`}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        <form action={deleteReminder.bind(null, reminder.id)}>
                          <ConfirmSubmit
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 px-0"
                            message="Delete this reminder?"
                            aria-label={`Delete ${reminder.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </ConfirmSubmit>
                        </form>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {finishedReminders.length > 0 && (
              <details className="rounded-lg border border-ink-200/80 dark:border-ink-800">
                <summary className="cursor-pointer px-3 py-2 text-[11px] font-medium text-ink-500 dark:text-ink-400">
                  Finished reminders ({finishedReminders.length})
                </summary>
                <ul className="divide-y divide-ink-100 border-t border-ink-100 px-3 dark:divide-ink-800 dark:border-ink-800">
                  {finishedReminders.map((reminder) => (
                    <li key={reminder.id} className="flex items-center justify-between gap-2 py-1.5">
                      <span className="truncate text-[11px] text-ink-400 line-through dark:text-ink-500">{reminder.title}</span>
                      <form action={reopenReminder.bind(null, reminder.id)}>
                        <SubmitButton variant="ghost" size="sm" className="h-6 px-1.5 text-[10px]">
                          Reopen
                        </SubmitButton>
                      </form>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            <details open={activeReminders.length === 0} className="group/add rounded-xl border border-ink-200/80 bg-ink-50/40 p-3 dark:border-ink-800 dark:bg-ink-950/30">
              <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[12px] font-medium text-ink-700 dark:text-ink-300">
                <Plus className="h-3.5 w-3.5 text-forest-600 transition-transform group-open/add:rotate-45 dark:text-forest-300" aria-hidden="true" />
                Add reminder
              </summary>
              <div className="mt-4">
                <ReminderForm
                  today={today}
                  opportunities={opportunityOptions.map((opportunity) => ({ id: opportunity.id, label: opportunity.title }))}
                  applications={applicationOptions.map((application) => ({
                    id: application.id,
                    label: application.opportunities?.title || "Application",
                  }))}
                />
              </div>
            </details>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function CalendarMetric({
  label,
  value,
  icon,
  tone = "neutral",
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone?: "neutral" | "danger";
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
            : "flex h-8 w-8 items-center justify-center rounded-lg bg-ink-50 text-ink-500 ring-1 ring-inset ring-ink-200/70 dark:bg-ink-800 dark:text-ink-400 dark:ring-ink-700"
        }
      >
        {icon}
      </span>
    </div>
  );
}
