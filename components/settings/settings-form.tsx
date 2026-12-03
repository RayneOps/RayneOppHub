"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { updateSettings } from "@/lib/actions/settings";
import { initialFormState } from "@/lib/form-state";
import { COMMON_TIMEZONES } from "@/lib/constants";
import type { UserSettings } from "@/lib/supabase/types";

export function SettingsForm({ settings }: { settings: UserSettings }) {
  const [state, formAction] = useActionState(updateSettings, initialFormState);
  const errors = state.fieldErrors ?? {};
  const timezones = COMMON_TIMEZONES.includes(settings.timezone as (typeof COMMON_TIMEZONES)[number])
    ? [...COMMON_TIMEZONES]
    : [settings.timezone, ...COMMON_TIMEZONES];

  return (
    <form action={formAction} className="space-y-6">
      {state.message && (
        <div
          role="status"
          className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[12px] ${
            state.status === "success"
              ? "border-emerald-200/80 bg-emerald-50/70 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-900/20 dark:text-emerald-200"
              : "border-rose-200/80 bg-rose-50/70 text-rose-700 dark:border-rose-800/60 dark:bg-rose-900/20 dark:text-rose-200"
          }`}
        >
          {state.status === "success" ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          {state.message}
        </div>
      )}

      <div className="space-y-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">Profile and time</p>
        <Input
          name="display_name"
          label="Display name"
          maxLength={80}
          defaultValue={settings.display_name ?? ""}
          error={errors.display_name?.[0]}
          hint="Optional. Used only inside your private workspace."
        />

        <Select
          name="timezone"
          label="Timezone"
          options={timezones.map((timezone) => ({ value: timezone, label: timezone.replaceAll("_", " ") }))}
          defaultValue={settings.timezone}
          error={errors.timezone?.[0]}
          hint="Deadlines, due dates, and the daily brief follow this timezone."
        />

        <Input
          name="remind_days_before"
          type="number"
          min={0}
          max={30}
          label="Remind me before deadlines"
          defaultValue={String(settings.remind_days_before)}
          error={errors.remind_days_before?.[0]}
          hint="Days of lead time for deadline and follow-up notifications (0–30)."
        />
      </div>

      <fieldset className="space-y-2">
        <legend className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">Notifications</legend>
        <Checkbox name="notify_deadlines" label="Deadline reminders" defaultChecked={settings.notify_deadlines} />
        <Checkbox name="notify_follow_ups" label="Follow-up and decision reminders" defaultChecked={settings.notify_follow_ups} />
        <Checkbox
          name="daily_brief_enabled"
          label="Show the daily brief on the dashboard"
          defaultChecked={settings.daily_brief_enabled}
        />
        <Checkbox
          name="browser_notifications"
          label="Send browser notifications for due items"
          defaultChecked={settings.browser_notifications}
          hint="Requires browser permission, granted below."
        />
      </fieldset>

      <div className="flex justify-end border-t border-ink-100 pt-4 dark:border-ink-800">
        <SubmitButton pendingText="Saving...">Save settings</SubmitButton>
      </div>
    </form>
  );
}

function Checkbox({
  name,
  label,
  defaultChecked,
  hint,
}: {
  name: string;
  label: string;
  defaultChecked: boolean;
  hint?: string;
}) {
  const id = `setting-${name}`;
  return (
    <div className="rounded-lg border border-ink-200/80 bg-white px-3 py-2.5 transition-colors hover:border-ink-300 dark:border-ink-800 dark:bg-ink-900 dark:hover:border-ink-700">
      <div className="flex items-start gap-2.5">
        <input
          id={id}
          name={name}
          type="checkbox"
          defaultChecked={defaultChecked}
          className="mt-0.5 h-3.5 w-3.5 rounded border-ink-300 accent-forest-700 focus:ring-forest-600 dark:border-ink-600 dark:accent-forest-400"
        />
        <div>
          <label htmlFor={id} className="text-[12px] font-medium text-ink-800 dark:text-ink-200">
            {label}
          </label>
          {hint && <p className="mt-0.5 text-[10px] leading-5 text-ink-500 dark:text-ink-400">{hint}</p>}
        </div>
      </div>
    </div>
  );
}
