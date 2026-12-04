import { describe, expect, it } from "vitest";
import {
  applicationSchema,
  flattenFieldErrors,
  opportunityCreateSchema,
  reminderSchema,
  settingsSchema,
} from "@/lib/validation";

const productId = "11111111-1111-4111-8111-111111111111";

function opportunity(overrides: Record<string, unknown> = {}) {
  return {
    title: "Global Fellowship",
    organisation: "Example Foundation",
    category: "fellowship",
    opportunity_type: "personal",
    deadline_date: "2026-12-31",
    deadline_time: null,
    deadline_timezone: "UTC",
    discovery_date: "2026-12-01",
    currency: "USD",
    ...overrides,
  };
}

describe("opportunityCreateSchema", () => {
  it("accepts a valid personal opportunity", () => {
    const result = opportunityCreateSchema.safeParse(opportunity());
    expect(result.success).toBe(true);
  });

  it("requires a product for product opportunities", () => {
    const result = opportunityCreateSchema.safeParse(
      opportunity({ opportunity_type: "product", category: "accelerator", product_id: null })
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(flattenFieldErrors(result.error).product_id).toContain("A product is required for product opportunities");
    }
  });

  it("rejects a product link on personal opportunities", () => {
    const result = opportunityCreateSchema.safeParse(opportunity({ product_id: productId }));
    expect(result.success).toBe(false);
  });

  it("rejects a category that does not belong to the type", () => {
    const result = opportunityCreateSchema.safeParse(opportunity({ category: "accelerator" }));
    expect(result.success).toBe(false);
  });

  it("requires a date when a deadline time is supplied", () => {
    const result = opportunityCreateSchema.safeParse(
      opportunity({ deadline_date: null, deadline_time: "17:00" })
    );
    expect(result.success).toBe(false);
  });

  it("rejects malformed dates, times and URLs", () => {
    expect(opportunityCreateSchema.safeParse(opportunity({ deadline_date: "31/12/2026" })).success).toBe(false);
    expect(opportunityCreateSchema.safeParse(opportunity({ deadline_time: "25:00" })).success).toBe(false);
    expect(opportunityCreateSchema.safeParse(opportunity({ source_url: "javascript:alert(1)" })).success).toBe(false);
  });
});

describe("application and reminder schemas", () => {
  it("rejects unknown application statuses", () => {
    const result = applicationSchema.safeParse({ opportunity_id: productId, status: "unknown" });
    expect(result.success).toBe(false);
  });

  it("defaults application status to preparing", () => {
    const result = applicationSchema.safeParse({ opportunity_id: productId });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.status).toBe("preparing");
  });

  it("requires a valid reminder due date", () => {
    expect(reminderSchema.safeParse({ title: "Follow up", due_date: "2026-12-03" }).success).toBe(true);
    expect(reminderSchema.safeParse({ title: "Follow up", due_date: "soon" }).success).toBe(false);
    expect(reminderSchema.safeParse({ title: "", due_date: "2026-12-03" }).success).toBe(false);
  });
});

describe("settingsSchema", () => {
  it("validates timezone and reminder bounds", () => {
    const base = {
      display_name: null,
      browser_notifications: false,
      notify_deadlines: true,
      notify_follow_ups: true,
      daily_brief_enabled: true,
    };
    expect(settingsSchema.safeParse({ ...base, timezone: "Africa/Lagos", remind_days_before: 7 }).success).toBe(true);
    expect(settingsSchema.safeParse({ ...base, timezone: "Not/AZone", remind_days_before: 7 }).success).toBe(false);
    expect(settingsSchema.safeParse({ ...base, timezone: "UTC", remind_days_before: 500 }).success).toBe(false);
  });
});
