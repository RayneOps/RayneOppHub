"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Briefcase,
  CalendarDays,
  ChevronRight,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Plus,
  Search,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { signOut } from "@/lib/actions/auth";
import { CommandPalette } from "./command-palette";
import { createActions, isRouteActive, navGroups, sectionFor, settingsItem } from "./nav-config";

function BrandMark({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg bg-primary shadow-[0_1px_2px_rgba(45,20,74,0.3),inset_0_1px_0_rgba(255,255,255,0.14)]",
        size === "md" ? "h-8 w-8" : "h-7 w-7"
      )}
      aria-hidden="true"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="2.25" y="2.25" width="11.5" height="11.5" rx="3" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="8" cy="8" r="2.25" fill="#D2AEFF" />
      </svg>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop sidebar                                                     */
/* ------------------------------------------------------------------ */

function NavLink({
  href,
  name,
  icon: Icon,
  pathname,
  onNavigate,
}: {
  href: string;
  name: string;
  icon: LucideIcon;
  pathname: string;
  onNavigate?: () => void;
}) {
  const active = isRouteActive(pathname, href);
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-label-large transition-colors lg:min-h-9",
        active
          ? "bg-primary-fixed text-on-primary-fixed"
          : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
      )}
    >
      {active && <span className="absolute -left-3 top-1/2 hidden h-5 w-[3px] -translate-y-1/2 rounded-full bg-primary lg:block" />}
      <Icon
        className={cn("h-4 w-4 shrink-0", active ? "text-primary" : "text-on-surface-variant group-hover:text-on-surface")}
        strokeWidth={active ? 2.1 : 1.8}
        aria-hidden="true"
      />
      <span className="truncate">{name}</span>
      {active && <ChevronRight className="ml-auto h-3 w-3 text-primary/70" aria-hidden="true" />}
    </Link>
  );
}

function NavList({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Main navigation">
      {navGroups.map((group, index) => (
        <div key={group.label} className={cn(index > 0 && "mt-6")}>
          <p className="px-2.5 pb-2 text-label-small uppercase tracking-[0.14em] text-on-surface-variant">{group.label}</p>
          <div className="space-y-0.5">
            {group.items.map((item) => (
              <NavLink key={item.href} {...item} pathname={pathname} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      ))}
      <div className="mt-6">
        <p className="px-2.5 pb-2 text-label-small uppercase tracking-[0.14em] text-on-surface-variant">Account</p>
        <NavLink {...settingsItem} pathname={pathname} onNavigate={onNavigate} />
      </div>
    </nav>
  );
}

function UserCard({ email, name }: { email: string; name: string }) {
  return (
    <div className="shrink-0 border-t border-border-subtle p-3">
      <div className="flex items-center gap-2.5 rounded-lg px-1 py-1.5">
        <Avatar fallback={name} size="md" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-body-medium font-medium text-on-surface">{name}</p>
          <p className="truncate text-body-small text-on-surface-variant">{email}</p>
        </div>
        <form action={signOut}>
          <button
            type="submit"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}

function SearchTrigger({ onOpen, className }: { onOpen: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "flex h-9 items-center gap-2 rounded-lg border border-border-subtle bg-surface-container-lowest px-3 text-label-large text-on-surface-variant transition-colors hover:border-primary/40 hover:text-on-surface",
        className
      )}
    >
      <Search className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Search or jump to…</span>
      <span className="ml-auto flex items-center gap-1">
        <span className="kbd">Ctrl</span>
        <span className="kbd">K</span>
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile                                                              */
/* ------------------------------------------------------------------ */

function BottomSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label={title}>
      <div className="animate-fade absolute inset-0 bg-on-surface/40" onClick={onClose} aria-hidden="true" />
      <div className="animate-slide-up absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-2xl border-t border-border-subtle bg-surface-container-lowest pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_40px_rgba(18,20,23,0.18)]">
        <div className="flex justify-center px-5 pb-2 pt-3">
          <span className="h-1 w-10 rounded-full bg-outline-variant" aria-hidden="true" />
        </div>
        <div className="flex items-center justify-between px-5 pb-3">
          <h2 className="font-headline text-title-medium text-on-surface">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low"
            aria-label={`Close ${title.toLowerCase()}`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

const tabs = [
  { name: "Home", href: "/", icon: LayoutDashboard, match: ["/"] },
  { name: "Pipeline", href: "/opportunities", icon: Briefcase, match: ["/opportunities", "/usman", "/products"] },
  { name: "Apps", href: "/applications", icon: FolderKanban, match: ["/applications"] },
  { name: "Calendar", href: "/calendar", icon: CalendarDays, match: ["/calendar"] },
] as const;

function BottomTabs({ pathname, moreOpen, onMore }: { pathname: string; moreOpen: boolean; onMore: () => void }) {
  const tabClass = (active: boolean) =>
    cn(
      "flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg text-label-small transition-colors",
      active ? "text-primary" : "text-on-surface-variant"
    );

  return (
    <nav
      aria-label="Bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border-subtle bg-surface-container-lowest/95 px-2 pb-[env(safe-area-inset-bottom)] pt-1.5 backdrop-blur lg:hidden"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = tab.match.some((route) => (route === "/" ? pathname === "/" : isRouteActive(pathname, route)));
        return (
          <Link key={tab.href} href={tab.href} className={tabClass(active)} aria-current={active ? "page" : undefined}>
            <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", active && "bg-primary-fixed")}>
              <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
            </span>
            {tab.name}
          </Link>
        );
      })}
      <button type="button" onClick={onMore} className={tabClass(moreOpen)} aria-haspopup="dialog" aria-expanded={moreOpen}>
        <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", moreOpen && "bg-primary-fixed")}>
          <MoreHorizontal className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
        </span>
        More
      </button>
    </nav>
  );
}

const fabRoutes = ["/", "/opportunities", "/usman", "/products", "/applications", "/materials"];

/* ------------------------------------------------------------------ */
/* Shell                                                               */
/* ------------------------------------------------------------------ */

export function AppShell({ children, user }: { children: ReactNode; user: { email: string; name: string } }) {
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  // Close transient surfaces whenever the route changes.
  useEffect(() => {
    setMoreOpen(false);
    setCreateOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.isContentEditable ||
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT";
      const modifier = event.metaKey || event.ctrlKey;
      if (modifier && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      } else if (event.key === "/" && !typing && !modifier && !event.altKey) {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const section = sectionFor(pathname);
  const initial = (user.name || user.email || "U").slice(0, 1).toUpperCase();
  const onFabRoute = fabRoutes.some((route) => (route === "/" ? pathname === "/" : isRouteActive(pathname, route)));
  const showFab = onFabRoute && !/^\/(opportunities|products)\/(new|[^/]+\/edit)/.test(pathname);

  return (
    <div className="min-h-screen bg-surface">
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-border-subtle lg:bg-surface-container-lowest">
        <div className="flex h-16 shrink-0 items-center border-b border-border-subtle px-5">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Opportunity Hub home">
            <BrandMark />
            <span className="font-headline text-title-small tracking-tight text-on-surface">Opportunity Hub</span>
          </Link>
        </div>
        <div className="px-3 py-4">
          <Link
            href="/opportunities/new"
            className="flex h-10 items-center justify-center gap-2 rounded-lg bg-primary text-label-large font-medium text-on-primary shadow-[0_1px_2px_rgba(45,20,74,0.28),inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors hover:bg-primary-container"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New opportunity
          </Link>
        </div>
        <NavList pathname={pathname} />
        <UserCard email={user.email} name={user.name} />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border-subtle bg-surface-container-lowest/95 px-4 backdrop-blur lg:hidden">
        <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label="Opportunity Hub home">
          <BrandMark size="sm" />
          <span className="truncate font-headline text-title-small tracking-tight text-on-surface">{section}</span>
        </Link>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low"
            aria-label="Search"
          >
            <Search className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
          <Link
            href="/notifications"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low"
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Desktop top bar */}
        <div className="sticky top-0 z-20 hidden h-16 items-center border-b border-border-subtle bg-surface-container-lowest/85 backdrop-blur-xl lg:flex">
          <div className="mx-auto flex w-full max-w-7xl items-center gap-4 px-8">
            <div className="flex min-w-0 items-center gap-2 text-label-large">
              <span className="text-on-surface-variant">Workspace</span>
              <span className="text-outline" aria-hidden="true">/</span>
              <span className="truncate font-medium text-on-surface">{section}</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <SearchTrigger onOpen={() => setPaletteOpen(true)} className="w-72" />
              <Link
                href="/notifications"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/settings"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-label-small font-semibold text-on-primary"
                aria-label="Account settings"
              >
                {initial}
              </Link>
            </div>
          </div>
        </div>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-10 lg:pt-8">
          <div className="animate-rise">{children}</div>
        </main>

        <footer className="hidden border-t border-border-subtle py-5 lg:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-8 text-body-small text-on-surface-variant">
            <p>Opportunity Hub</p>
            <p className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-primary/70" aria-hidden="true" />
              Private workspace
            </p>
          </div>
        </footer>
      </div>

      {/* Mobile create button */}
      {showFab && (
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-on-primary shadow-[0_6px_20px_rgba(70,33,115,0.35)] transition-transform active:scale-95 lg:hidden"
          aria-label="Create"
        >
          <Plus className="h-6 w-6" aria-hidden="true" />
        </button>
      )}

      <BottomTabs pathname={pathname} moreOpen={moreOpen} onMore={() => setMoreOpen(true)} />

      <BottomSheet open={createOpen} onClose={() => setCreateOpen(false)} title="Create">
        <ul className="space-y-1 px-3 pb-5">
          {createActions.map((action) => (
            <li key={action.href}>
              <Link
                href={action.href}
                className="flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-surface-container-low"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-tint text-primary">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-body-medium font-medium text-on-surface">{action.name}</span>
                  <span className="block text-body-small text-on-surface-variant">{action.hint}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </BottomSheet>

      <BottomSheet open={moreOpen} onClose={() => setMoreOpen(false)} title="Menu">
        <div className="pb-2">
          <NavList pathname={pathname} onNavigate={() => setMoreOpen(false)} />
        </div>
        <UserCard email={user.email} name={user.name} />
      </BottomSheet>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
