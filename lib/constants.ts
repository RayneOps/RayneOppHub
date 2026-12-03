export const PERSONAL_CATEGORIES = [
  { value: "scholarship", label: "Scholarship" },
  { value: "fellowship", label: "Fellowship" },
  { value: "competition", label: "Competition" },
  { value: "grant_award", label: "Grant & Award" },
  { value: "internship", label: "Internship" },
  { value: "research_programme", label: "Research Programme" },
  { value: "entrepreneurship_programme", label: "Entrepreneurship Programme" },
  { value: "leadership_programme", label: "Leadership Programme" },
  { value: "writing_opportunity", label: "Writing Opportunity" },
  { value: "conference", label: "Conference" },
  { value: "bootcamp_training", label: "Bootcamp & Training" },
  { value: "other", label: "Other" },
] as const;

export const PRODUCT_CATEGORIES = [
  { value: "startup_grant", label: "Startup Grant" },
  { value: "accelerator", label: "Accelerator" },
  { value: "startup_credits", label: "Startup Credits" },
  { value: "pilot_opportunity", label: "Pilot Opportunity" },
  { value: "partnership", label: "Partnership" },
  { value: "customer_acquisition", label: "Customer Acquisition" },
  { value: "product_showcase", label: "Product Showcase" },
  { value: "research_innovation", label: "Research & Innovation" },
  { value: "other", label: "Other" },
] as const;

export const ALL_CATEGORIES = [
  ...PERSONAL_CATEGORIES,
  ...PRODUCT_CATEGORIES.filter((c) => c.value !== "other"),
] as const;

export const OPPORTUNITY_STATUSES = [
  { value: "discovered", label: "Discovered", tone: "neutral" },
  { value: "under_review", label: "Under Review", tone: "amber" },
  { value: "approved_to_pursue", label: "Approved to Pursue", tone: "blue" },
  { value: "preparing_application", label: "Preparing Application", tone: "indigo" },
  { value: "submitted", label: "Submitted", tone: "violet" },
  { value: "application_acknowledged", label: "Application Acknowledged", tone: "cyan" },
  { value: "awaiting_response", label: "Awaiting Response", tone: "sky" },
  { value: "information_requested", label: "Information Requested", tone: "orange" },
  { value: "interview_invited", label: "Interview Invited", tone: "teal" },
  { value: "shortlisted", label: "Shortlisted", tone: "green" },
  { value: "won", label: "Won", tone: "emerald" },
  { value: "rejected", label: "Rejected", tone: "red" },
  { value: "dropped", label: "Dropped", tone: "stone" },
] as const;

export const APPLICATION_STATUSES = [
  { value: "preparing", label: "Preparing", tone: "indigo" },
  { value: "submitted", label: "Submitted", tone: "violet" },
  { value: "acknowledged", label: "Acknowledged", tone: "cyan" },
  { value: "awaiting_response", label: "Awaiting Response", tone: "sky" },
  { value: "information_requested", label: "Information Requested", tone: "orange" },
  { value: "interview_invited", label: "Interview Invited", tone: "teal" },
  { value: "shortlisted", label: "Shortlisted", tone: "green" },
  { value: "won", label: "Won", tone: "emerald" },
  { value: "rejected", label: "Rejected", tone: "red" },
] as const;

export const MATERIAL_STATUSES = [
  { value: "needed", label: "Needed", tone: "neutral" },
  { value: "in_progress", label: "In Progress", tone: "amber" },
  { value: "ready", label: "Ready", tone: "blue" },
  { value: "submitted", label: "Submitted", tone: "emerald" },
] as const;

export const RESPONSE_TYPES = [
  { value: "acknowledged", label: "Application Acknowledged" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "rejected", label: "Rejected" },
  { value: "interview_invitation", label: "Interview Invitation" },
  { value: "additional_info_requested", label: "Additional Information Requested" },
  { value: "follow_up_required", label: "Follow-up Required" },
  { value: "general_update", label: "General Update" },
] as const;

export const EFFORT_ESTIMATES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
] as const;

export const COMMON_CURRENCIES = [
  "USD", "EUR", "GBP", "NGN", "CAD", "AUD", "JPY", "CNY", "INR", "BRL",
] as const;

export const COMMON_TIMEZONES = [
  "UTC",
  "Africa/Lagos",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Pacific/Auckland",
] as const;

export const STARTER_PRODUCTS = [
  { name: "ProspectOS", description: "Sales intelligence and prospecting platform", website_url: "https://prospectos.example.com" },
  { name: "OpenOrbit", description: "Developer experience and API platform", website_url: "https://openorbit.example.com" },
  { name: "NovrSOC", description: "Security operations and compliance platform", website_url: "https://novrsoc.example.com" },
] as const;

export function getCategoryOptions(type: "personal" | "product") {
  return type === "personal" ? PERSONAL_CATEGORIES : PRODUCT_CATEGORIES;
}

export function getStatusLabel(status: string, type: "opportunity" | "application" | "material" = "opportunity") {
  const list = type === "opportunity" ? OPPORTUNITY_STATUSES : type === "application" ? APPLICATION_STATUSES : MATERIAL_STATUSES;
  return list.find((s) => s.value === status)?.label ?? status;
}

export function getStatusTone(status: string, type: "opportunity" | "application" | "material" = "opportunity") {
  const list = type === "opportunity" ? OPPORTUNITY_STATUSES : type === "application" ? APPLICATION_STATUSES : MATERIAL_STATUSES;
  return list.find((s) => s.value === status)?.tone ?? "neutral";
}

export function mapApplicationStatusToOpportunity(appStatus: string): string {
  const map: Record<string, string> = {
    preparing: "preparing_application",
    submitted: "submitted",
    acknowledged: "application_acknowledged",
    awaiting_response: "awaiting_response",
    information_requested: "information_requested",
    interview_invited: "interview_invited",
    shortlisted: "shortlisted",
    won: "won",
    rejected: "rejected",
  };
  return map[appStatus] ?? "under_review";
}

export function mapResponseTypeToApplicationStatus(responseType: string): string | null {
  const map: Record<string, string> = {
    acknowledged: "acknowledged",
    shortlisted: "shortlisted",
    rejected: "rejected",
    interview_invitation: "interview_invited",
    additional_info_requested: "information_requested",
    follow_up_required: "awaiting_response",
  };
  const status = map[responseType];
  return status ?? null;
}

export function isTerminalOpportunityStatus(status: string): boolean {
  return ["won", "rejected", "dropped"].includes(status);
}

export function isActiveOpportunityStatus(status: string): boolean {
  return !isTerminalOpportunityStatus(status);
}

export function isTerminalApplicationStatus(status: string): boolean {
  return ["won", "rejected"].includes(status);
}

export function isActiveApplicationStatus(status: string): boolean {
  return !isTerminalApplicationStatus(status);
}
