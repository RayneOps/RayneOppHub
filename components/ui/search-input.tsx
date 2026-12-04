"use client";

import { InputHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";
import { MaterialIcon } from "./material-icon";

export interface SearchInputProps extends InputHTMLAttributes<HTMLInputElement> {
  placeholder?: string;
  showSearchIcon?: boolean;
  onClear?: () => void;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, placeholder = "Search...", showSearchIcon = true, onClear, value, onChange, ...props }, ref) => {
    const hasValue = value && (typeof value === 'string' ? value.length : value.toString().length) > 0;

    return (
      <div className={cn("relative w-full", className)}>
        {showSearchIcon && (
          <MaterialIcon name="search" size="base" className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" aria-hidden="true" />
        )}
        <input
          ref={ref}
          type="search"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={cn(
            "w-full min-h-10 rounded-md border border-border-subtle bg-surface text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors",
            showSearchIcon ? "pl-9" : "pl-4",
            "pr-10",
            "py-2"
          )}
          {...props}
        />
        {hasValue && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
            aria-label="Clear search"
          >
            <MaterialIcon name="close" size="sm" />
          </button>
        )}
      </div>
    );
  }
);

SearchInput.displayName = "SearchInput";