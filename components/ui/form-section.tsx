import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FormSectionProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function FormSection({ title, description, icon, children, className }: FormSectionProps) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border border-ink-200/90 bg-white shadow-[0_1px_2px_rgba(20,20,18,0.03)] dark:border-ink-800 dark:bg-ink-900",
        className
      )}
    >
      <header className="border-b border-ink-100/90 px-5 py-4 dark:border-ink-800">
        <h2 className="flex items-center gap-2 text-[13px] font-semibold tracking-[-0.01em] text-ink-900 dark:text-ink-100">
          {icon && <span className="text-ink-400 dark:text-ink-500">{icon}</span>}
          {title}
        </h2>
        {description && <p className="mt-1 text-[11px] text-ink-500 dark:text-ink-400">{description}</p>}
      </header>
      <div className="space-y-4 p-5">{children}</div>
    </section>
  );
}
