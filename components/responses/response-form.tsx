"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { createResponse } from "@/lib/actions/responses";
import { RESPONSE_TYPES } from "@/lib/constants";
import { initialFormState } from "@/lib/form-state";

export function ResponseForm({ applicationId, today }: { applicationId: string; today: string }) {
  const [state, formAction] = useActionState(createResponse, initialFormState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="application_id" value={applicationId} />
      {state.message && (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          {state.message}
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          name="response_type"
          label="Response type"
          options={RESPONSE_TYPES}
          required
          error={errors.response_type?.[0]}
        />
        <Input
          name="received_date"
          type="date"
          label="Received date"
          defaultValue={today}
          required
          error={errors.received_date?.[0]}
        />
      </div>
      <Input name="sender" label="Sender" maxLength={200} error={errors.sender?.[0]} />
      <Textarea name="summary" label="Summary" required error={errors.summary?.[0]} />
      <Textarea
        name="message_text"
        label="Message (optional)"
        rows={4}
        error={errors.message_text?.[0]}
      />
      <Textarea name="next_action" label="Next action" error={errors.next_action?.[0]} />
      <Input
        name="next_action_due"
        type="date"
        label="Next action due"
        error={errors.next_action_due?.[0]}
      />
      <div className="flex justify-end">
        <SubmitButton size="sm" pendingText="Recording...">
          Record response
        </SubmitButton>
      </div>
    </form>
  );
}
