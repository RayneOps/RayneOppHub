"use server";

import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { applicationSchema, flattenFieldErrors } from "@/lib/validation";
import { APPLICATION_STATUSES, mapApplicationStatusToOpportunity } from "@/lib/constants";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/form-state";
import { getFormNullableString, getFormString, revalidateWorkspace } from "@/lib/action-helpers";

export async function updateApplication(_state: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const id = getFormString(formData, "id");
  if (!id) return { status: "error", message: "Missing application ID" };

  const parsed = applicationSchema.safeParse({
    opportunity_id: getFormString(formData, "opportunity_id"),
    status: getFormString(formData, "status") || "preparing",
    submission_date: getFormNullableString(formData, "submission_date"),
    reference_number: getFormNullableString(formData, "reference_number"),
    confirmation: getFormNullableString(formData, "confirmation"),
    expected_decision_date: getFormNullableString(formData, "expected_decision_date"),
    follow_up_date: getFormNullableString(formData, "follow_up_date"),
    interview_date: getFormNullableString(formData, "interview_date"),
    interview_time: getFormNullableString(formData, "interview_time"),
    interview_details: getFormNullableString(formData, "interview_details"),
    outcome_notes: getFormNullableString(formData, "outcome_notes"),
    notes: getFormNullableString(formData, "notes"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields", fieldErrors: flattenFieldErrors(parsed.error) };
  }

  const { data: before, error: beforeError } = await supabase
    .from("applications")
    .select("status, opportunity_id, opportunity:opportunities(title)")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (beforeError || !before) {
    return { status: "error", message: "Application not found" };
  }
  if (parsed.data.opportunity_id !== before.opportunity_id) {
    return { status: "error", message: "An application cannot be moved to a different opportunity" };
  }

  const { data, error } = await supabase
    .from("applications")
    .update(parsed.data)
    .eq("user_id", user.id)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("[updateApplication]", error);
    return { status: "error", message: "Failed to update application" };
  }

  if (parsed.data.status !== before.status) {
    await supabase
      .from("opportunities")
      .update({ status: mapApplicationStatusToOpportunity(parsed.data.status) })
      .eq("user_id", user.id)
      .eq("id", data.opportunity_id);

    await logActivity(
      supabase,
      user.id,
      "application",
      data.id,
      "status_change",
      `Application status changed to ${parsed.data.status.replaceAll("_", " ")}`
    );
  } else {
    await logActivity(supabase, user.id, "application", data.id, "update", "Updated application details");
  }

  revalidatePath(`/applications/${id}`);
  revalidateWorkspace();
  redirect(`/applications/${id}?flash=Application+updated`);
}

export async function updateApplicationStatusForm(formData: FormData) {
  await updateApplicationStatus(getFormString(formData, "id"), getFormString(formData, "status"));
}

export async function updateApplicationStatus(id: string, status: string) {
  const { supabase, user } = await requireUser();

  if (!APPLICATION_STATUSES.some((item) => item.value === status)) {
    redirect(`/applications/${id}?flash=Invalid+status`);
  }

  const { data: before } = await supabase
    .from("applications")
    .select("status, opportunity_id")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (!before) {
    redirect(`/applications?flash=Application+not+found`);
  }

  const { data, error } = await supabase
    .from("applications")
    .update({ status })
    .eq("user_id", user.id)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("[updateApplicationStatus]", error);
    redirect(`/applications/${id}?flash=Failed+to+update+status`);
  }

  await supabase
    .from("opportunities")
    .update({ status: mapApplicationStatusToOpportunity(status) })
    .eq("user_id", user.id)
    .eq("id", data.opportunity_id);

  await logActivity(
    supabase,
    user.id,
    "application",
    id,
    "status_change",
    `Status changed from ${before.status.replaceAll("_", " ")} to ${status.replaceAll("_", " ")}`
  );
  revalidatePath(`/applications/${id}`);
  revalidateWorkspace();
  redirect(`/applications/${id}?flash=Status+updated`);
}
