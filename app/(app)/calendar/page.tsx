import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { requireUser, getSettingsOrDefaults } from "@/lib/auth";
import { getCalendarEvents, type CalendarEvent, type CalendarEventKind } from "@/lib/data/calendar";
import { getApplicationOptions } from "@/lib/data/applications";
import { getOpportunityOptions } from "@/lib/data/opportunities";
import { formatDate, formatTime, getMonthName, getTodayInTimeZone, monthGrid } from "@/lib/dates";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReminderForm } from "@/components/reminders/reminder-form";
import { ReminderRowActions } from "@/components/reminders/reminder-row-actions";
import { type RawSearchParams, toParamRecord } from "@/lib/search-params";

export const metadata = { title: "Calendar · Opportunity Hub" };

const KIND_LABEL: Record<CalendarEventKind, string> = {
  deadline: "Deadline",
  follow_up: "Follow-up",
  decision: "Decision",
  interview: "Interview",
  reminder: "Reminder",
};

const KIND_CLASS: Record<CalendarEventKind, string> = {
  deadline: "bg-error-container text-on-error-container",
  follow_up: "bg-primary-fixed text-on-primary-fixed",
  decision: "bg-warning-container text-on-warning-container",
  interview: "bg-success-container text-on-success-container",
  reminder: "bg-surface-container-high text-on-surface-variant",
};

const KIND_DOT: Record<CalendarEventKind, string> = {
  deadline: "bg-error",
  follow_up: "bg-primary",
  decision: "bg-warning",
  interview: "bg-success",
  reminder: "bg-outline",
};

const MAX_CHIPS_PER_DAY = 3;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function parseMonth(value: string | undefined, fallback: { year: number; month: number }) {
  const match = value?.match(/^(\d{4})-(\d{2})$/);
  if (!match) return fallback;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (year < 1970 || year > 9999 || month < 1 || month > 12) return fallback;
  return { year, month };
}

function shiftMonth(year: number, month: number, delta: number) {
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
}

function monthHref(year: number, month: number) {
  return `/calendar?month=${year}-${pad(month)}`;
}

function EventChip({ event }: { event: CalendarEvent }) {
  return (
    <Link
      href={event.href ?? "/calendar"}
      className={`block truncate rounded px-1.5 py-0.5 text-[11px] font-medium ${KIND_CLASS[event.kind]}`}
      title={`${KIND_LABEL[event.kind]}: ${event.title}`}
    >
      {event.title}
    </Link>
  );
}

export default async function CalendarPage({ searchParams }: { searchParams: RawSearchParams }) {
  const { supabase, user } = await requireUser();
  const settings = await getSettingsOrDefaults(supabase, user.id);
  const params = toParamRecord(await searchParams);

  const today = getTodayInTimeZone(settings.timezone);
  const [todayYear, todayMonth] = today.split("-").map(Number);
  const { year, month } = parseMonth(params.month, { year: todayYear, month: todayMonth });
  const prev = shiftMonth(year, month, -1);
  const next = shiftMonth(year, month, 1);
  const monthPrefix = `${year}-${pad(month)}`;

  const [events, opportunityOptions, applicationOptions] = await Promise.all([
    getCalendarEvents(supabase, user.id),
    getOpportunityOptions(supabase, user.id),
    getApplicationOptions(supabase, user.id),
  ]);

  const eventsByDate = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const list = eventsByDate.get(event.date) ?? [];
    list.push(event);
    eventsByDate.set(event.date, list);
  }

  const monthEvents = events.filter((event) => event.date.startsWith(monthPrefix));
  const overdueReminders = events.filter((event) => event.kind === "reminder" && event.date < today);
  const agendaDates = [...new Set(monthEvents.map((event) => event.date))];
  const grid = monthGrid(year, month - 1);
  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const overdueCard = (
    <Card>
      <CardHeader>
        <CardTitle>Overdue reminders</CardTitle>
      </CardHeader>
      <CardContent>
        {overdueReminders.length === 0 ? (
          <p className="text-[13px] text-ink-500">No overdue reminders.</p>
        ) : (
          <ul className="space-y-3">
            {overdueReminders.map((event) => (
              <li key={event.id} className="space-y-2 rounded-lg border border-error-container p-3">
                <p className="text-[13px] font-medium text-ink-900 dark:text-ink-100">{event.title}</p>
                <p className="text-[12px] text-error">Due {formatDate(event.date, { day: "numeric", month: "short" })}</p>
                <ReminderRowActions id={event.id} editHref={event.href ?? "/calendar"} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Pipeline"
        title="Calendar"
        description="Deadlines, follow-ups, expected decisions, interviews and your own reminders, all from your records."
      />

      {overdueReminders.length > 0 && <div className="lg:hidden">{overdueCard}</div>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle>
                {getMonthName(month - 1)} {year}
              </CardTitle>
              <div className="flex items-center gap-1.5 text-[13px]">
                <Link href={monthHref(prev.year, prev.month)} aria-label="Previous month" className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-ink-200 hover:bg-ink-50 dark:border-ink-800">
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/calendar" className="inline-flex h-8 items-center rounded-md border border-ink-200 px-3 font-medium hover:bg-ink-50 dark:border-ink-800">
                  Today
                </Link>
                <Link href={monthHref(next.year, next.month)} aria-label="Next month" className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-ink-200 hover:bg-ink-50 dark:border-ink-800">
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-ink-500" aria-label="Legend">
                {(Object.keys(KIND_LABEL) as CalendarEventKind[]).map((kind) => (
                  <li key={kind} className="inline-flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${KIND_DOT[kind]}`} aria-hidden="true" />
                    {KIND_LABEL[kind]}
                  </li>
                ))}
              </ul>
              <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-ink-200 bg-ink-200 text-[12px] dark:border-ink-800 dark:bg-ink-800">
                {weekdays.map((day) => (
                  <div key={day} className="bg-ink-50 px-2 py-1.5 text-center font-medium text-ink-500 dark:bg-ink-900 dark:text-ink-400">
                    {day}
                  </div>
                ))}
                {grid.flat().map((cell) => {
                  const dayEvents = eventsByDate.get(cell.date) ?? [];
                  const isToday = cell.date === today;
                  const dayNumber = Number(cell.date.slice(8, 10));
                  return (
                    <div
                      key={cell.date}
                      className={`min-h-[56px] bg-white p-1 sm:min-h-[96px] sm:p-1.5 ${cell.isCurrentMonth ? "" : "opacity-45"}`}
                      aria-label={cell.date}
                    >
                      <div className="mb-1 flex flex-col items-center gap-1 sm:flex-row sm:justify-between">
                        {dayEvents.length > 0 && cell.isCurrentMonth ? (
                          <a
                            href={`#day-${cell.date}`}
                            className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-[12px] font-medium sm:h-5 sm:min-w-5 sm:text-[11px] ${
                              isToday ? "bg-primary text-on-primary" : "text-ink-800 hover:bg-primary-fixed"
                            }`}
                          >
                            {dayNumber}
                          </a>
                        ) : (
                          <span
                            className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-[12px] font-medium sm:h-5 sm:min-w-5 sm:text-[11px] ${
                              isToday ? "bg-primary text-on-primary" : "text-ink-700"
                            }`}
                          >
                            {dayNumber}
                          </span>
                        )}
                        <span className="flex max-w-full flex-wrap justify-center gap-0.5 sm:hidden" aria-hidden="true">
                          {dayEvents.slice(0, 3).map((event) => (
                            <span key={`${event.kind}-${event.id}`} className={`h-1.5 w-1.5 rounded-full ${KIND_DOT[event.kind]}`} />
                          ))}
                        </span>
                      </div>
                      <div className="hidden space-y-0.5 sm:block">
                        {dayEvents.slice(0, MAX_CHIPS_PER_DAY).map((event) => (
                          <EventChip key={`${event.kind}-${event.id}`} event={event} />
                        ))}
                        {dayEvents.length > MAX_CHIPS_PER_DAY && (
                          <p className="px-1 text-[11px] text-ink-500">+{dayEvents.length - MAX_CHIPS_PER_DAY} more</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Agenda</CardTitle>
            </CardHeader>
            <CardContent>
              {agendaDates.length === 0 ? (
                <p className="text-[13px] text-ink-500">Nothing scheduled this month.</p>
              ) : (
                <ol className="space-y-5">
                  {agendaDates.map((date) => (
                    <li key={date} id={`day-${date}`} className="scroll-mt-20">
                      <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-ink-500">
                        {formatDate(date, { weekday: "long", day: "numeric", month: "long" })}
                      </h3>
                      <ul className="divide-y divide-ink-100 rounded-lg border border-ink-200 dark:divide-ink-800 dark:border-ink-800">
                        {(eventsByDate.get(date) ?? []).map((event) => (
                          <li key={`${event.kind}-${event.id}`} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${KIND_CLASS[event.kind]}`}>
                                  {KIND_LABEL[event.kind]}
                                </span>
                                {event.time && <span className="text-[12px] text-ink-500">{formatTime(event.time)}</span>}
                              </div>
                              <p className="mt-1 truncate text-[14px] font-medium text-ink-900 dark:text-ink-100">{event.title}</p>
                              {event.subtitle && <p className="truncate text-[12px] text-ink-500">{event.subtitle}</p>}
                            </div>
                            {event.kind === "reminder" ? (
                              <ReminderRowActions id={event.id} editHref={event.href ?? "/calendar"} />
                            ) : (
                              event.href && (
                                <Link href={event.href} className="shrink-0 text-[13px] font-medium text-primary hover:underline">
                                  Open
                                </Link>
                              )
                            )}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6">
          <div className="hidden lg:block">{overdueCard}</div>

          <Card id="add-reminder" className="scroll-mt-20">
            <CardHeader>
              <CardTitle>Add reminder</CardTitle>
            </CardHeader>
            <CardContent>
              <ReminderForm
                today={today}
                opportunities={opportunityOptions.map((opportunity) => ({ id: opportunity.id, label: opportunity.title }))}
                applications={applicationOptions.map((application) => ({
                  id: application.id,
                  label: application.opportunities?.title || "Application",
                }))}
              />
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
