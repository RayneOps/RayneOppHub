"use client";

import { ReactNode, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { createPortal } from "react-dom";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  position?: "left" | "right" | "bottom";
  size?: "sm" | "md" | "lg" | "full";
  title?: string;
  showClose?: boolean;
}

const positions = {
  left: "left-0",
  right: "right-0",
  bottom: "bottom-0 left-0 right-0",
};

const sizes = {
  sm: "w-64",
  md: "w-80",
  lg: "w-96",
  full: "w-full",
};

export function Drawer({ open, onClose, children, position = "right", size = "md", title, showClose = true }: DrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const drawerContent = (
    <div
      className="fixed inset-0 z-50 flex"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "drawer-title" : undefined}
    >
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm animate-fade"
        aria-hidden="true"
      />
      <div
        ref={drawerRef}
        className={cn(
          "flex flex-col bg-surface-container-lowest shadow-elevation-4 animate-slide-up",
          positions[position],
          sizes[size],
          position === "bottom" && "h-[50vh] max-h-[70vh]"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || showClose) && (
          <div className="flex items-center justify-between border-b border-outline-variant px-4 py-3">
            {title && <h2 id="drawer-title" className="text-title-medium font-semibold text-on-surface">{title}</h2>}
            {showClose && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-md p-1.5 text-on-surface-variant hover:bg-outline-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label="Close drawer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );

  if (typeof window === "undefined") return null;
  return createPortal(drawerContent, document.body);
}