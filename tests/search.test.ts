import { describe, expect, it } from "vitest";
import { buildOrSearch, likePattern, sanitizeSearch } from "@/lib/search";

describe("sanitizeSearch", () => {
  it("trims and caps length", () => {
    expect(sanitizeSearch("  scholarship  ")).toBe("scholarship");
    expect(sanitizeSearch("a".repeat(200))).toHaveLength(100);
  });

  it("strips PostgREST expression characters", () => {
    expect(sanitizeSearch("foo,bar(baz)qux*")).toBe("foo bar baz qux");
    expect(sanitizeSearch('a"b\'c\\d')).toBe("a b c d");
  });

  it("ignores non-string input", () => {
    expect(sanitizeSearch(null)).toBe("");
    expect(sanitizeSearch(42)).toBe("");
  });
});

describe("likePattern", () => {
  it("wraps terms and escapes SQL wildcards", () => {
    expect(likePattern("grant")).toBe("%grant%");
    expect(likePattern("100%")).toBe("%100\\%%");
    expect(likePattern("a_b")).toBe("%a\\_b%");
  });
});

describe("buildOrSearch", () => {
  it("returns null for empty terms", () => {
    expect(buildOrSearch(["title"], "   ")).toBeNull();
  });

  it("builds escaped ilike clauses", () => {
    expect(buildOrSearch(["title", "organisation"], "open,orbit")).toBe(
      "title.ilike.%open orbit%,organisation.ilike.%open orbit%"
    );
  });
});
