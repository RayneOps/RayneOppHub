"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

export interface Step {
  label: string;
  description?: string;
  icon?: ReactNode;
}

interface StepperProps {
  steps: Step[];
  currentStep: number;
  orientation?: "horizontal" | "vertical";
  className?: string;
}

export function Stepper({ steps, currentStep, orientation = "horizontal", className }: StepperProps) {
  const isHorizontal = orientation === "horizontal";

  return (
    <div className={cn("w-full", className)} role="list" aria-label="Progress steps">
      {steps.map((step, index) => {
        const isActive = index === currentStep;
        const isCompleted = index < currentStep;
        const isLast = index === steps.length - 1;

        return (
          <div key={index} className={cn("flex", isHorizontal ? "flex-1" : "gap-3")} role="listitem">
            <div className={cn("flex items-start gap-3", isHorizontal ? "flex-col items-center" : "")}>
              <div
                className={cn(
                  "relative flex items-center justify-center shrink-0 rounded-full border-2 transition-all",
                  "text-label-small font-medium",
                  isCompleted
                    ? "bg-primary border-primary text-on-primary"
                    : isActive
                    ? "bg-primary border-primary text-on-primary ring-4 ring-primary/20"
                    : "bg-surface-container border-outline text-on-surface-variant"
                )}
                aria-current={isActive ? "step" : undefined}
              >
                {isCompleted ? <Check className="h-4 w-4" aria-hidden="true" /> : <span aria-hidden="true">{index + 1}</span>}
              </div>

              {!isLast && isHorizontal && (
                <div
                  className={cn(
                    "absolute top-[12px] left-1/2 -translate-x-1/2 h-full w-0.5",
                    index < currentStep ? "bg-primary" : "bg-outline-variant"
                  )}
                  aria-hidden="true"
                />
              )}

              <div className={cn("min-w-0", isHorizontal ? "mt-2 text-center" : "mt-0.5")}>
                <p className={cn("font-medium truncate", isActive || isCompleted ? "text-on-surface" : "text-on-surface-variant")}>
                  {step.label}
                </p>
                {step.description && (
                  <p className={cn("mt-0.5 truncate text-body-small", isActive || isCompleted ? "text-on-surface-variant" : "text-muted")}>
                    {step.description}
                  </p>
                )}
              </div>
            </div>

            {!isLast && !isHorizontal && (
              <div
                className={cn("absolute left-[11px] top-6 h-full w-0.5", index < currentStep ? "bg-primary" : "bg-outline-variant")}
                aria-hidden="true"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}