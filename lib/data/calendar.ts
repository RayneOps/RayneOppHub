import type { Database } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getReminders } from "@/lib/data/reminders";
import { getApplicationsForCalendar } from "@/lib/data/applications";
import { isActiveApplicationStatus, isActiveOpportunityStatus } from "@/lib/constants";

export type CalendarEventKind = "deadline" | "follow_up" | "decision" | "interview" | "reminder";

export type CalendarEvent = {
  /** Record id of the source row (opportunity, application or reminder). */
  id: string;
  kind: CalendarEventKind;
  date: string;
  time: string | null;
  title: string;
  subtitle: string | null;
  href: string | null;
};

/**
 * Collects every dated item the calendar shows, from real records only:
 * opportunity deadlines, application follow-ups/decisions/interviews and
 * open reminders. Dates are plain YYYY-MM-DD strings in the user's timezone.
 */
export async function getCalendarEvents(supabase: SupabaseClient<Database>, userId: string) {
  const [opportunitiesResult, applications, reminders] = await Promise.all([
    supabase
      .from("opportunities")
      .select("id, title, status, organisation, deadline_date, deadline_time")
      .eq("user_id", userId)
      .is("archived_at", null)
      .not("deadline_date", "is", null),
    getApplicationsForCalendar(supabase, userId),
    getReminders(supabase, { userId }),
  ]);

  if (opportunitiesResult.error) throw opportunitiesResult.error;

  const events: CalendarEvent[] = [];

  for (const opportunity of opportunitiesResult.data ?? []) {
    if (!opportunity.deadline_date || !isActiveOpportunityStatus(opportunity.status)) continue;
    events.push({
      id: opportunity.id,
      kind: "deadline",
      date: opportunity.deadline_date,
      time: opportunity.deadline_time,
      title: opportunity.title,
      subtitle: opportunity.organisation,
      href: `/opportunities/${opportunity.id}`,
    });
  }

  for (const application of applications) {
    if (!isActiveApplicationStatus(application.status)) continue;
    const label = application.opportunities?.title ?? "Application";
    const href = `/applications/${application.id}`;
    if (application.follow_up_date) {
      events.push({ id: application.id, kind: "follow_up", date: application.follow_up_date, time: null, title: `Follow up: ${label}`, subtitle: null, href });
    }
    if (application.expected_decision_date) {
      events.push({ id: application.id, kind: "decision", date: application.expected_decision_date, time: null, title: `Decision expected: ${label}`, subtitle: null, href });
    }
    if (application.interview_date) {
      events.push({
        id: application.id,
        kind: "interview",
        date: application.interview_date,
        time: application.interview_time,
        title: `Interview: ${label}`,
        subtitle: application.interview_details,
        href,
      });
    }
  }

  for (const reminder of reminders) {
    events.push({
      id: reminder.id,
      kind: "reminder",
      date: reminder.due_date,
      time: reminder.due_time,
      title: reminder.title,
      subtitle: reminder.notes,
      href: `/calendar/${reminder.id}/edit`,
    });
  }

  events.sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "").localeCompare(b.time ?? ""));
  return events;
}
