"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Archive,
  Bell,
  Briefcase,
  CalendarDays,
  ChevronRight,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Search,
  Settings,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/actions/auth";

const navigationGroups = [
  {
    label: "Workspace",
    items: [
      { name: "Dashboard", href: "/", icon: LayoutDashboard },
      { name: "Opportunities", href: "/opportunities", icon: Briefcase },
      { name: "Usman (personal)", href: "/usman", icon: User },
      { name: "Products", href: "/products", icon: Package },
    ],
  },
  {
    label: "Pipeline",
    items: [
      { name: "Applications", href: "/applications", icon: FolderKanban },
      { name: "Materials", href: "/materials", icon: FileText },
      { name: "Calendar", href: "/calendar", icon: CalendarDays },
    ],
  },
  {
    label: "Inbox",
    items: [
      { name: "Notifications", href: "/notifications", icon: Bell },
      { name: "Archived", href: "/archived", icon: Archive },
    ],
  },
];

export function Nav({ email, name }: { email: string; name: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const initial = (name || email || "U").slice(0, 1).toUpperCase();

  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.isContentEditable ||
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT";
      if (event.key === "/" && !isTyping && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        router.push("/search");
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [router]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const links = (
    <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Main navigation">
      {navigationGroups.map((group, groupIndex) => (
        <div key={group.label} className={cn(groupIndex > 0 && "mt-6")}>
          <p className="px-2.5 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400 dark:text-ink-500">
            {group.label}
          </p>
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13px] font-medium transition-colors",
                    active
                      ? "bg-forest-50 text-forest-800 dark:bg-forest-900/45 dark:text-forest-100"
                      : "text-ink-600 hover:bg-ink-100/70 hover:text-ink-900 dark:text-ink-400 dark:hover:bg-ink-800/60 dark:hover:text-ink-100"
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  {active && (
                    <span className="absolute -left-3 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-forest-600 dark:bg-forest-400" />
                  )}
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      active
                        ? "text-forest-600 dark:text-forest-300"
                        : "text-ink-400 group-hover:text-ink-600 dark:text-ink-500 dark:group-hover:text-ink-300"
                    )}
                    strokeWidth={active ? 2.1 : 1.8}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.name}</span>
                  {active && <ChevronRight className="ml-auto h-3 w-3 text-forest-500/70" aria-hidden="true" />}
                </Link>
              );
            })}
          </div>
        </div>
      ))}

      <div className="mt-6">
        <p className="px-2.5 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400 dark:text-ink-500">
          Account
        </p>
        <Link
          href="/settings"
          onClick={() => setMobileOpen(false)}
          className={cn(
            "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13px] font-medium transition-colors",
            isActive("/settings")
              ? "bg-forest-50 text-forest-800 dark:bg-forest-900/45 dark:text-forest-100"
              : "text-ink-600 hover:bg-ink-100/70 hover:text-ink-900 dark:text-ink-400 dark:hover:bg-ink-800/60 dark:hover:text-ink-100"
          )}
          aria-current={isActive("/settings") ? "page" : undefined}
        >
          <Settings
            className={cn(
              "h-4 w-4 shrink-0",
              isActive("/settings")
                ? "text-forest-600 dark:text-forest-300"
                : "text-ink-400 group-hover:text-ink-600 dark:text-ink-500"
            )}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          Settings
        </Link>
      </div>
    </nav>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-[260px] lg:flex-col lg:border-r lg:border-ink-200/80 lg:bg-white/80 lg:backdrop-blur-xl dark:lg:border-ink-800 dark:lg:bg-ink-900/80">
        <div className="flex h-16 shrink-0 items-center px-5">
          <Link href="/" className="group flex items-center gap-2.5" aria-label="Opportunity Hub home">
            <span className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-[9px] bg-forest-800 text-[11px] font-bold tracking-tight text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(12,42,34,0.4)] dark:bg-forest-500 dark:text-forest-950">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="text-[14px] font-semibold tracking-[-0.02em] text-ink-900 dark:text-ink-100">
              Opportunity Hub
            </span>
          </Link>
        </div>

        <div className="px-3 pb-4">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-ink-200/80 bg-ink-50/70 p-1.5 dark:border-ink-800 dark:bg-ink-950/30">
            <Button size="sm" asChild className="h-8 text-[12px]">
              <Link href="/opportunities/new">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Opportunity
              </Link>
            </Button>
            <Button size="sm" variant="ghost" asChild className="h-8 text-[12px]">
              <Link href="/products/new">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Product
              </Link>
            </Button>
          </div>
        </div>

        {links}

        <div className="shrink-0 border-t border-ink-200/80 p-3 dark:border-ink-800">
          <Link
            href="/search"
            className="mb-2 flex items-center gap-2.5 rounded-lg border border-ink-200/80 bg-white px-2.5 py-2 text-[12px] text-ink-500 transition-colors hover:border-ink-300 hover:text-ink-700 dark:border-ink-800 dark:bg-ink-950/40 dark:text-ink-400 dark:hover:border-ink-700 dark:hover:text-ink-200"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            Search workspace
            <span className="kbd ml-auto">/</span>
          </Link>
          <div className="flex items-center gap-2.5 px-1 py-1.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-forest-600 to-forest-800 text-[11px] font-semibold text-white shadow-sm dark:from-forest-400 dark:to-forest-600 dark:text-forest-950">
              {initial}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-ink-900 dark:text-ink-100">{name}</p>
              <p className="truncate text-[11px] text-ink-500 dark:text-ink-400">{email}</p>
            </div>
            <form action={signOut}>
              <Button type="submit" variant="ghost" size="sm" className="h-8 w-8 px-0" aria-label="Log out">
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </form>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-ink-200/80 bg-cream-100/85 px-4 backdrop-blur-xl lg:hidden dark:border-ink-800 dark:bg-ink-950/85">
        <Link href="/" className="flex items-center gap-2" aria-label="Opportunity Hub home">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest-800 text-white dark:bg-forest-500 dark:text-forest-950">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="text-[13px] font-semibold tracking-[-0.02em] text-ink-900 dark:text-ink-100">
            Opportunity Hub
          </span>
        </Link>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" asChild className="h-8 w-8 px-0">
            <Link href="/search" aria-label="Search">
              <Search className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            className="h-8 w-8 px-0"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="fixed inset-0 bg-ink-950/45 backdrop-blur-[2px] animate-fade" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <div className="fixed inset-y-0 right-0 flex w-full max-w-sm flex-col bg-cream-100 shadow-2xl animate-rise dark:bg-ink-950">
            <div className="flex h-16 items-center justify-between border-b border-ink-200/80 px-4 dark:border-ink-800">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest-800 text-white dark:bg-forest-500 dark:text-forest-950">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <h2 className="text-sm font-semibold text-ink-900 dark:text-ink-100">Menu</h2>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="h-8 w-8 px-0">
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2 border-b border-ink-200/80 p-3 dark:border-ink-800">
              <Button size="sm" asChild onClick={() => setMobileOpen(false)}>
                <Link href="/opportunities/new">
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Opportunity
                </Link>
              </Button>
              <Button size="sm" variant="outline" asChild onClick={() => setMobileOpen(false)}>
                <Link href="/products/new">
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Product
                </Link>
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto pt-4">{links}</div>
            <div className="border-t border-ink-200/80 p-4 dark:border-ink-800">
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest-100 text-xs font-semibold text-forest-700 dark:bg-forest-900 dark:text-forest-200">
                  {initial}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink-900 dark:text-ink-100">{name}</p>
                  <p className="truncate text-xs text-ink-500 dark:text-ink-400">{email}</p>
                </div>
              </div>
              <form action={signOut}>
                <Button type="submit" variant="outline" size="sm" className="w-full justify-start">
                  <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
                  Log out
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
