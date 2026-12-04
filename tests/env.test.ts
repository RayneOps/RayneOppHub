import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getAllowedUserEmails,
  getDefaultTimezone,
  isAllowlistConfigured,
  isEmailAllowed,
  normalizeEmail,
} from "@/lib/env";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("normalizeEmail", () => {
  it("trims and lowercases valid addresses", () => {
    expect(normalizeEmail("  Usman@Example.COM ")).toBe("usman@example.com");
  });

  it("rejects missing and malformed values", () => {
    expect(normalizeEmail(null)).toBeNull();
    expect(normalizeEmail(undefined)).toBeNull();
    expect(normalizeEmail("")).toBeNull();
    expect(normalizeEmail("not-an-email")).toBeNull();
    expect(normalizeEmail("a@b")).toBeNull();
  });
});

describe("allowlist", () => {
  it("fails closed when the allowlist is unset", () => {
    vi.stubEnv("ALLOWED_USER_EMAILS", "");
    expect(isAllowlistConfigured()).toBe(false);
    expect(isEmailAllowed("usman@example.com")).toBe(false);
  });

  it("fails closed when the allowlist contains only invalid values", () => {
    vi.stubEnv("ALLOWED_USER_EMAILS", " , nope, ,");
    expect(getAllowedUserEmails()).toEqual([]);
    expect(isEmailAllowed("usman@example.com")).toBe(false);
  });

  it("allows only exact normalized matches, case-insensitively", () => {
    vi.stubEnv("ALLOWED_USER_EMAILS", "Usman@Example.com, second@example.com");
    expect(isAllowlistConfigured()).toBe(true);
    expect(isEmailAllowed("usman@example.com")).toBe(true);
    expect(isEmailAllowed("USMAN@EXAMPLE.COM")).toBe(true);
    expect(isEmailAllowed("other@example.com")).toBe(false);
    expect(isEmailAllowed(null)).toBe(false);
  });
});

describe("getDefaultTimezone", () => {
  it("uses a valid configured timezone", () => {
    vi.stubEnv("DEFAULT_TIMEZONE", "Europe/London");
    expect(getDefaultTimezone()).toBe("Europe/London");
  });

  it("falls back when the configured timezone is invalid", () => {
    vi.stubEnv("DEFAULT_TIMEZONE", "Not/AZone");
    expect(getDefaultTimezone()).toBe("Africa/Lagos");
  });
});
