"use client";

import { Fragment, ReactNode, useState, useRef, useEffect, isValidElement, cloneElement } from "react";
import { cn } from "@/lib/utils";
import { createPortal } from "react-dom";

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  position?: "top" | "bottom" | "left" | "right";
  delay?: number;
}

const positions = {
  top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
  bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
  left: "right-full top-1/2 -translate-y-1/2 mr-2",
  right: "left-full top-1/2 -translate-y-1/2 ml-2",
};

const arrows = {
  top: "top-full left-1/2 -translate-x-1/2 border-t-primary",
  bottom: "bottom-full left-1/2 -translate-x-1/2 border-b-primary",
  left: "left-full top-1/2 -translate-y-1/2 border-l-primary",
  right: "right-full top-1/2 -translate-y-1/2 border-r-primary",
};

export function Tooltip({ content, children, position = "top", delay = 200 }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | number>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const childRef = useRef<HTMLElement>(null);

  const show = () => {
    timeoutRef.current = setTimeout(() => setOpen(true), delay);
  };

  const hide = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setOpen(false);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const childWithRef = isValidElement(children)
    ? cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        ref: childRef,
        onMouseEnter: show,
        onMouseLeave: hide,
        onFocus: show,
        onBlur: hide,
      })
    : (
        <span ref={childRef} onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
          {children}
        </span>
      );

  if (!open || typeof window === "undefined") return <>{childWithRef}</>;

  const tooltip = (
    <div
      ref={tooltipRef}
      className={cn(
        "fixed z-50 px-3 py-1.5 text-label-small font-medium text-on-primary bg-primary rounded-md shadow-elevation-3 animate-fade whitespace-nowrap pointer-events-none",
        positions[position]
      )}
      role="tooltip"
    >
      {content}
      <div
        className={cn(
          "absolute w-0 h-0 border-2 border-transparent",
          arrows[position]
        )}
        aria-hidden="true"
      />
    </div>
  );

  return (
    <Fragment>
      {childWithRef}
      {createPortal(tooltip, document.body)}
    </Fragment>
  );
}