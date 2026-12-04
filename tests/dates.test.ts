import { describe, expect, it } from "vitest";
import { addDays, diffDays, formatTime, monthGrid, parseDateSafe, parseTimeSafe } from "@/lib/dates";

describe("date arithmetic", () => {
  it("adds days across month and year boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2028-03-01", -1)).toBe("2028-02-29");
  });

  it("calculates day differences", () => {
    expect(diffDays("2026-12-03", "2026-12-03")).toBe(0);
    expect(diffDays("2026-12-03", "2026-12-10")).toBe(7);
    expect(diffDays("2026-12-10", "2026-12-03")).toBe(-7);
  });
});

describe("monthGrid", () => {
  it("starts on Monday and includes every day of the month", () => {
    const grid = monthGrid(2026, 11);
    const cells = grid.flat();
    expect(cells[0].date).toBe("2026-11-30");
    expect(cells[0].isCurrentMonth).toBe(false);
    const current = cells.filter((cell) => cell.isCurrentMonth);
    expect(current).toHaveLength(31);
    expect(current[0].date).toBe("2026-12-01");
    expect(current.at(-1)?.date).toBe("2026-12-31");
  });
});

describe("parsing helpers", () => {
  it("parses valid dates and times only", () => {
    expect(parseDateSafe("2026-12-03")).toBeInstanceOf(Date);
    expect(parseDateSafe("03/12/2026")).toBeNull();
    expect(parseTimeSafe("23:59")).toEqual({ hours: 23, minutes: 59 });
    expect(parseTimeSafe("24:00")).toBeNull();
    expect(formatTime("9:05")).toBe("09:05");
  });
});
