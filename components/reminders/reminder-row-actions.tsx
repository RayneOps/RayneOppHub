"use client";

import Link from "next/link";
import { completeReminder, dismissReminder, deleteReminder } from "@/lib/actions/reminders";

/**
 * Complete, dismiss, edit and delete controls for one reminder. Each control
 * is a form posting to an existing server action, so it works without JS too.
 */
export function ReminderRowActions({ id, editHref }: { id: string; editHref: string }) {
  const buttonClass =
    "h-7 rounded-md border border-ink-200 bg-white px-2.5 text-[12px] font-medium text-ink-700 hover:bg-ink-50 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-200";

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <form action={() => completeReminder(id)}>
        <button type="submit" className={buttonClass}>
          Complete
        </button>
      </form>
      <form action={() => dismissReminder(id)}>
        <button type="submit" className={buttonClass}>
          Dismiss
        </button>
      </form>
      <Link href={editHref} className={buttonClass + " inline-flex items-center"}>
        Edit
      </Link>
      <form
        action={() => deleteReminder(id)}
        onSubmit={(event) => {
          if (!window.confirm("Delete this reminder? This cannot be undone.")) event.preventDefault();
        }}
      >
        <button type="submit" className="h-7 rounded-md px-2.5 text-[12px] font-medium text-error hover:bg-error-container/40">
          Delete
        </button>
      </form>
    </div>
  );
}
