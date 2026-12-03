import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  description?: string;
  action?: ReactNode;
  count?: number;
  className?: string;
}

export function SectionHeading({ title, description, action, count, className }: SectionHeadingProps) {
  return (
    <div className={cn("flex items-start justify-between gap-3", className)}>
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-[0.9375rem] font-semibold tracking-[-0.015em] text-ink-900 dark:text-ink-100">
          {title}
          {typeof count === "number" && (
            <span className="rounded-md bg-ink-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-500 dark:bg-ink-800 dark:text-ink-400">
              {count}
            </span>
          )}
        </h2>
        {description && <p className="mt-0.5 text-xs leading-5 text-ink-500 dark:text-ink-400">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
