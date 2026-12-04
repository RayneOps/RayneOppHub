"use client";

import { ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

export interface AccordionItem {
  value: string;
  title: string;
  content: ReactNode;
  disabled?: boolean;
}

interface AccordionProps {
  items: AccordionItem[];
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  multiple?: boolean;
  className?: string;
}

function getInitialValue(value?: string | string[], multiple?: boolean): string[] {
  if (multiple) {
    if (Array.isArray(value)) return value;
    if (typeof value === "string") return [value];
    return [];
  }
  if (typeof value === "string") return [value];
  return [];
}

export function Accordion({ items, value, onChange, multiple = false, className }: AccordionProps) {
  const [openValues, setOpenValues] = useState<string[]>(() => getInitialValue(value, multiple));

  const toggle = (itemValue: string) => {
    let newValues: string[];
    if (multiple) {
      newValues = openValues.includes(itemValue)
        ? openValues.filter((v) => v !== itemValue)
        : [...openValues, itemValue];
    } else {
      newValues = openValues.includes(itemValue) ? [] : [itemValue];
    }
    setOpenValues(newValues);
    onChange?.(multiple ? newValues : newValues[0]);
  };

  return (
    <div className={cn("border border-outline-variant rounded-lg bg-surface-container-lowest overflow-hidden", className)} role="region" aria-label="Accordion">
      {items.map((item) => {
        const isOpen = openValues.includes(item.value);
        return (
          <div key={item.value} className="border-t border-outline-variant first:border-t-0" role="heading" aria-level={3}>
            <button
              type="button"
              onClick={() => !item.disabled && toggle(item.value)}
              disabled={item.disabled}
              className={cn(
                "w-full flex items-center justify-between gap-4 px-4 py-4 text-left text-title-small font-medium transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset",
                isOpen ? "text-on-surface bg-outline-variant/50" : "text-on-surface hover:bg-outline-variant/50",
                item.disabled && "opacity-50 pointer-events-none text-on-surface-variant"
              )}
              aria-expanded={isOpen}
              aria-controls={`accordion-content-${item.value}`}
              id={`accordion-trigger-${item.value}`}
            >
              <span>{item.title}</span>
              <ChevronDown
                className={cn("h-5 w-5 shrink-0 text-on-surface-variant transition-transform", isOpen && "rotate-180")}
                aria-hidden="true"
              />
            </button>
            <div
              id={`accordion-content-${item.value}`}
              role="region"
              aria-labelledby={`accordion-trigger-${item.value}`}
              className={cn(
                "overflow-hidden transition-all duration-200 ease-out",
                isOpen ? "max-h-96 opacity-100 pb-4" : "max-h-0 opacity-0"
              )}
            >
              <div className="px-4 text-body-medium text-on-surface-variant">{item.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}