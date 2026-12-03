"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { createReminder, updateReminder } from "@/lib/actions/reminders";
import { initialFormState } from "@/lib/form-state";
import type { Reminder } from "@/lib/supabase/types";

interface ReminderFormProps {
  reminder?: Reminder;
  opportunities: { id: string; label: string }[];
  applications: { id: string; label: string }[];
  today: string;
}

export function ReminderForm({ reminder, opportunities, applications, today }: ReminderFormProps) {
  const action = reminder ? updateReminder : createReminder;
  const [state, formAction] = useActionState(action, initialFormState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-3">
      {reminder && <input type="hidden" name="id" value={reminder.id} />}
      {state.message && (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          {state.message}
        </p>
      )}
      <Input
        name="title"
        label="Reminder"
        required
        maxLength={120}
        defaultValue={reminder?.title}
        error={errors.title?.[0]}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          name="due_date"
          type="date"
          label="Due date"
          required
          defaultValue={reminder?.due_date ?? today}
          error={errors.due_date?.[0]}
        />
        <Input
          name="due_time"
          type="time"
          label="Due time"
          defaultValue={reminder?.due_time?.slice(0, 5) ?? ""}
          error={errors.due_time?.[0]}
        />
      </div>
      <Select
        name="opportunity_id"
        label="Opportunity (optional)"
        placeholder="None"
        options={opportunities.map((item) => ({ value: item.id, label: item.label }))}
        defaultValue={reminder?.opportunity_id ?? ""}
        error={errors.opportunity_id?.[0]}
      />
      <Select
        name="application_id"
        label="Application (optional)"
        placeholder="None"
        options={applications.map((item) => ({ value: item.id, label: item.label }))}
        defaultValue={reminder?.application_id ?? ""}
        error={errors.application_id?.[0]}
      />
      <Textarea name="notes" label="Notes" defaultValue={reminder?.notes ?? ""} error={errors.notes?.[0]} />
      <div className="flex justify-end">
        <SubmitButton size="sm" pendingText="Saving...">
          {reminder ? "Save reminder" : "Add reminder"}
        </SubmitButton>
      </div>
    </form>
  );
}
