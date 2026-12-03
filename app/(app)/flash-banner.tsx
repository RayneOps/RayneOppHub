"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, X } from "lucide-react";

export function FlashBanner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const flash = searchParams.get("flash");

  if (!flash) return null;

  const dismiss = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("flash");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 lg:px-8" role="status" aria-live="polite">
      <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/80 px-4 py-2.5 text-emerald-800 shadow-[0_1px_2px_rgba(20,20,18,0.02)] dark:border-emerald-800/60 dark:bg-emerald-900/20 dark:text-emerald-200">
        <p className="flex items-center gap-2 text-[12px] font-medium">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {flash}
        </p>
        <button
          type="button"
          onClick={dismiss}
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-emerald-700/60 transition-colors hover:bg-emerald-100 hover:text-emerald-800 dark:text-emerald-300/70 dark:hover:bg-emerald-900/40 dark:hover:text-emerald-200"
          aria-label="Dismiss message"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
