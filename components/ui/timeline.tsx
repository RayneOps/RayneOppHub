"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TimelineItem {
  time: string;
  title: string;
  description?: string;
  icon?: ReactNode;
  variant?: "default" | "success" | "warning" | "error";
}

interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

const variantColors = {
  default: "border-outline bg-primary text-on-primary",
  success: "border-success bg-success text-on-success",
  warning: "border-warning bg-warning text-on-warning",
  error: "border-error bg-error text-on-error",
};

export function Timeline({ items, className }: TimelineProps) {
  return (
    <div className={cn("space-y-6", className)} role="list" aria-label="Timeline">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <div key={index} className="relative flex gap-4" role="listitem">
            <div className="relative flex shrink-0 flex-col items-center">
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-label-small font-medium",
                  variantColors[item.variant || "default"]
                )}
                aria-hidden="true"
              >
                {item.icon}
              </div>
              {!isLast && (
                <div className="absolute top-8 left-3.5 h-full w-0.5 bg-outline-variant" aria-hidden="true" />
              )}
            </div>
            <div className="flex-1 min-w-0 pt-1">
              <div className="flex items-baseline gap-2">
                <p className="text-label-large font-medium text-on-surface">{item.title}</p>
                <time className="text-body-small text-on-surface-variant whitespace-nowrap">{item.time}</time>
              </div>
              {item.description && (
                <p className="mt-1 text-body-medium text-on-surface-variant">{item.description}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}