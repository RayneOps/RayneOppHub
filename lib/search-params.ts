export type RawSearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export function toParamRecord(params: { [key: string]: string | string[] | undefined }): Record<string, string | undefined> {
  const result: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string" && value.length > 0) result[key] = value;
    else if (Array.isArray(value) && value[0]) result[key] = value[0];
  }
  return result;
}

export function clampPage(value: string | undefined, totalPages?: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  const page = Math.floor(parsed);
  return totalPages ? Math.min(page, Math.max(1, totalPages)) : page;
}

export function isOpportunitySort(value: string | undefined): value is "deadline" | "discovery" | "title" | "created" {
  return value === "deadline" || value === "discovery" || value === "title" || value === "created";
}

export function isSortDirection(value: string | undefined): value is "asc" | "desc" {
  return value === "asc" || value === "desc";
}

export function isDeadlineFilter(value: string | undefined): value is "all" | "overdue" | "next_7" | "next_30" | "none" {
  return value === "all" || value === "overdue" || value === "next_7" || value === "next_30" || value === "none";
}
