"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { updateApplication } from "@/lib/actions/applications";
import { APPLICATION_STATUSES } from "@/lib/constants";
import { initialFormState } from "@/lib/form-state";
import type { Application } from "@/lib/supabase/types";

export function ApplicationForm({ application }: { application: Application }) {
  const [state, formAction] = useActionState(updateApplication, initialFormState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="id" value={application.id} />
      <input type="hidden" name="opportunity_id" value={application.opportunity_id} />
      {state.message && (
        <p
          role="alert"
          className="rounded-lg border border-rose-200/80 bg-rose-50/70 px-3 py-2 text-[12px] text-rose-700 dark:border-rose-800/60 dark:bg-rose-900/20 dark:text-rose-200"
        >
          {state.message}
        </p>
      )}

      <fieldset className="space-y-3">
        <legend className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">
          Status and reference
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            name="status"
            label="Status"
            options={APPLICATION_STATUSES}
            defaultValue={application.status}
            error={errors.status?.[0]}
          />
          <Input
            name="submission_date"
            type="date"
            label="Submission date"
            defaultValue={application.submission_date ?? ""}
            error={errors.submission_date?.[0]}
          />
          <Input
            name="reference_number"
            label="Reference number"
            maxLength={120}
            defaultValue={application.reference_number ?? ""}
            error={errors.reference_number?.[0]}
          />
          <Input
            name="confirmation"
            label="Confirmation"
            defaultValue={application.confirmation ?? ""}
            error={errors.confirmation?.[0]}
          />
        </div>
      </fieldset>

      <fieldset className="space-y-3 border-t border-ink-100 pt-5 dark:border-ink-800">
        <legend className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">
          Key dates
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="expected_decision_date"
            type="date"
            label="Expected decision"
            defaultValue={application.expected_decision_date ?? ""}
            error={errors.expected_decision_date?.[0]}
          />
          <Input
            name="follow_up_date"
            type="date"
            label="Follow-up date"
            defaultValue={application.follow_up_date ?? ""}
            error={errors.follow_up_date?.[0]}
          />
          <Input
            name="interview_date"
            type="date"
            label="Interview date"
            defaultValue={application.interview_date ?? ""}
            error={errors.interview_date?.[0]}
          />
          <Input
            name="interview_time"
            type="time"
            label="Interview time"
            defaultValue={application.interview_time?.slice(0, 5) ?? ""}
            error={errors.interview_time?.[0]}
          />
        </div>
      </fieldset>

      <fieldset className="space-y-3 border-t border-ink-100 pt-5 dark:border-ink-800">
        <legend className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">
          Interview and outcome
        </legend>
        <Textarea
          name="interview_details"
          label="Interview details"
          defaultValue={application.interview_details ?? ""}
          error={errors.interview_details?.[0]}
        />
        <Textarea
          name="outcome_notes"
          label="Outcome notes"
          defaultValue={application.outcome_notes ?? ""}
          error={errors.outcome_notes?.[0]}
        />
      </fieldset>

      <fieldset className="space-y-3 border-t border-ink-100 pt-5 dark:border-ink-800">
        <legend className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">
          Working notes
        </legend>
        <Textarea
          name="notes"
          label="Notes"
          rows={5}
          defaultValue={application.notes ?? ""}
          error={errors.notes?.[0]}
        />
      </fieldset>

      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 -mx-4 flex items-center justify-end gap-2 border-t border-border-subtle bg-surface-container-lowest/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
        <SubmitButton pendingText="Saving...">Save application</SubmitButton>
      </div>
    </form>
  );
}
