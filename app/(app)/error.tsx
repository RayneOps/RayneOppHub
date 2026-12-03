"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[app error]", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center py-12 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-600/10 dark:bg-rose-900/30 dark:text-rose-300">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-[22px] font-semibold tracking-[-0.03em] text-ink-900 dark:text-ink-100">Something went wrong</h1>
      <p className="mt-2 text-[13px] leading-6 text-ink-500 dark:text-ink-400">
        This page could not be loaded. Your data has not been changed. Try again, or return to the dashboard.
      </p>
      <div className="mt-6 flex items-center justify-center gap-2">
        <Button onClick={reset}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Try again
        </Button>
        <Button variant="outline" onClick={() => (window.location.href = "/")}>
          Go to dashboard
        </Button>
      </div>
    </div>
  );
}
