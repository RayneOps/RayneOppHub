import Link from "next/link";
import { AlertTriangle, Bell, Calendar, ChevronRight, Clock, Flag, MessageSquare, Sparkles, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NotificationItem } from "@/lib/notifications";
import type { UserSettings } from "@/lib/supabase/types";
import { formatDateLong } from "@/lib/dates";

interface DailyBriefProps {
  dueToday: NotificationItem[];
  notifications: NotificationItem[];
  settings: UserSettings;
  today: string;
}

const kindIcons: Record<string, React.ReactNode> = {
  deadline: <Target className="h-3.5 w-3.5" />,
  reminder: <Clock className="h-3.5 w-3.5" />,
  follow_up: <Flag className="h-3.5 w-3.5" />,
  decision: <Calendar className="h-3.5 w-3.5" />,
  discovery: <Sparkles className="h-3.5 w-3.5" />,
  response: <MessageSquare className="h-3.5 w-3.5" />,
  prep: <AlertTriangle className="h-3.5 w-3.5" />,
};

const severityClasses: Record<string, string> = {
  overdue: "bg-rose-400/15 text-rose-200 ring-rose-300/20",
  due_soon: "bg-amber-400/15 text-amber-200 ring-amber-300/20",
  info: "bg-white/10 text-white/70 ring-white/15",
};

export function DailyBrief({ dueToday, notifications, settings, today }: DailyBriefProps) {
  if (!settings.daily_brief_enabled) return null;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-forest-800/60 bg-gradient-to-br from-forest-900 via-forest-800 to-forest-950 text-white shadow-[0_18px_50px_-30px_rgba(12,42,34,0.9)] dark:border-forest-700">
      <div className="pointer-events-none absolute inset-0 grid-noise opacity-[0.35]" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-forest-400/10 blur-3xl" aria-hidden="true" />

      <div className="relative flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-forest-200/80">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/10 ring-1 ring-inset ring-white/10">
                <Target className="h-3 w-3" aria-hidden="true" />
              </span>
              Daily brief
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-[-0.03em] text-white">
              {dueToday.length === 0 ? "Nothing needs you right now." : `${dueToday.length} thing${dueToday.length === 1 ? "" : "s"} need your attention.`}
            </h2>
            <p className="mt-1 text-[13px] text-forest-100/65">{formatDateLong(today)}</p>
          </div>
          <Link
            href="/notifications"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 self-start rounded-lg border border-white/15 bg-white/[0.07] px-3 text-[12px] font-medium text-forest-50 backdrop-blur-sm transition-colors hover:border-white/25 hover:bg-white/[0.12]"
          >
            <Bell className="h-3.5 w-3.5" aria-hidden="true" />
            {notifications.length} notification{notifications.length === 1 ? "" : "s"}
          </Link>
        </div>

        {dueToday.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-4">
            <p className="text-[13px] leading-6 text-forest-100/70">
              No deadlines, follow-ups, or reminders are due today. Use the space to move something meaningful forward.
            </p>
          </div>
        ) : (
          <ul className="grid gap-1.5 md:grid-cols-2" role="list">
            {dueToday.slice(0, 6).map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="group flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.055] p-3 transition-[background-color,border-color] hover:border-white/15 hover:bg-white/[0.095]"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.08] text-forest-100 ring-1 ring-inset ring-white/10">
                    {kindIcons[item.kind]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[13px] font-medium text-white group-hover:underline">{item.title}</span>
                      <span
                        className={cn(
                          "ml-auto shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide ring-1 ring-inset",
                          severityClasses[item.severity] ?? severityClasses.info
                        )}
                      >
                        {item.severity === "overdue" ? "Overdue" : item.severity === "due_soon" ? "Due soon" : "Info"}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-forest-100/60">{item.description}</span>
                  </span>
                  <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-forest-200/40 transition-transform group-hover:translate-x-0.5 group-hover:text-forest-100/80" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}

        {dueToday.length > 6 && (
          <Link href="/notifications" className="text-center text-[12px] font-medium text-forest-200/80 hover:text-white">
            View all {dueToday.length} items
          </Link>
        )}
      </div>
    </section>
  );
}
