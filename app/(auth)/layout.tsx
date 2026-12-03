import Link from "next/link";
import { BellRing, CalendarClock, FolderKanban, ShieldCheck } from "lucide-react";

const highlights = [
  { icon: <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />, label: "Deadlines and decisions in one schedule" },
  { icon: <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />, label: "Applications with materials and follow-ups" },
  { icon: <BellRing className="h-3.5 w-3.5" aria-hidden="true" />, label: "A daily brief for what needs attention" },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_0%,rgba(30,92,74,0.08),transparent_50%),radial-gradient(ellipse_at_90%_20%,rgba(180,160,120,0.08),transparent_45%)] dark:bg-[radial-gradient(ellipse_at_20%_0%,rgba(63,155,124,0.08),transparent_50%)]" />

      <header className="border-b border-ink-200/70 dark:border-ink-800/70">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Opportunity Hub home">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-700 text-[11px] font-bold tracking-tight text-white shadow-sm dark:bg-forest-500 dark:text-forest-950">
              OH
            </span>
            <span className="text-[14px] font-semibold tracking-[-0.02em] text-ink-900 dark:text-ink-100">Opportunity Hub</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-500 dark:text-ink-400">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Private workspace
          </span>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:py-16">
        <section className="hidden lg:block">
          <p className="eyebrow mb-4 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-forest-500" aria-hidden="true" />
            Personal opportunity system
          </p>
          <h1 className="max-w-lg text-balance text-[42px] font-semibold leading-[1.05] tracking-[-0.04em] text-ink-950 dark:text-ink-50">
            Turn promising opportunities into deliberate action.
          </h1>
          <p className="mt-5 max-w-md text-[14px] leading-7 text-ink-600 dark:text-ink-300">
            A private command centre for opportunities, applications, deadlines, and the follow-ups that move them forward.
          </p>
          <ul className="mt-8 space-y-3" role="list">
            {highlights.map((item) => (
              <li key={item.label} className="flex items-center gap-2.5 text-[12px] text-ink-600 dark:text-ink-300">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white text-forest-700 ring-1 ring-inset ring-ink-200/80 dark:bg-ink-900 dark:text-forest-300 dark:ring-ink-800">
                  {item.icon}
                </span>
                {item.label}
              </li>
            ))}
          </ul>
        </section>

        <div className="w-full max-w-md justify-self-center lg:justify-self-end">{children}</div>
      </main>

      <footer className="border-t border-ink-200/70 py-4 text-center text-[11px] text-ink-400 dark:border-ink-800/70 dark:text-ink-500">
        Opportunity Hub · Designed for focused follow-through
      </footer>
    </div>
  );
}
