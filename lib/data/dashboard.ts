import type { Database } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Opportunity, Application, Reminder, EmailResponse, ActivityLog, UserSettings } from "@/lib/supabase/types";
import { addDays, getTodayInTimeZone } from "@/lib/dates";
import { isTerminalApplicationStatus, isTerminalOpportunityStatus } from "@/lib/constants";

export async function getDashboardData(supabase: SupabaseClient<Database>, userId: string, settings: UserSettings) {
  const today = getTodayInTimeZone(settings.timezone);

  const [opportunities, applications, reminders, responses, activity] = await Promise.all([
    supabase
      .from("opportunities")
      .select("id, title, organisation, category, opportunity_type, status, deadline_date, discovery_date, created_at, product_id, archived_at")
      .eq("user_id", userId)
      .is("archived_at", null),
    supabase
      .from("applications")
      .select("id, status, submission_date, reference_number, follow_up_date, expected_decision_date, interview_date, opportunity_id, opportunities(id, title, opportunity_type, status, organisation, deadline_date)")
      .eq("user_id", userId),
    supabase
      .from("reminders")
      .select("id, title, due_date, due_time, opportunity_id, application_id, completed_at, dismissed_at")
      .eq("user_id", userId)
      .is("completed_at", null)
      .is("dismissed_at", null),
    supabase
      .from("email_responses")
      .select("id, response_type, received_date, sender, summary, next_action, next_action_due, application_id")
      .eq("user_id", userId)
      .order("received_date", { ascending: false })
      .limit(10),
    supabase
      .from("activity_logs")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  for (const result of [opportunities, applications, reminders, responses, activity]) {
    if (result.error) throw result.error;
  }

  const opps = (opportunities.data ?? []) as Opportunity[];
  const apps = (applications.data ?? []) as (Application & {
    opportunities?: {
      id: string;
      title: string;
      opportunity_type: string;
      status: string;
      organisation: string | null;
      deadline_date: string | null;
    } | null;
  })[];
  const rems = (reminders.data ?? []) as Reminder[];
  const resps = (responses.data ?? []) as EmailResponse[];
  const acts = (activity.data ?? []) as ActivityLog[];

  const activeOpportunities = opps.filter((o) => !isTerminalOpportunityStatus(o.status));
  const terminalOpportunities = opps.filter((o) => isTerminalOpportunityStatus(o.status));
  const activeApplications = apps.filter((a) => !isTerminalApplicationStatus(a.status));

  const applicationStatusCounts = apps.reduce((acc: Record<string, number>, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  const weekEnd = addDays(today, 7);
  const upcomingDeadlines = opps
    .filter((o) => o.deadline_date && !isTerminalOpportunityStatus(o.status))
    .sort((a, b) => (a.deadline_date || "").localeCompare(b.deadline_date || ""))
    .slice(0, 10);

  const followUpsDue = apps
    .filter((a) => a.follow_up_date && a.follow_up_date <= weekEnd && !isTerminalApplicationStatus(a.status))
    .sort((a, b) => (a.follow_up_date || "").localeCompare(b.follow_up_date || ""))
    .slice(0, 10);

  const responsesNeedingAction = resps.filter((r) => r.next_action_due && r.next_action_due <= weekEnd);

  const newDiscoveries = opps
    .filter((o) => o.status === "discovered")
    .sort((a, b) => b.discovery_date.localeCompare(a.discovery_date))
    .slice(0, 5);

  const outcomes = {
    won: terminalOpportunities.filter((o) => o.status === "won").length,
    rejected: terminalOpportunities.filter((o) => o.status === "rejected").length,
    dropped: terminalOpportunities.filter((o) => o.status === "dropped").length,
  };

  return {
    today,
    activeApplicationsCount: activeApplications.length,
    activeOpportunitiesCount: activeOpportunities.length,
    applicationStatusCounts,
    upcomingDeadlines,
    followUpsDue,
    responsesNeedingAction,
    newDiscoveries,
    recentActivity: acts,
    outcomes,
    opportunities: opps,
    applications: apps,
    reminders: rems,
    responses: resps,
  };
}
