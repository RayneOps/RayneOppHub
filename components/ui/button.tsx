"use client";

import { ButtonHTMLAttributes, Children, cloneElement, forwardRef, isValidElement, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "destructive" | "link";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  asChild?: boolean;
  children?: ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", loading, disabled, asChild, children, ...props }, ref) => {
    const base =
      "inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-150 active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100 disabled:pointer-events-none disabled:opacity-50 dark:focus-visible:ring-forest-400 dark:focus-visible:ring-offset-ink-950";
    const variants = {
      default:
        "bg-forest-700 text-white shadow-[0_1px_2px_rgba(12,42,34,0.3)] hover:bg-forest-800 dark:bg-forest-500 dark:hover:bg-forest-400 dark:text-forest-950",
      outline:
        "border border-ink-300 bg-white text-ink-800 shadow-[0_1px_1px_rgba(20,20,18,0.025)] hover:border-ink-400 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200 dark:hover:border-ink-600 dark:hover:bg-ink-800",
      ghost:
        "text-ink-700 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-800 dark:hover:text-ink-100",
      destructive:
        "bg-rose-600 text-white shadow-[0_1px_2px_rgba(225,29,72,0.25)] hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600",
      link: "text-forest-700 underline-offset-4 hover:underline dark:text-forest-300",
    };
    const sizes = {
      sm: "h-8 rounded-lg px-3 text-[13px]",
      md: "h-9 rounded-lg px-3.5 text-sm",
      lg: "h-11 rounded-xl px-5 text-sm",
    };
    const classes = cn(base, variants[variant], sizes[size], className);

    if (asChild) {
      const child = Children.only(children);
      if (!isValidElement(child)) return null;
      const childProps = child.props as { className?: string };
      return cloneElement(child as ReactElement<{ className?: string }>, {
        ...(props as Record<string, unknown>),
        className: cn(classes, childProps.className),
      });
    }

    return (
      <button
        ref={ref}
        className={classes}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {loading && (
          <svg
            className="h-3.5 w-3.5 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" strokeWidth="4" />
            <path className="opacity-75" d="M12 2a10 10 0 0 1 10 10" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button };
