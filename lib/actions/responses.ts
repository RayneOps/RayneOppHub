"use server";

import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { responseSchema, flattenFieldErrors } from "@/lib/validation";
import { mapApplicationStatusToOpportunity, mapResponseTypeToApplicationStatus } from "@/lib/constants";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/form-state";
import {
  getFormNullableString,
  getFormString,
  ownsRow,
  revalidateWorkspace,
} from "@/lib/action-helpers";

function readResponseForm(formData: FormData) {
  return {
    application_id: getFormString(formData, "application_id"),
    response_type: getFormString(formData, "response_type"),
    received_date: getFormString(formData, "received_date") || new Date().toISOString().slice(0, 10),
    sender: getFormNullableString(formData, "sender"),
    summary: getFormString(formData, "summary"),
    message_text: getFormNullableString(formData, "message_text"),
    next_action: getFormNullableString(formData, "next_action"),
    next_action_due: getFormNullableString(formData, "next_action_due"),
  };
}

export async function createResponse(_state: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();

  const parsed = responseSchema.safeParse(readResponseForm(formData));
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields", fieldErrors: flattenFieldErrors(parsed.error) };
  }

  if (!(await ownsRow(supabase, "applications", user.id, parsed.data.application_id))) {
    return { status: "error", message: "Select one of your applications", fieldErrors: { application_id: ["Unknown application"] } };
  }

  const { data: application } = await supabase
    .from("applications")
    .select("id, status, opportunity_id")
    .eq("user_id", user.id)
    .eq("id", parsed.data.application_id)
    .single();

  const { data, error } = await supabase
    .from("email_responses")
    .insert({ ...parsed.data, user_id: user.id })
    .select()
    .single();

  if (error) {
    console.error("[createResponse]", error);
    return { status: "error", message: "Failed to record response" };
  }

  const newApplicationStatus = mapResponseTypeToApplicationStatus(parsed.data.response_type);
  if (application && newApplicationStatus && newApplicationStatus !== application.status) {
    await supabase
      .from("applications")
      .update({ status: newApplicationStatus })
      .eq("user_id", user.id)
      .eq("id", application.id);

    await supabase
      .from("opportunities")
      .update({ status: mapApplicationStatusToOpportunity(newApplicationStatus) })
      .eq("user_id", user.id)
      .eq("id", application.opportunity_id);

    await logActivity(
      supabase,
      user.id,
      "application",
      application.id,
      "status_change",
      `Response updated application status to ${newApplicationStatus.replaceAll("_", " ")}`
    );
  }

  await logActivity(
    supabase,
    user.id,
    "response",
    data.id,
    "create",
    `Recorded ${parsed.data.response_type.replaceAll("_", " ")} response`
  );
  revalidatePath(`/applications/${parsed.data.application_id}`);
  revalidateWorkspace();
  redirect(`/applications/${parsed.data.application_id}?flash=Response+recorded#response-${data.id}`);
}

export async function updateResponse(_state: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const id = getFormString(formData, "id");
  if (!id) return { status: "error", message: "Missing response ID" };

  const parsed = responseSchema.safeParse(readResponseForm(formData));
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields", fieldErrors: flattenFieldErrors(parsed.error) };
  }

  const { data: existing } = await supabase
    .from("email_responses")
    .select("application_id")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (!existing) return { status: "error", message: "Response not found" };
  if (parsed.data.application_id !== existing.application_id) {
    return { status: "error", message: "A response cannot be moved to another application" };
  }

  const { data, error } = await supabase
    .from("email_responses")
    .update(parsed.data)
    .eq("user_id", user.id)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("[updateResponse]", error);
    return { status: "error", message: "Failed to update response" };
  }

  await logActivity(supabase, user.id, "response", id, "update", "Updated recorded response");
  revalidatePath(`/applications/${data.application_id}`);
  revalidateWorkspace();
  redirect(`/applications/${data.application_id}?flash=Response+updated#response-${id}`);
}

export async function deleteResponse(id: string) {
  const { supabase, user } = await requireUser();

  const { data } = await supabase
    .from("email_responses")
    .select("application_id")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (!data) redirect(`/applications?flash=Response+not+found`);

  const { error } = await supabase
    .from("email_responses")
    .delete()
    .eq("user_id", user.id)
    .eq("id", id);

  if (error) {
    console.error("[deleteResponse]", error);
    redirect(`/applications/${data.application_id}?flash=Failed+to+delete+response`);
  }

  await logActivity(supabase, user.id, "response", null, "delete", "Deleted recorded response");
  revalidatePath(`/applications/${data.application_id}`);
  revalidateWorkspace();
  redirect(`/applications/${data.application_id}?flash=Response+deleted`);
}
