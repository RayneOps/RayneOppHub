"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { Package, Plus, Sparkles, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { quickCreateOpportunity } from "@/lib/actions/opportunities";
import { PERSONAL_CATEGORIES, PRODUCT_CATEGORIES, COMMON_TIMEZONES } from "@/lib/constants";
import { initialFormState } from "@/lib/form-state";
import { cn } from "@/lib/utils";

export function QuickAdd({ products }: { products: { id: string; name: string }[] }) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<"personal" | "product">("personal");
  const [state, formAction] = useActionState(quickCreateOpportunity, initialFormState);

  const categories = type === "personal" ? PERSONAL_CATEGORIES : PRODUCT_CATEGORIES;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        Quick add
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-[65] flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-add-title"
        >
          <div className="fixed inset-0 bg-ink-950/45 backdrop-blur-[2px] animate-fade" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-border-subtle bg-surface-container-lowest pb-[env(safe-area-inset-bottom)] shadow-2xl animate-slide-up sm:rounded-2xl sm:animate-rise">
            <div className="flex items-start justify-between gap-3 border-b border-ink-200/80 p-5 dark:border-ink-800">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-100 text-forest-700 ring-1 ring-inset ring-forest-600/10 dark:bg-forest-900/50 dark:text-forest-300">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="quick-add-title" className="text-[15px] font-semibold tracking-[-0.015em] text-ink-900 dark:text-ink-100">
                    Quick add opportunity
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">Capture the essentials now. Add detail later.</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)} aria-label="Close" className="h-8 w-8 px-0">
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <form action={formAction} className="space-y-4 p-5">
              <input type="hidden" name="opportunity_type" value={type} />
              {state.message && (
                <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/30 dark:text-rose-200">
                  {state.message}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Opportunity type">
                {(
                  [
                    { value: "personal", label: "Personal", description: "For you", icon: User },
                    { value: "product", label: "Product", description: "For a product", icon: Package },
                  ] as const
                ).map((option) => {
                  const Icon = option.icon;
                  const selected = type === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setType(option.value)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl border p-3 text-left transition-[border-color,background-color,box-shadow]",
                        selected
                          ? "border-forest-300 bg-forest-50 shadow-[0_0_0_2px_rgba(30,92,74,0.06)] dark:border-forest-700 dark:bg-forest-900/40"
                          : "border-ink-200 bg-white hover:border-ink-300 dark:border-ink-700 dark:bg-ink-950/30 dark:hover:border-ink-600"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          selected ? "text-forest-600 dark:text-forest-300" : "text-ink-400 dark:text-ink-500"
                        )}
                        aria-hidden="true"
                      />
                      <span>
                        <span className={cn("block text-[13px] font-medium", selected ? "text-forest-800 dark:text-forest-100" : "text-ink-800 dark:text-ink-200")}>
                          {option.label}
                        </span>
                        <span className="block text-[10px] text-ink-500 dark:text-ink-400">{option.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <Input
                name="title"
                label="Title"
                placeholder="e.g., Google Lime Scholarship"
                required
                maxLength={200}
                error={state.fieldErrors?.title?.[0]}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  name="organisation"
                  label="Organisation"
                  placeholder="e.g., Google"
                  maxLength={120}
                  error={state.fieldErrors?.organisation?.[0]}
                />
                <Select
                  key={type}
                  name="category"
                  label="Category"
                  placeholder="Select category"
                  options={categories}
                  required
                  error={state.fieldErrors?.category?.[0]}
                />
              </div>

              {type === "product" && (
                <div>
                  {products.length === 0 ? (
                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
                      You need a product first.{" "}
                      <Link href="/products/new" className="underline">
                        Add a product
                      </Link>
                      .
                    </p>
                  ) : (
                    <Select
                      name="product_id"
                      label="Product"
                      placeholder="Select product"
                      options={products.map((product) => ({ value: product.id, label: product.name }))}
                      required
                      error={state.fieldErrors?.product_id?.[0]}
                    />
                  )}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  name="deadline_date"
                  type="date"
                  label="Deadline date"
                  error={state.fieldErrors?.deadline_date?.[0]}
                />
                <Select
                  name="deadline_timezone"
                  label="Deadline timezone"
                  options={COMMON_TIMEZONES.map((timezone) => ({ value: timezone, label: timezone }))}
                  defaultValue="Africa/Lagos"
                />
              </div>

              <Input
                name="source_url"
                type="url"
                label="Source URL"
                placeholder="https://..."
                error={state.fieldErrors?.source_url?.[0]}
              />

              <div className="flex items-center justify-end gap-2 border-t border-ink-200/80 pt-4 dark:border-ink-800">
                <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <SubmitButton pendingText="Adding...">
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add opportunity
                </SubmitButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
