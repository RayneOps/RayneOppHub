"use client";

import { TextareaHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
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
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            "min-h-20 w-full resize-y rounded-lg border border-ink-300/90 bg-white px-3 py-2.5 text-sm leading-6 text-ink-900 shadow-[0_1px_1px_rgba(20,20,18,0.02)] outline-none transition-[border-color,box-shadow] duration-150",
            "placeholder:text-ink-400 dark:border-ink-700 dark:bg-ink-950/40 dark:text-ink-100 dark:placeholder:text-ink-500",
            "focus:border-forest-600 focus:shadow-[0_0_0_3px_rgba(30,92,74,0.09)] dark:focus:border-forest-400 dark:focus:shadow-[0_0_0_3px_rgba(63,155,124,0.12)]",
            "disabled:cursor-not-allowed disabled:bg-ink-100 disabled:text-ink-500 dark:disabled:bg-ink-800",
            error && "border-rose-500 focus:border-rose-500 focus:shadow-[0_0_0_3px_rgba(225,29,72,0.1)]",
            className
          )}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          {...props}
        />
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
Textarea.displayName = "Textarea";

export { Textarea };
