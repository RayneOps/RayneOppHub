"use client";

import { HTMLAttributes, forwardRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  fallback?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

const sizes = {
  sm: "h-7 w-7 text-label-small",
  md: "h-9 w-9 text-label-medium",
  lg: "h-11 w-11 text-title-small",
  xl: "h-14 w-14 text-title-medium",
};

const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, alt, fallback, size = "md", ...props }, ref) => {
    const [imgError, setImgError] = useState(false);

    if (src && !imgError) {
      return (
        <div
          ref={ref}
          className={cn("relative inline-flex shrink-0 overflow-hidden rounded-full bg-outline-variant", sizes[size], className)}
          {...props}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt || ""}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
            aria-hidden={!!fallback}
          />
        </div>
      );
    }

    const initials = fallback
      ? fallback
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2)
      : "?";

    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center shrink-0 rounded-full bg-primary-fixed text-on-primary-fixed font-medium",
          sizes[size],
          className
        )}
        {...props}
      >
        {initials}
      </div>
    );
  }
);
Avatar.displayName = "Avatar";

export { Avatar };