"use client";

import { SelectHTMLAttributes, forwardRef } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: readonly { value: string; label: string }[];
  placeholder?: string;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, options, placeholder, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-[13px] font-medium text-ink-800 dark:text-ink-200"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={inputId}
            className={cn(
              "h-10 w-full appearance-none rounded-lg border border-ink-300/90 bg-white px-3 pr-9 text-sm text-ink-900 shadow-[0_1px_1px_rgba(20,20,18,0.02)] outline-none transition-[border-color,box-shadow] duration-150",
              "dark:border-ink-700 dark:bg-ink-950/40 dark:text-ink-100",
              "focus:border-forest-600 focus:shadow-[0_0_0_3px_rgba(30,92,74,0.09)] dark:focus:border-forest-400 dark:focus:shadow-[0_0_0_3px_rgba(63,155,124,0.12)]",
              "disabled:cursor-not-allowed disabled:bg-ink-100 disabled:text-ink-500 dark:disabled:bg-ink-800",
              error && "border-rose-500 focus:border-rose-500 focus:shadow-[0_0_0_3px_rgba(225,29,72,0.1)]",
              className
            )}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400 dark:text-ink-500"
            aria-hidden="true"
          />
        </div>
        {error && (
          <p id={`${inputId}-error`} className="mt-1.5 text-[13px] text-rose-600 dark:text-rose-400" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={`${inputId}-hint`} className="mt-1.5 text-xs leading-5 text-ink-500 dark:text-ink-400">
            {hint}
          </p>
        )}
      </div>
    );
  }
);
Select.displayName = "Select";

export { Select };
