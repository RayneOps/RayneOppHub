export function isValidTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function getTodayInTimeZone(timeZone: string): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const year = parts.find((p) => p.type === "year")?.value ?? "";
    const month = parts.find((p) => p.type === "month")?.value ?? "";
    const day = parts.find((p) => p.type === "day")?.value ?? "";
    return `${year}-${month}-${day}`;
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function diffDays(fromStr: string, toStr: string): number {
  const from = new Date(`${fromStr}T00:00:00Z`).getTime();
  const to = new Date(`${toStr}T00:00:00Z`).getTime();
  return Math.round((to - from) / 86400000);
}

export function isOverdue(dateStr: string, timeZone: string): boolean {
  const today = getTodayInTimeZone(timeZone);
  return diffDays(today, dateStr) < 0;
}

export function isDueSoon(dateStr: string, timeZone: string, days: number): boolean {
  const today = getTodayInTimeZone(timeZone);
  const diff = diffDays(today, dateStr);
  return diff >= 0 && diff <= days;
}

export function formatDate(dateStr: string, options?: Intl.DateTimeFormatOptions): string {
  const defaultOpts: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
  };
  return new Date(`${dateStr}T00:00:00Z`).toLocaleDateString(undefined, options ?? defaultOpts);
}

export function formatDateLong(dateStr: string): string {
  return formatDate(dateStr, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

export function formatDeadline(dateStr: string | null, timeStr: string | null, timeZone: string): string {
  if (!dateStr) return "No deadline";
  const datePart = formatDateLong(dateStr);
  if (!timeStr) return `${datePart} (${timeZone})`;
  const [h, m] = timeStr.split(":").map(Number);
  const timePart = `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
  return `${datePart} \u00b7 ${timePart} (${timeZone})`;
}

export function relativeDeadline(dateStr: string, timeZone: string): { label: string; variant: "overdue" | "today" | "tomorrow" | "soon" | "future" } {
  const today = getTodayInTimeZone(timeZone);
  const diff = diffDays(today, dateStr);
  if (diff < 0) return { label: `${Math.abs(diff)} day${diff === -1 ? "" : "s"} overdue`, variant: "overdue" };
  if (diff === 0) return { label: "Today", variant: "today" };
  if (diff === 1) return { label: "Tomorrow", variant: "tomorrow" };
  if (diff <= 7) return { label: `In ${diff} days`, variant: "soon" };
  return { label: formatDate(dateStr), variant: "future" };
}

export function formatMoney(value: number | null, currency: string = "USD"): string {
  if (value === null || value === undefined) return "\u2014";
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString()}`;
  }
}

export function formatTime(timeStr: string): string {
  const [hours, minutes] = timeStr.split(":");
  if (hours === undefined || minutes === undefined) return timeStr;
  return `${hours.padStart(2, "0")}:${minutes}`;
}

export function formatDateTime(isoString: string, timeZone: string): string {
  return new Date(isoString).toLocaleString(undefined, {
    timeZone,
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function monthGrid(year: number, monthIndex: number): { date: string; isCurrentMonth: boolean }[][] {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1));
  const startOffset = (firstDay.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const grid: { date: string; isCurrentMonth: boolean }[][] = [];
  let day = 1 - startOffset;
  for (let week = 0; week < 6; week++) {
    const row: { date: string; isCurrentMonth: boolean }[] = [];
    for (let i = 0; i < 7; i++) {
      if (day >= 1 && day <= daysInMonth) {
        row.push({ date: `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`, isCurrentMonth: true });
      } else {
        const adj = new Date(firstDay);
        adj.setUTCDate(day);
        row.push({ date: adj.toISOString().slice(0, 10), isCurrentMonth: false });
      }
      day++;
    }
    grid.push(row);
    if (day > daysInMonth + startOffset && week >= 4) break;
  }
  return grid;
}

export function getMonthName(monthIndex: number): string {
  return new Date(2000, monthIndex, 1).toLocaleString(undefined, { month: "long" });
}

export function parseDateSafe(str: string): Date | null {
  const m = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return isNaN(d.getTime()) ? null : d;
}

export function parseTimeSafe(str: string): { hours: number; minutes: number } | null {
  const m = str.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]), mi = Number(m[2]);
  if (h < 0 || h > 23 || mi < 0 || mi > 59) return null;
  return { hours: h, minutes: mi };
}
