"use client";

import { useEffect } from "react";
import type { NotificationItem } from "@/lib/notifications";

export function BrowserNotificationBridge({
  enabled,
  notifications,
  storageKey,
}: {
  enabled: boolean;
  notifications: NotificationItem[];
  storageKey: string;
}) {
  useEffect(() => {
    if (!enabled || notifications.length === 0) return;
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    const alreadyShown = window.localStorage.getItem(storageKey);
    if (alreadyShown) return;

    const shown: string[] = [];
    for (const item of notifications.slice(0, 3)) {
      try {
        new Notification(item.title, {
          body: item.description,
          tag: item.key,
          icon: "/favicon.ico",
        });
        shown.push(item.key);
      } catch {
        break;
      }
    }

    if (shown.length > 0) {
      window.localStorage.setItem(storageKey, JSON.stringify(shown));
    }
  }, [enabled, notifications, storageKey]);

  return null;
}
