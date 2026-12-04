import { describe, expect, it } from "vitest";
import { buildNotifications, getDueTodayNotifications } from "@/lib/notifications";
import type { Application, EmailResponse, Opportunity, Reminder, UserSettings } from "@/lib/supabase/types";

const today = "2026-12-03";

function settings(overrides: Partial<UserSettings> = {}): UserSettings {
  return {
    user_id: "user-1",
    display_name: null,
    timezone: "UTC",
    browser_notifications: false,
    notify_deadlines: true,
    notify_follow_ups: true,
    remind_days_before: 7,
    daily_brief_enabled: true,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
    ...overrides,
  };
}

function opportunity(overrides: Partial<Opportunity> = {}): Opportunity {
  return {
    id: "opp-1",
    user_id: "user-1",
    title: "Example Fellowship",
    organisation: "Example Foundation",
    category: "fellowship",
    opportunity_type: "personal",
    product_id: null,
    source_url: null,
    application_url: null,
    deadline_date: "2026-12-05",
    deadline_time: null,
    deadline_timezone: "UTC",
    discovery_date: "2026-11-20",
    eligibility: null,
    geographic_restrictions: null,
    age_restrictions: null,
    benefits: null,
    cash_value: null,
    currency: "USD",
    non_cash_benefits: null,
    requirements: null,
    effort_estimate: null,
    expected_decision_date: null,
    research_notes: null,
    status: "under_review",
    archived_at: null,
    created_at: "2026-11-20T00:00:00Z",
    updated_at: "2026-11-20T00:00:00Z",
    ...overrides,
  };
}

function application(overrides: Partial<Application> = {}): Application {
  return {
    id: "app-1",
    user_id: "user-1",
    opportunity_id: "opp-1",
    status: "awaiting_response",
    submission_date: "2026-11-25",
    reference_number: null,
    confirmation: null,
    expected_decision_date: "2026-12-10",
    follow_up_date: "2026-12-02",
    interview_date: null,
    interview_time: null,
    interview_details: null,
    outcome_notes: null,
    notes: null,
    created_at: "2026-11-20T00:00:00Z",
    updated_at: "2026-11-20T00:00:00Z",
    ...overrides,
  };
}

function reminder(overrides: Partial<Reminder> = {}): Reminder {
  return {
    id: "rem-1",
    user_id: "user-1",
    title: "Check portal",
    notes: null,
    due_date: "2026-12-03",
    due_time: null,
    opportunity_id: null,
    application_id: null,
    completed_at: null,
    dismissed_at: null,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
    ...overrides,
  };
}

function response(overrides: Partial<EmailResponse> = {}): EmailResponse {
  return {
    id: "res-1",
    user_id: "user-1",
    application_id: "app-1",
    response_type: "interview_invitation",
    received_date: "2026-12-01",
    sender: null,
    summary: "Interview invitation",
    message_text: null,
    next_action: "Schedule interview",
    next_action_due: "2026-12-04",
    created_at: "2026-12-01T00:00:00Z",
    ...overrides,
  };
}

function build(overrides: {
  opportunities?: Opportunity[];
  applications?: Application[];
  reminders?: Reminder[];
  responses?: EmailResponse[];
  settings?: UserSettings;
  dismissedKeys?: Set<string>;
} = {}) {
  return buildNotifications({
    opportunities: overrides.opportunities ?? [],
    applications: overrides.applications ?? [],
    reminders: overrides.reminders ?? [],
    responses: overrides.responses ?? [],
    settings: overrides.settings ?? settings(),
    dismissedKeys: overrides.dismissedKeys ?? new Set<string>(),
    today,
  });
}

describe("buildNotifications", () => {
  it("produces overdue, due-soon and info severities", () => {
    const items = build({
      reminders: [
        reminder({ id: "r-over", due_date: "2026-12-01" }),
        reminder({ id: "r-soon", due_date: "2026-12-05" }),
        reminder({ id: "r-info", due_date: "2026-12-20" }),
      ],
    });
    expect(items.find((item) => item.key.startsWith("reminder:r-over"))?.severity).toBe("overdue");
    expect(items.find((item) => item.key.startsWith("reminder:r-soon"))?.severity).toBe("due_soon");
    expect(items.find((item) => item.key.startsWith("reminder:r-info"))?.severity).toBe("info");
  });

  it("honours deadline and follow-up preferences independently", () => {
    const noDeadlines = build({
      opportunities: [opportunity()],
      applications: [application()],
      settings: settings({ notify_deadlines: false }),
    });
    expect(noDeadlines.some((item) => item.kind === "deadline")).toBe(false);
    expect(noDeadlines.some((item) => item.kind === "follow_up")).toBe(true);

    const noFollowUps = build({
      opportunities: [opportunity()],
      applications: [application()],
      settings: settings({ notify_follow_ups: false }),
    });
    expect(noFollowUps.some((item) => item.kind === "follow_up")).toBe(false);
    expect(noFollowUps.some((item) => item.kind === "decision")).toBe(false);
    expect(noFollowUps.some((item) => item.kind === "deadline")).toBe(true);
  });

  it("skips dismissed keys and completed reminders", () => {
    const items = build({
      reminders: [reminder({ completed_at: "2026-12-03T09:00:00Z" })],
      opportunities: [opportunity()],
      dismissedKeys: new Set(["deadline:opp-1:2026-12-05"]),
    });
    expect(items).toHaveLength(0);
  });

  it("does not notify for terminal or archived records", () => {
    const items = build({
      opportunities: [
        opportunity({ id: "won", status: "won" }),
        opportunity({ id: "archived", archived_at: "2026-12-01T00:00:00Z" }),
      ],
      applications: [application({ status: "rejected" })],
    });
    expect(items.filter((item) => item.kind === "deadline")).toHaveLength(0);
    expect(items.filter((item) => item.kind === "follow_up")).toHaveLength(0);
  });

  it("flags discovered opportunities and response next actions", () => {
    const items = build({
      opportunities: [opportunity({ id: "new", status: "discovered" })],
      responses: [response()],
    });
    expect(items.some((item) => item.kind === "discovery")).toBe(true);
    expect(items.some((item) => item.kind === "response" && item.severity === "due_soon")).toBe(true);
  });

  it("sorts overdue items before due-soon and info", () => {
    const items = build({
      reminders: [
        reminder({ id: "r-info", due_date: "2026-12-20" }),
        reminder({ id: "r-over", due_date: "2026-12-01" }),
        reminder({ id: "r-soon", due_date: "2026-12-04" }),
      ],
    });
    expect(items.map((item) => item.severity)).toEqual(["overdue", "due_soon", "info"]);
  });
});

describe("getDueTodayNotifications", () => {
  it("keeps only overdue and due-soon items", () => {
    const items = build({
      reminders: [
        reminder({ id: "r-over", due_date: "2026-12-01" }),
        reminder({ id: "r-info", due_date: "2026-12-20" }),
      ],
    });
    const due = getDueTodayNotifications(items);
    expect(due).toHaveLength(1);
    expect(due[0].severity).toBe("overdue");
  });
});
