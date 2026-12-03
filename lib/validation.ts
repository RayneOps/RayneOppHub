import { z } from "zod";
import { getCategoryOptions } from "./constants";

function emptyToNull(value: unknown): unknown {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

const optionalString = (max = 5000) =>
  z.preprocess(emptyToNull, z.string().max(max, `Must be ${max} characters or fewer`).nullable());

const optionalUrl = z.preprocess(
  emptyToNull,
  z
    .string()
    .max(2048, "URL is too long")
    .url("Enter a valid URL")
    .refine((value) => /^https?:\/\//i.test(value), "URL must start with http:// or https://")
    .nullable()
);

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
  .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), "Invalid date");

const optionalIsoDate = z.preprocess(emptyToNull, isoDate.nullable());

const time24 = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM (24-hour)");
const optionalTime24 = z.preprocess(emptyToNull, time24.nullable());

const currency3 = z.preprocess(
  (value) => (typeof value === "string" && value.trim() ? value.trim().toUpperCase() : "USD"),
  z.string().length(3, "Use a 3-letter currency code").regex(/^[A-Z]{3}$/, "Use a 3-letter currency code")
);

const optionalUuid = z.preprocess(emptyToNull, z.string().uuid("Invalid identifier").nullable());

const effortEnum = z.enum(["low", "medium", "high"]);
const opportunityTypeEnum = z.enum(["personal", "product"]);
const opportunityStatusEnum = z.enum([
  "discovered",
  "under_review",
  "approved_to_pursue",
  "preparing_application",
  "submitted",
  "application_acknowledged",
  "awaiting_response",
  "information_requested",
  "interview_invited",
  "shortlisted",
  "won",
  "rejected",
  "dropped",
]);
const applicationStatusEnum = z.enum([
  "preparing",
  "submitted",
  "acknowledged",
  "awaiting_response",
  "information_requested",
  "interview_invited",
  "shortlisted",
  "won",
  "rejected",
]);
const materialStatusEnum = z.enum(["needed", "in_progress", "ready", "submitted"]);
const responseTypeEnum = z.enum([
  "acknowledged",
  "shortlisted",
  "rejected",
  "interview_invitation",
  "additional_info_requested",
  "follow_up_required",
  "general_update",
]);

const cashValue = z.preprocess(
  (value) => {
    if (value === null || value === undefined || value === "") return null;
    if (typeof value === "string") return Number(value);
    return value;
  },
  z.number().min(0, "Cash value cannot be negative").nullable()
);

const opportunityFields = {
  title: z.string().trim().min(1, "Title is required").max(200, "Title must be 200 characters or fewer"),
  organisation: optionalString(120),
  category: z.string().trim().min(1, "Category is required").max(80),
  opportunity_type: opportunityTypeEnum,
  product_id: optionalUuid,
  source_url: optionalUrl,
  application_url: optionalUrl,
  deadline_date: optionalIsoDate,
  deadline_time: optionalTime24,
  deadline_timezone: z.string().trim().min(1, "Timezone is required").default("UTC"),
  discovery_date: isoDate.default(() => new Date().toISOString().slice(0, 10)),
  eligibility: optionalString(),
  geographic_restrictions: optionalString(500),
  age_restrictions: optionalString(200),
  benefits: optionalString(),
  cash_value: cashValue,
  currency: currency3.default("USD"),
  non_cash_benefits: optionalString(),
  requirements: optionalString(),
  effort_estimate: z.preprocess(emptyToNull, effortEnum.nullable()),
  expected_decision_date: optionalIsoDate,
  research_notes: optionalString(20000),
};

function refineOpportunity(
  data: {
    opportunity_type?: string;
    category?: string;
    product_id?: string | null;
    deadline_date?: string | null;
    deadline_time?: string | null;
  },
  ctx: z.RefinementCtx
) {
  if (data.opportunity_type && data.category) {
    const categories = getCategoryOptions(data.opportunity_type as "personal" | "product").map((c) => c.value as string);
    if (!categories.includes(data.category)) {
      ctx.addIssue({ code: "custom", path: ["category"], message: "Invalid category for this opportunity type" });
    }
  }
  if (data.opportunity_type === "product" && !data.product_id) {
    ctx.addIssue({ code: "custom", path: ["product_id"], message: "A product is required for product opportunities" });
  }
  if (data.opportunity_type === "personal" && data.product_id) {
    ctx.addIssue({ code: "custom", path: ["product_id"], message: "Personal opportunities cannot be linked to a product" });
  }
  if (data.deadline_time && !data.deadline_date) {
    ctx.addIssue({ code: "custom", path: ["deadline_time"], message: "A deadline date is required when a time is set" });
  }
}

export const opportunityCreateSchema = z.object(opportunityFields).superRefine(refineOpportunity);

export const opportunityUpdateSchema = z
  .object({
    ...opportunityFields,
    status: opportunityStatusEnum.optional(),
  })
  .superRefine(refineOpportunity);

export const quickOpportunitySchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(200),
    organisation: optionalString(120),
    opportunity_type: opportunityTypeEnum,
    category: z.string().trim().min(1, "Category is required").max(80),
    product_id: optionalUuid,
    deadline_date: optionalIsoDate,
    source_url: optionalUrl,
  })
  .superRefine((data, ctx) => {
    if (data.opportunity_type === "product" && !data.product_id) {
      ctx.addIssue({ code: "custom", path: ["product_id"], message: "Select a product" });
    }
    if (data.opportunity_type === "personal" && data.product_id) {
      ctx.addIssue({ code: "custom", path: ["product_id"], message: "Personal opportunities cannot be linked to a product" });
    }
    const categories = getCategoryOptions(data.opportunity_type).map((c) => c.value as string);
    if (!categories.includes(data.category)) {
      ctx.addIssue({ code: "custom", path: ["category"], message: "Invalid category for this opportunity type" });
    }
  });

export const productSchema = z.object({
  name: z.string().trim().min(1, "Product name is required").max(120, "Product name must be 120 characters or fewer"),
  description: optionalString(),
  website_url: optionalUrl,
});

export const applicationSchema = z.object({
  opportunity_id: z.string().uuid("Invalid opportunity"),
  status: applicationStatusEnum.default("preparing"),
  submission_date: optionalIsoDate,
  reference_number: optionalString(120),
  confirmation: optionalString(),
  expected_decision_date: optionalIsoDate,
  follow_up_date: optionalIsoDate,
  interview_date: optionalIsoDate,
  interview_time: optionalTime24,
  interview_details: optionalString(),
  outcome_notes: optionalString(),
  notes: optionalString(20000),
});

export const materialSchema = z.object({
  application_id: z.string().uuid("Select a valid application"),
  name: z.string().trim().min(1, "Material name is required").max(120),
  description: optionalString(),
  status: materialStatusEnum.default("needed"),
  file_reference: optionalString(2048),
  notes: optionalString(),
});

export const responseSchema = z.object({
  application_id: z.string().uuid("Select a valid application"),
  response_type: responseTypeEnum,
  received_date: isoDate.default(() => new Date().toISOString().slice(0, 10)),
  sender: optionalString(200),
  summary: z.string().trim().min(1, "Summary is required").max(2000),
  message_text: optionalString(20000),
  next_action: optionalString(2000),
  next_action_due: optionalIsoDate,
});

export const reminderSchema = z.object({
  title: z.string().trim().min(1, "Reminder title is required").max(120),
  notes: optionalString(),
  due_date: isoDate,
  due_time: optionalTime24,
  opportunity_id: optionalUuid,
  application_id: optionalUuid,
});

export const settingsSchema = z.object({
  display_name: optionalString(80),
  timezone: z.string().min(1, "Timezone is required").refine((tz) => {
    try {
      new Intl.DateTimeFormat(undefined, { timeZone: tz });
      return true;
    } catch {
      return false;
    }
  }, "Invalid timezone"),
  browser_notifications: z.boolean().default(false),
  notify_deadlines: z.boolean().default(true),
  notify_follow_ups: z.boolean().default(true),
  remind_days_before: z.coerce.number().int().min(0).max(90).default(7),
  daily_brief_enabled: z.boolean().default(true),
});

export const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  next: z.string().optional(),
});

export const searchSchema = z.object({
  q: z.string().trim().max(100, "Search is limited to 100 characters").default(""),
});

export type OpportunityCreateInput = z.infer<typeof opportunityCreateSchema>;
export type OpportunityUpdateInput = z.infer<typeof opportunityUpdateSchema>;
export type QuickOpportunityInput = z.infer<typeof quickOpportunitySchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type ApplicationInput = z.infer<typeof applicationSchema>;
export type MaterialInput = z.infer<typeof materialSchema>;
export type ResponseInput = z.infer<typeof responseSchema>;
export type ReminderInput = z.infer<typeof reminderSchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
export type SignInInput = z.infer<typeof signInSchema>;

export function flattenFieldErrors(error: z.ZodError): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.map(String).join(".") : "form";
    if (!result[key]) result[key] = [];
    result[key].push(issue.message);
  }
  return result;
}
