"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

const sectionNames: Record<string, string> = {
  "/": "Dashboard",
  "/opportunities": "Opportunities",
  "/usman": "Usman",
  "/products": "Products",
  "/applications": "Applications",
  "/materials": "Materials",
  "/calendar": "Calendar",
  "/notifications": "Notifications",
  "/archived": "Archived",
  "/settings": "Settings",
  "/search": "Search",
};

export function Topbar({ name, email }: { name: string; email: string }) {
  const pathname = usePathname();
  const root = Object.keys(sectionNames)
    .filter((key) => key !== "/" && (pathname === key || pathname.startsWith(`${key}/`)))
    .sort((a, b) => b.length - a.length)[0];
  const section = sectionNames[root ?? pathname] ?? "Workspace";
  const initial = (name || email || "U").slice(0, 1).toUpperCase();

  return (
    <div className="sticky top-0 z-20 hidden border-b border-ink-200/70 bg-cream-100/75 backdrop-blur-xl lg:block dark:border-ink-800 dark:bg-ink-950/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-8">
        <div className="flex min-w-0 items-center gap-2 text-[13px]">
          <span className="text-ink-400 dark:text-ink-500">Workspace</span>
          <span className="text-ink-300 dark:text-ink-600">/</span>
          <span className="truncate font-medium text-ink-800 dark:text-ink-200">{section}</span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/search"
            className="group flex h-9 w-56 items-center gap-2 rounded-lg border border-ink-200/90 bg-white/70 px-3 text-[13px] text-ink-500 shadow-[0_1px_1px_rgba(20,20,18,0.02)] transition-colors hover:border-ink-300 hover:text-ink-700 dark:border-ink-800 dark:bg-ink-900/60 dark:text-ink-400 dark:hover:border-ink-700 dark:hover:text-ink-200"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Search workspace</span>
            <span className="kbd ml-auto">/</span>
          </Link>

          <span className="mx-1 h-5 w-px bg-ink-200 dark:bg-ink-800" aria-hidden="true" />

          <Button size="sm" asChild className="h-9">
            <Link href="/opportunities/new">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New
            </Link>
          </Button>

          <Button variant="ghost" size="sm" asChild className="h-9 w-9 px-0">
            <Link href="/notifications" aria-label="Notifications">
              <Bell className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>

          <Link
            href="/settings"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-forest-600 to-forest-800 text-[11px] font-semibold text-white shadow-sm ring-1 ring-forest-900/10 dark:from-forest-400 dark:to-forest-600 dark:text-forest-950"
            aria-label="Account settings"
          >
            {initial}
          </Link>
        </div>
      </div>
    </div>
  );
}
