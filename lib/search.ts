/**
 * Sanitises user-entered search text before it is interpolated into PostgREST
 * filters. Commas and parentheses have meaning in PostgREST `or` expressions
 * and `%`/`_` are SQL LIKE wildcards, so they are removed or escaped.
 */
export function sanitizeSearch(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .trim()
    .slice(0, 100)
    .replace(/[(),*\\"']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function likePattern(term: string): string {
  return `%${term.replace(/[\\%_]/g, "\\$&")}%`;
}

export function buildOrSearch(fields: string[], term: string): string | null {
  const sanitized = sanitizeSearch(term);
  if (!sanitized) return null;
  const pattern = likePattern(sanitized);
  return fields.map((field) => `${field}.ilike.${pattern}`).join(",");
}
