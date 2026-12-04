"use client";

import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "circular" | "rectangular";
  width?: string | number;
  height?: string | number;
  lines?: number;
}

export function Skeleton({ className, variant = "text", width, height, lines = 1, ...props }: SkeletonProps) {
  if (variant === "circular") {
    return (
      <div
        className={cn("rounded-full bg-outline-variant animate-pulse", className)}
        style={{ width, height }}
        {...props}
      />
    );
  }

  if (variant === "rectangular") {
    return (
      <div
        className={cn("rounded-md bg-outline-variant animate-pulse", className)}
        style={{ width, height }}
        {...props}
      />
    );
  }

  // Text variant - multiple lines
  return (
    <div className={cn("space-y-2", className)} {...props}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={cn("rounded bg-outline-variant animate-pulse", i === lines - 1 && "w-3/4")}
          style={{ width: i === lines - 1 ? width : undefined, height: "1rem" }}
        />
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="rounded-lg border border-outline-variant bg-surface-container p-4 space-y-4 animate-pulse">
      <div className="flex items-center gap-4">
        <Skeleton variant="circular" width={48} height={48} />
        <div className="space-y-2 flex-1">
          <Skeleton variant="text" width="40%" />
          <Skeleton variant="text" width="60%" />
        </div>
      </div>
      <Skeleton variant="text" lines={3} />
    </div>
  );
}

export function TableRowSkeleton(columns = 5) {
  return (
    <tr className="border-b border-outline-variant animate-pulse">
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <Skeleton variant="text" width="80%" />
        </td>
      ))}
    </tr>
  );
}

export function ListItemSkeleton() {
  return (
    <div className="flex items-center gap-3 p-3 animate-pulse">
      <Skeleton variant="circular" width={40} height={40} />
      <div className="flex-1 space-y-1">
        <Skeleton variant="text" width="50%" />
        <Skeleton variant="text" width="70%" />
      </div>
    </div>
  );
}