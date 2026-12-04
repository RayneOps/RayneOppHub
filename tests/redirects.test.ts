import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "@/lib/redirects";

describe("safeRedirectPath", () => {
  it("accepts internal paths", () => {
    expect(safeRedirectPath("/dashboard")).toBe("/dashboard");
    expect(safeRedirectPath("/applications/123?tab=notes")).toBe("/applications/123?tab=notes");
  });

  it("rejects absolute and protocol-relative URLs", () => {
    expect(safeRedirectPath("https://evil.example")).toBe("/");
    expect(safeRedirectPath("//evil.example")).toBe("/");
    expect(safeRedirectPath("/\\evil.example")).toBe("/");
  });

  it("rejects encoded redirect tricks", () => {
    expect(safeRedirectPath("/%2F%2Fevil.example")).toBe("/");
    expect(safeRedirectPath("/%5Cevil.example")).toBe("/");
    expect(safeRedirectPath("/%E0%A4%A")).toBe("/");
  });

  it("rejects control characters and missing values", () => {
    expect(safeRedirectPath("/ok\nSet-Cookie: x")).toBe("/");
    expect(safeRedirectPath(null)).toBe("/");
    expect(safeRedirectPath(undefined, "/home")).toBe("/home");
    expect(safeRedirectPath("", "/home")).toBe("/home");
  });
});
