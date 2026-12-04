"use client";

import { ButtonHTMLAttributes, Children, cloneElement, forwardRef, isValidElement, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive" | "link";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
  asChild?: boolean;
  children?: ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, asChild, children, ...props }, ref) => {
    const base = "inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-150 active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50";

    const variants = {
      primary: "bg-primary text-on-primary shadow-[0_1px_2px_rgba(45,20,74,0.28),inset_0_1px_0_rgba(255,255,255,0.12)] hover:bg-primary-container dark:hover:bg-primary",
      secondary: "bg-primary-fixed text-on-primary-fixed shadow-elevation-1 hover:bg-primary-container/80 dark:bg-primary-container dark:text-on-primary",
      outline: "border border-outline-variant bg-surface-container-lowest text-on-surface shadow-elevation-1 hover:border-primary/40 hover:bg-primary-tint/60 dark:border-outline dark:hover:border-primary/50",
      ghost: "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface dark:hover:bg-outline-variant",
      destructive: "bg-error text-on-error shadow-[0_1px_2px_rgba(186,26,26,0.25)] hover:bg-error/90 dark:hover:bg-error",
      link: "text-primary underline-offset-4 hover:underline",
    };

    const sizes = {
      sm: "h-8 rounded-md px-3 text-label-large",
      md: "h-10 rounded-md px-4 text-label-large",
      lg: "h-12 rounded-lg px-6 text-title-medium",
      icon: "h-10 w-10 rounded-md p-0",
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
            className="h-4 w-4 animate-spin"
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