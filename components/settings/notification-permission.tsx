"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, BellRing, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

type PermissionState = "default" | "granted" | "denied" | "unsupported";

const permissionCopy: Record<Exclude<PermissionState, "default">, { title: string; description: string; tone: string }> = {
  granted: {
    title: "Notifications allowed",
    description: "Browser notifications are enabled for this site.",
    tone: "border-emerald-200/80 bg-emerald-50/70 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-900/20 dark:text-emerald-200",
  },
  denied: {
    title: "Notifications blocked",
    description: "Allow notifications in your browser's site settings, then reload this page.",
    tone: "border-amber-200/80 bg-amber-50/70 text-amber-800 dark:border-amber-800/60 dark:bg-amber-900/20 dark:text-amber-200",
  },
  unsupported: {
    title: "Not supported",
    description: "This browser does not support desktop notifications.",
    tone: "border-ink-200/90 bg-ink-50/70 text-ink-600 dark:border-ink-800 dark:bg-ink-950/30 dark:text-ink-300",
  },
};

export function NotificationPermissionToggle() {
  const [permission, setPermission] = useState<PermissionState>("default");

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPermission("unsupported");
      return;
    }
    setPermission(Notification.permission);
  }, []);

  if (permission !== "default") {
    const copy = permissionCopy[permission];
    return (
      <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${copy.tone}`}>
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/70 dark:bg-ink-950/30">
          {permission === "granted" ? (
            <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
          ) : permission === "denied" ? (
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </span>
        <div>
          <p className="text-[12px] font-medium">{copy.title}</p>
          <p className="mt-0.5 text-[11px] opacity-80">{copy.description}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-50 text-ink-500 ring-1 ring-inset ring-ink-200/70 dark:bg-ink-800 dark:text-ink-400 dark:ring-ink-700">
          <Bell className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[12px] font-medium text-ink-800 dark:text-ink-200">Desktop reminders</p>
          <p className="mt-0.5 text-[11px] leading-5 text-ink-500 dark:text-ink-400">
            Allow browser notifications for due items while this workspace is open.
          </p>
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={async () => {
          try {
            const result = await Notification.requestPermission();
            setPermission(result);
          } catch {
            setPermission("denied");
          }
        }}
      >
        <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
        Allow browser notifications
      </Button>
      <p className="text-[10px] leading-5 text-ink-400 dark:text-ink-500">
        Permission applies only to this browser. Reminder settings still control which items generate notifications.
      </p>
    </div>
  );
}
