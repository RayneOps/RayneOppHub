import type { Opportunity, Application, Reminder, EmailResponse, UserSettings } from "@/lib/supabase/types";
import { diffDays, relativeDeadline } from "./dates";
import { isTerminalApplicationStatus, isTerminalOpportunityStatus } from "./constants";

export type NotificationItem = {
  key: string;
  kind: "deadline" | "reminder" | "follow_up" | "decision" | "discovery" | "response" | "prep";
  severity: "overdue" | "due_soon" | "info";
  title: string;
  description: string;
  href: string;
  date: string;
  group: string;
};

const GROUP_ORDER = ["Reminders", "Deadlines", "Follow-ups", "Decisions", "Responses", "Preparation", "New Discoveries"];

function buildKey(kind: string, id: string, date: string) {
  return `${kind}:${id}:${date}`;
}

export function buildNotifications(params: {
  opportunities: Opportunity[];
  applications: Application[];
  reminders: Reminder[];
  responses: EmailResponse[];
  settings: UserSettings;
  dismissedKeys: Set<string>;
  today: string;
}): NotificationItem[] {
  const { opportunities, applications, reminders, responses, settings, dismissedKeys, today } = params;
  const remindDays = settings.remind_days_before ?? 7;
  const notifications: NotificationItem[] = [];

  for (const r of reminders) {
    if (r.completed_at || r.dismissed_at) continue;
    const key = buildKey("reminder", r.id, r.due_date);
    if (dismissedKeys.has(key)) continue;
    const diff = diffDays(today, r.due_date);
    const rel = relativeDeadline(r.due_date, settings.timezone);
    notifications.push({
      key,
      kind: "reminder",
      severity: diff < 0 ? "overdue" : diff <= remindDays ? "due_soon" : "info",
      title: r.title,
      description: `Due ${rel.label}`,
      href: r.application_id
        ? `/applications/${r.application_id}`
        : r.opportunity_id
          ? `/opportunities/${r.opportunity_id}`
          : "/calendar",
      date: r.due_date,
      group: "Reminders",
    });
  }

  if (settings.notify_deadlines !== false) {
    for (const o of opportunities) {
      if (o.archived_at || !o.deadline_date || isTerminalOpportunityStatus(o.status)) continue;
      const key = buildKey("deadline", o.id, o.deadline_date);
      if (dismissedKeys.has(key)) continue;
      const diff = diffDays(today, o.deadline_date);
      const rel = relativeDeadline(o.deadline_date, settings.timezone);
      notifications.push({
        key,
        kind: "deadline",
        severity: diff < 0 ? "overdue" : diff <= remindDays ? "due_soon" : "info",
        title: o.title,
        description: `${o.organisation ? `${o.organisation} \u2022 ` : ""}Deadline ${rel.label}`,
        href: `/opportunities/${o.id}`,
        date: o.deadline_date,
        group: "Deadlines",
      });
    }
  }

  if (settings.notify_follow_ups !== false) {
    for (const a of applications) {
      if (!a.follow_up_date || isTerminalApplicationStatus(a.status)) continue;
      const key = buildKey("followup", a.id, a.follow_up_date);
      if (dismissedKeys.has(key)) continue;
      const diff = diffDays(today, a.follow_up_date);
      const rel = relativeDeadline(a.follow_up_date, settings.timezone);
      notifications.push({
        key,
        kind: "follow_up",
        severity: diff < 0 ? "overdue" : diff <= 7 ? "due_soon" : "info",
        title: "Follow-up due",
        description: `Follow-up ${rel.label}`,
        href: `/applications/${a.id}`,
        date: a.follow_up_date,
        group: "Follow-ups",
      });
    }

    for (const a of applications) {
      if (!a.expected_decision_date || isTerminalApplicationStatus(a.status)) continue;
      const key = buildKey("decision", a.id, a.expected_decision_date);
      if (dismissedKeys.has(key)) continue;
      const diff = diffDays(today, a.expected_decision_date);
      const rel = relativeDeadline(a.expected_decision_date, settings.timezone);
      notifications.push({
        key,
        kind: "decision",
        severity: diff < 0 ? "overdue" : diff <= 14 ? "due_soon" : "info",
        title: "Decision expected",
        description: `Decision ${rel.label}`,
        href: `/applications/${a.id}`,
        date: a.expected_decision_date,
        group: "Decisions",
      });
    }
  }

  for (const o of opportunities) {
    if (o.archived_at || o.status !== "discovered") continue;
    const key = buildKey("discovery", o.id, o.discovery_date);
    if (dismissedKeys.has(key)) continue;
    notifications.push({
      key,
      kind: "discovery",
      severity: "info",
      title: o.title,
      description: `Discovered ${formatDateShort(o.discovery_date)} \u2014 awaiting review`,
      href: `/opportunities/${o.id}`,
      date: o.discovery_date,
      group: "New Discoveries",
    });
  }

  for (const r of responses) {
    if (!r.next_action_due) continue;
    const key = buildKey("response", r.id, r.next_action_due);
    if (dismissedKeys.has(key)) continue;
    const diff = diffDays(today, r.next_action_due);
    const rel = relativeDeadline(r.next_action_due, settings.timezone);
    notifications.push({
      key,
      kind: "response",
      severity: diff < 0 ? "overdue" : diff <= 7 ? "due_soon" : "info",
      title: "Response action needed",
      description: `${r.response_type.replaceAll("_", " ")} \u2014 ${rel.label}`,
      href: `/applications/${r.application_id}#response-${r.id}`,
      date: r.next_action_due,
      group: "Responses",
    });
  }

  for (const a of applications) {
    if (a.status !== "preparing" || a.submission_date) continue;
    const key = buildKey("prep", a.id, today);
    if (dismissedKeys.has(key)) continue;
    notifications.push({
      key,
      kind: "prep",
      severity: "info",
      title: "Application in preparation",
      description: "Application has not been submitted",
      href: `/applications/${a.id}`,
      date: today,
      group: "Preparation",
    });
  }

  const severityOrder = { overdue: 0, due_soon: 1, info: 2 };
  notifications.sort((a, b) => {
    if (severityOrder[a.severity] !== severityOrder[b.severity]) {
      return severityOrder[a.severity] - severityOrder[b.severity];
    }
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group);
  });

  return notifications;
}

function formatDateShort(dateStr: string): string {
  return new Date(`${dateStr}T00:00:00Z`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getDueTodayNotifications(notifications: NotificationItem[]): NotificationItem[] {
  return notifications.filter((n) => n.severity === "overdue" || n.severity === "due_soon");
}
