"use client";

import { HTMLAttributes, forwardRef } from "react";
import {
  ArrowUp,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  CircleDot,
  ClipboardList,
  Clock,
  Globe,
  Mail,
  Phone,
  Plus,
  Search,
  Send,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface MaterialIconProps extends HTMLAttributes<HTMLSpanElement> {
  name: string;
  size?: "xs" | "sm" | "base" | "lg" | "xl";
}

/**
 * Icon names follow the Material naming used in the Stitch designs, rendered
 * with lucide-react so no external icon font is needed.
 */
const icons: Record<string, LucideIcon> = {
  add: Plus,
  arrow_upward: ArrowUp,
  assignment: ClipboardList,
  calendar_today: CalendarDays,
  check_circle: CheckCircle2,
  check_circle_outline: CheckCircle2,
  close: X,
  email: Mail,
  event: CalendarClock,
  language: Globe,
  people: Users,
  person_add: UserPlus,
  phone: Phone,
  schedule: Clock,
  search: Search,
  send: Send,
};

const pixelSize = { xs: 14, sm: 16, base: 20, lg: 24, xl: 28 } as const;

export const MaterialIcon = forwardRef<HTMLSpanElement, MaterialIconProps>(
  ({ className, name, size = "base", ...props }, ref) => {
    const Icon = icons[name] ?? CircleDot;
    const px = pixelSize[size];
    return (
      <span ref={ref} className={cn("inline-flex shrink-0 items-center justify-center align-middle", className)} {...props}>
        <Icon width={px} height={px} strokeWidth={1.8} aria-hidden="true" />
      </span>
    );
  }
);

MaterialIcon.displayName = "MaterialIcon";
