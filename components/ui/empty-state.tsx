"use client";

import { HTMLAttributes, forwardRef, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: { label: string; onClick?: () => void; href?: string; variant?: "primary" | "secondary" | "outline" | "ghost" };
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
          className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-outline-variant/50 text-on-surface-variant"
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
      <h3 className="text-title-medium font-semibold text-on-surface">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-body-medium text-on-surface-variant">{description}</p>
      )}
      {action && (
        <Button asChild variant={action.variant || "primary"} size="sm" className="mt-5">
          {action.href ? (
            <a href={action.href}>{action.label}</a>
          ) : (
            <button type="button" onClick={action.onClick}>{action.label}</button>
          )}
        </Button>
      )}
      {children}
    </div>
  )
);
EmptyState.displayName = "EmptyState";

export { EmptyState };