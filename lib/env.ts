function getPublicUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || undefined;
}

function getPublicAnonKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    undefined
  );
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getPublicUrl() && getPublicAnonKey());
}

export function getSupabaseEnv(): { url: string; key: string } | null {
  const url = getPublicUrl();
  const key = getPublicAnonKey();
  if (!url || !key) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
  } catch {
    return null;
  }
  return { url, key };
}

/**
 * Normalises an email address for comparison. Returns null for missing or
 * malformed values so callers never have to use non-null assertions.
 */
export function normalizeEmail(email: string | null | undefined): string | null {
  if (typeof email !== "string") return null;
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return null;
  return normalized;
}

export function getAllowedUserEmails(): string[] {
  const raw = process.env.ALLOWED_USER_EMAILS;
  if (!raw) return [];
  const seen = new Set<string>();
  for (const part of raw.split(",")) {
    const email = normalizeEmail(part);
    if (email) seen.add(email);
  }
  return [...seen];
}

export function isAllowlistConfigured(): boolean {
  return getAllowedUserEmails().length > 0;
}

/**
 * Fail-closed allowlist. When ALLOWED_USER_EMAILS is unset, empty or contains
 * only invalid values, no account is allowed. The private workspace must never
 * become readable simply because configuration is missing.
 */
export function isEmailAllowed(email: string | null | undefined): boolean {
  const allowed = getAllowedUserEmails();
  if (allowed.length === 0) return false;
  const normalized = normalizeEmail(email);
  if (!normalized) return false;
  return allowed.includes(normalized);
}

export function getSignInRedirectUrl(): string {
  const base = process.env.NEXT_PUBLIC_APP_URL?.trim();
  return base ? `${base.replace(/\/$/, "")}/login` : "/login";
}

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL?.trim() ?? "";
}

export function getDefaultTimezone(): string {
  const configured = process.env.DEFAULT_TIMEZONE?.trim();
  if (configured) {
    try {
      new Intl.DateTimeFormat(undefined, { timeZone: configured });
      return configured;
    } catch {
      // fall through to a sensible default
    }
  }
  return "Africa/Lagos";
}
