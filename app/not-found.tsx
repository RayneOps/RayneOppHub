import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-6">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(30,92,74,0.08),transparent_55%)]" />
      <div className="max-w-md text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-ink-200/90 bg-white text-ink-500 shadow-sm dark:border-ink-800 dark:bg-ink-900 dark:text-ink-400">
          <Compass className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="eyebrow mt-5">404</p>
        <h1 className="mt-1 text-[26px] font-semibold tracking-[-0.035em] text-ink-950 dark:text-ink-50">Page not found</h1>
        <p className="mt-2 text-[13px] leading-6 text-ink-500 dark:text-ink-400">
          The page you requested does not exist, or the record was removed.
        </p>
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button asChild>
            <Link href="/">Go to dashboard</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/opportunities">View opportunities</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
