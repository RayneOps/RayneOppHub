import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "error" | "info" | "primary";
  tone?: "neutral" | "amber" | "blue" | "indigo" | "violet" | "cyan" | "sky" | "orange" | "teal" | "green" | "emerald" | "red" | "rose" | "stone";
  size?: "sm" | "md";
  dot?: boolean;
}

const variantStyles = {
  default: "bg-outline-variant text-on-surface-variant",
  primary: "bg-primary-fixed text-on-primary-fixed",
  success: "bg-success-container text-success",
  warning: "bg-warning-container text-warning",
  error: "bg-error-container text-error",
  info: "bg-info-container text-on-info-container",
};

const toneStyles: Record<string, string> = {
  neutral: "bg-outline-variant text-on-surface-variant",
  amber: "bg-warning-container text-warning",
  blue: "bg-primary-fixed text-on-primary-fixed",
  indigo: "bg-primary-fixed text-on-primary-fixed",
  violet: "bg-primary-fixed text-on-primary-fixed",
  cyan: "bg-info-container text-on-info-container",
  sky: "bg-info-container text-on-info-container",
  orange: "bg-warning-container text-warning",
  teal: "bg-success-container text-success",
  green: "bg-success-container text-success",
  emerald: "bg-success-container text-success",
  red: "bg-error-container text-error",
  rose: "bg-error-container text-error",
  stone: "bg-outline-variant text-on-surface-variant",
};

const dotColors: Record<string, string> = {
  default: "bg-outline",
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  info: "bg-primary",
  neutral: "bg-outline",
  amber: "bg-warning",
  blue: "bg-primary",
  indigo: "bg-primary",
  violet: "bg-primary",
  cyan: "bg-primary",
  sky: "bg-primary",
  orange: "bg-warning",
  teal: "bg-success",
  green: "bg-success",
  emerald: "bg-success",
  red: "bg-error",
  rose: "bg-error",
  stone: "bg-outline",
};

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", tone, size = "md", dot = false, children, ...props }, ref) => {
    const effectiveVariant = tone || variant;
    const styles = tone ? toneStyles[effectiveVariant] : variantStyles[effectiveVariant as keyof typeof variantStyles];
    const dotColor = dotColors[effectiveVariant];

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1 rounded-full font-medium ring-1 ring-inset ring-black/[0.04]",
          size === "sm" ? "px-2 py-0.5 text-label-small" : "px-2.5 py-0.5 text-label-medium",
          styles,
          className
        )}
        {...props}
      >
        {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dotColor)} aria-hidden="true" />}
        {children}
      </span>
    );
  }
);
Badge.displayName = "Badge";

export { Badge };