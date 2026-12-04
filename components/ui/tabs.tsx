"use client";

import { ReactNode, useState } from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  value: string;
  label: string;
  icon?: ReactNode;
  count?: number;
  disabled?: boolean;
}

interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (value: string) => void;
  variant?: "underline" | "enclosed" | "segmented";
  className?: string;
  scrollable?: boolean;
}

export function Tabs({
  items,
  value,
  onChange,
  variant = "underline",
  className,
  scrollable = false,
}: TabsProps) {
  const [scrollPos, setScrollPos] = useState({ left: 0, right: 0 });

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    setScrollPos({ left: target.scrollLeft, right: target.scrollWidth - target.scrollLeft - target.clientWidth });
  };

  const variants = {
    underline: "border-b border-outline-variant",
    enclosed: "bg-outline-variant/50 rounded-lg p-1",
    segmented: "bg-outline-variant/50 rounded-lg p-1",
  };

  const tabVariants = {
    underline: (active: boolean) =>
      cn(
        "relative py-3 text-label-large font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
        active
          ? "text-primary border-b-2 border-primary -mb-px"
          : "text-on-surface-variant hover:text-on-surface"
      ),
    enclosed: (active: boolean) =>
      cn(
        "px-4 py-2 rounded-md text-label-large font-medium transition-all",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        active
          ? "bg-surface-container text-primary shadow-elevation-1"
          : "text-on-surface-variant hover:text-on-surface"
      ),
    segmented: (active: boolean) =>
      cn(
        "px-4 py-2 rounded-md text-label-large font-medium transition-all",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        active
          ? "bg-surface-container text-primary shadow-elevation-1"
          : "text-on-surface-variant hover:text-on-surface"
      ),
  };

  return (
    <div className={cn("w-full", className)}>
      <div
        className={cn(
          "flex items-center gap-1",
          variants[variant],
          scrollable && "overflow-x-auto scrollbar-hide pb-1 -mb-1"
        )}
        onScroll={scrollable ? handleScroll : undefined}
        role="tablist"
        aria-label="Tabs"
      >
        {items.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={item.value === value}
            aria-disabled={item.disabled}
            onClick={() => !item.disabled && onChange(item.value)}
            disabled={item.disabled}
            className={cn(
              "flex items-center gap-1.5 whitespace-nowrap shrink-0",
              tabVariants[variant](item.value === value),
              item.disabled && "opacity-50 pointer-events-none"
            )}
          >
            {item.icon && <span className="h-4 w-4 shrink-0" aria-hidden="true">{item.icon}</span>}
            {item.label}
            {item.count !== undefined && (
              <span className={cn("px-1.5 py-0.5 text-label-small rounded-full", item.value === value ? "bg-primary/20 text-primary" : "bg-outline-variant text-on-surface-variant")}>
                {item.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {scrollable && (scrollPos.left > 8 || scrollPos.right > 8) && (
        <div className="flex justify-between h-0 pointer-events-none -mt-1" aria-hidden="true">
          {scrollPos.left > 8 && <div className="w-8 bg-gradient-to-r from-surface to-transparent" />}
          {scrollPos.right > 8 && <div className="w-8 bg-gradient-to-l from-surface to-transparent" />}
        </div>
      )}
    </div>
  );
}