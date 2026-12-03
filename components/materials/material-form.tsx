"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { createMaterial, updateMaterial } from "@/lib/actions/materials";
import { MATERIAL_STATUSES } from "@/lib/constants";
import { initialFormState } from "@/lib/form-state";
import type { Material } from "@/lib/supabase/types";

interface MaterialFormProps {
  material?: Material;
  applications?: { id: string; label: string }[];
  applicationId?: string;
}

export function MaterialForm({ material, applications = [], applicationId }: MaterialFormProps) {
  const action = material ? updateMaterial : createMaterial;
  const [state, formAction] = useActionState(action, initialFormState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-3">
      {material && <input type="hidden" name="id" value={material.id} />}
      {applicationId ? (
        <input type="hidden" name="application_id" value={applicationId} />
      ) : (
        <Select
          name="application_id"
          label="Application"
          placeholder={applications.length ? "Select application" : "No applications yet"}
          options={applications.map((application) => ({ value: application.id, label: application.label }))}
          defaultValue={material?.application_id}
          required
          error={errors.application_id?.[0]}
        />
      )}
      {state.message && (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          {state.message}
        </p>
      )}
      <Input
        name="name"
        label="Material name"
        required
        maxLength={120}
        defaultValue={material?.name}
        error={errors.name?.[0]}
      />
      <Textarea
        name="description"
        label="Description"
        defaultValue={material?.description ?? ""}
        error={errors.description?.[0]}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          name="status"
          label="Status"
          options={MATERIAL_STATUSES}
          defaultValue={material?.status ?? "needed"}
          error={errors.status?.[0]}
        />
        <Input
          name="file_reference"
          label="File reference"
          placeholder="Path, drive link, or note"
          defaultValue={material?.file_reference ?? ""}
          error={errors.file_reference?.[0]}
        />
      </div>
      <Textarea
        name="notes"
        label="Notes"
        defaultValue={material?.notes ?? ""}
        error={errors.notes?.[0]}
      />
      <div className="flex justify-end">
        <SubmitButton size="sm" pendingText="Saving...">
          {material ? "Save material" : "Add material"}
        </SubmitButton>
      </div>
    </form>
  );
}
