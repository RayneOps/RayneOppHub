import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: string;
  size?: "sm" | "md";
  dot?: boolean;
}

const tones: Record<string, string> = {
  neutral: "bg-ink-100 text-ink-700 ring-ink-200/70 dark:bg-ink-800 dark:text-ink-300 dark:ring-ink-700",
  amber: "bg-amber-100 text-amber-700 ring-amber-600/10 dark:bg-amber-900/60 dark:text-amber-200 dark:ring-amber-500/20",
  blue: "bg-blue-100 text-blue-700 ring-blue-600/10 dark:bg-blue-900/60 dark:text-blue-200 dark:ring-blue-500/20",
  indigo: "bg-indigo-100 text-indigo-700 ring-indigo-600/10 dark:bg-indigo-900/60 dark:text-indigo-200 dark:ring-indigo-500/20",
  violet: "bg-violet-100 text-violet-700 ring-violet-600/10 dark:bg-violet-900/60 dark:text-violet-200 dark:ring-violet-500/20",
  cyan: "bg-cyan-100 text-cyan-700 ring-cyan-600/10 dark:bg-cyan-900/60 dark:text-cyan-200 dark:ring-cyan-500/20",
  sky: "bg-sky-100 text-sky-700 ring-sky-600/10 dark:bg-sky-900/60 dark:text-sky-200 dark:ring-sky-500/20",
  orange: "bg-orange-100 text-orange-700 ring-orange-600/10 dark:bg-orange-900/60 dark:text-orange-200 dark:ring-orange-500/20",
  teal: "bg-teal-100 text-teal-700 ring-teal-600/10 dark:bg-teal-900/60 dark:text-teal-200 dark:ring-teal-500/20",
  green: "bg-green-100 text-green-700 ring-green-600/10 dark:bg-green-900/60 dark:text-green-200 dark:ring-green-500/20",
  emerald: "bg-emerald-100 text-emerald-700 ring-emerald-600/10 dark:bg-emerald-900/60 dark:text-emerald-200 dark:ring-emerald-500/20",
  red: "bg-rose-100 text-rose-700 ring-rose-600/10 dark:bg-rose-900/60 dark:text-rose-200 dark:ring-rose-500/20",
  rose: "bg-rose-100 text-rose-700 ring-rose-600/10 dark:bg-rose-900/60 dark:text-rose-200 dark:ring-rose-500/20",
  stone: "bg-stone-100 text-stone-700 ring-stone-600/10 dark:bg-stone-900/60 dark:text-stone-200 dark:ring-stone-500/20",
};

const dotColors: Record<string, string> = {
  neutral: "bg-ink-400",
  amber: "bg-amber-500",
  blue: "bg-blue-500",
  indigo: "bg-indigo-500",
  violet: "bg-violet-500",
  cyan: "bg-cyan-500",
  sky: "bg-sky-500",
  orange: "bg-orange-500",
  teal: "bg-teal-500",
  green: "bg-green-500",
  emerald: "bg-emerald-500",
  red: "bg-rose-500",
  rose: "bg-rose-500",
  stone: "bg-stone-500",
};

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, tone = "neutral", size = "md", dot = false, children, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-medium ring-1 ring-inset",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-0.5 text-xs",
        tones[tone] ?? tones.neutral,
        className
      )}
      {...props}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dotColors[tone] ?? dotColors.neutral)} aria-hidden="true" />}
      {children}
    </span>
  )
);
Badge.displayName = "Badge";

export { Badge };
export { getStatusLabel, getStatusTone } from "@/lib/constants";
