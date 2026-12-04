"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Plus, Search } from "lucide-react";
import { createActions, navGroups, settingsItem } from "./nav-config";
import { cn } from "@/lib/utils";

type Command = {
  id: string;
  label: string;
  hint?: string;
  group: "Go to" | "Create" | "Search";
  href: string;
  icon: React.ReactNode;
};

const baseCommands: Command[] = [
  ...createActions.map((action) => ({
    id: `create-${action.href}`,
    label: action.name,
    hint: action.hint,
    group: "Create" as const,
    href: action.href,
    icon: <Plus className="h-4 w-4" aria-hidden="true" />,
  })),
  ...[...navGroups.flatMap((group) => group.items), settingsItem].map((item) => {
    const Icon = item.icon;
    return {
      id: `go-${item.href}`,
      label: item.name,
      group: "Go to" as const,
      href: item.href,
      icon: <Icon className="h-4 w-4" aria-hidden="true" />,
    };
  }),
];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const commands = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = term
      ? baseCommands.filter((command) => `${command.label} ${command.hint ?? ""}`.toLowerCase().includes(term))
      : baseCommands;
    if (!term) return filtered;
    return [
      ...filtered,
      {
        id: "search",
        label: `Search everything for “${query.trim()}”`,
        hint: "Opportunities, products, applications and materials",
        group: "Search" as const,
        href: `/search?q=${encodeURIComponent(query.trim())}`,
        icon: <Search className="h-4 w-4" aria-hidden="true" />,
      },
    ];
  }, [query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open) return null;

  const run = (command: Command | undefined) => {
    if (!command) return;
    onClose();
    router.push(command.href);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (commands.length ? (index + 1) % commands.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (commands.length ? (index - 1 + commands.length) % commands.length : 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      run(commands[active]);
    }
  };

  let lastGroup = "";

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center p-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Command palette">
      <div className="animate-fade fixed inset-0 bg-on-surface/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        className="animate-rise relative w-full max-w-xl overflow-hidden rounded-xl border border-border-subtle bg-surface-container-lowest shadow-[0_24px_64px_rgba(18,20,23,0.22)]"
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-border-subtle px-4">
          <Search className="h-4 w-4 shrink-0 text-on-surface-variant" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            placeholder="Search, jump to a page, or create something…"
            className="h-14 w-full bg-transparent text-body-large text-on-surface outline-none placeholder:text-on-surface-variant"
            aria-label="Command palette search"
            autoComplete="off"
          />
          <span className="kbd hidden sm:inline-flex">Esc</span>
        </div>

        <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox">
          {commands.length === 0 && <li className="px-3 py-8 text-center text-body-medium text-on-surface-variant">No matches.</li>}
          {commands.map((command, index) => {
            const showGroup = command.group !== lastGroup;
            lastGroup = command.group;
            return (
              <li key={command.id} role="presentation">
                {showGroup && (
                  <p className="px-3 pb-1 pt-3 text-label-small uppercase tracking-wider text-on-surface-variant">{command.group}</p>
                )}
                <button
                  type="button"
                  role="option"
                  aria-selected={index === active}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => run(command)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                    index === active ? "bg-primary-tint text-on-surface" : "text-on-surface"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                      index === active ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant"
                    )}
                  >
                    {command.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-medium font-medium">{command.label}</span>
                    {command.hint && <span className="block truncate text-body-small text-on-surface-variant">{command.hint}</span>}
                  </span>
                  {index === active && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-on-surface-variant" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center justify-between border-t border-border-subtle bg-surface-container-low/60 px-4 py-2 text-body-small text-on-surface-variant">
          <span className="flex items-center gap-3">
            <span><span className="kbd">↑</span> <span className="kbd">↓</span> navigate</span>
            <span><span className="kbd">↵</span> open</span>
          </span>
          <span className="hidden sm:inline">Private workspace</span>
        </div>
      </div>
    </div>
  );
}
