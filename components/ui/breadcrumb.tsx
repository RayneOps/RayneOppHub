"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
  separator?: ReactNode;
}

export function Breadcrumb({ items, className, separator = <ChevronRight className="h-4 w-4" aria-hidden="true" /> }: BreadcrumbProps) {
  return (
    <nav className={cn("flex items-center gap-1.5 text-body-small", className)} aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5 flex-wrap" role="list">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={index} className="flex items-center gap-1.5" aria-current={isLast ? "page" : undefined}>
              {index > 0 && <span className="text-on-surface-variant" aria-hidden="true">{separator}</span>}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="text-on-surface-variant hover:text-primary transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <span className={cn(isLast ? "text-on-surface font-medium" : "text-on-surface-variant")}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}