import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: { label: string; href: string; variant?: "default" | "outline" | "ghost" };
}

const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ className, icon, title, description, action, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col items-center justify-center px-4 py-12 text-center", className)}
      {...props}
    >
      {icon && (
        <div
          className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-ink-200/80 bg-ink-50 text-ink-400 shadow-[0_1px_1px_rgba(20,20,18,0.03)] dark:border-ink-700 dark:bg-ink-800/60 dark:text-ink-400"
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
      <h3 className="text-[0.9375rem] font-semibold tracking-[-0.01em] text-ink-900 dark:text-ink-100">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm leading-6 text-ink-500 dark:text-ink-400">{description}</p>
      )}
      {action && (
        <Button asChild variant={action.variant || "default"} size="sm" className="mt-5">
          <a href={action.href}>{action.label}</a>
        </Button>
      )}
      {children}
    </div>
  )
);
EmptyState.displayName = "EmptyState";

export { EmptyState };
