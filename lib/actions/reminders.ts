"use server";

import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { reminderSchema, flattenFieldErrors } from "@/lib/validation";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/form-state";
import {
  getFormNullableString,
  getFormString,
  ownsRow,
  revalidateWorkspace,
} from "@/lib/action-helpers";

async function validateLinks(
  supabase: Awaited<ReturnType<typeof requireUser>>["supabase"],
  userId: string,
  opportunityId: string | null | undefined,
  applicationId: string | null | undefined
): Promise<FormState | null> {
  if (opportunityId && !(await ownsRow(supabase, "opportunities", userId, opportunityId))) {
    return { status: "error", message: "Select one of your opportunities", fieldErrors: { opportunity_id: ["Unknown opportunity"] } };
  }
  if (applicationId && !(await ownsRow(supabase, "applications", userId, applicationId))) {
    return { status: "error", message: "Select one of your applications", fieldErrors: { application_id: ["Unknown application"] } };
  }
  return null;
}

function readReminderForm(formData: FormData) {
  return {
    title: getFormString(formData, "title"),
    notes: getFormNullableString(formData, "notes"),
    due_date: getFormString(formData, "due_date"),
    due_time: getFormNullableString(formData, "due_time"),
    opportunity_id: getFormNullableString(formData, "opportunity_id"),
    application_id: getFormNullableString(formData, "application_id"),
  };
}

export async function createReminder(_state: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();

  const parsed = reminderSchema.safeParse(readReminderForm(formData));
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields", fieldErrors: flattenFieldErrors(parsed.error) };
  }

  const linkError = await validateLinks(supabase, user.id, parsed.data.opportunity_id, parsed.data.application_id);
  if (linkError) return linkError;

  const { data, error } = await supabase
    .from("reminders")
    .insert({ ...parsed.data, user_id: user.id })
    .select()
    .single();

  if (error) {
    console.error("[createReminder]", error);
    return { status: "error", message: "Failed to create reminder" };
  }

  await logActivity(supabase, user.id, "reminder", data.id, "create", `Created reminder "${data.title}"`);
  revalidatePath("/calendar");
  revalidateWorkspace();
  redirect(`/calendar?flash=Reminder+created`);
}

export async function updateReminder(_state: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const id = getFormString(formData, "id");
  if (!id) return { status: "error", message: "Missing reminder ID" };

  const parsed = reminderSchema.safeParse(readReminderForm(formData));
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields", fieldErrors: flattenFieldErrors(parsed.error) };
  }

  const linkError = await validateLinks(supabase, user.id, parsed.data.opportunity_id, parsed.data.application_id);
  if (linkError) return linkError;

  const { data, error } = await supabase
    .from("reminders")
    .update(parsed.data)
    .eq("user_id", user.id)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("[updateReminder]", error);
    return { status: "error", message: "Failed to update reminder" };
  }

  await logActivity(supabase, user.id, "reminder", data.id, "update", `Updated reminder "${data.title}"`);
  revalidatePath("/calendar");
  revalidateWorkspace();
  redirect(`/calendar?flash=Reminder+updated`);
}

async function setReminderState(id: string, patch: { completed_at?: string | null; dismissed_at?: string | null }, action: string) {
  const { supabase, user } = await requireUser();

  const { data, error } = await supabase
    .from("reminders")
    .update(patch)
    .eq("user_id", user.id)
    .eq("id", id)
    .select("id, title")
    .maybeSingle();

  if (error || !data) {
    console.error("[setReminderState]", error);
    redirect(`/calendar?flash=Failed+to+update+reminder`);
  }

  await logActivity(supabase, user.id, "reminder", id, action, `${action === "complete" ? "Completed" : action === "dismiss" ? "Dismissed" : "Reopened"} reminder "${data.title}"`);
  revalidatePath("/calendar");
  revalidateWorkspace();
  redirect(`/calendar?flash=Reminder+${action === "complete" ? "completed" : action === "dismiss" ? "dismissed" : "reopened"}`);
}

export async function completeReminder(id: string) {
  await setReminderState(id, { completed_at: new Date().toISOString(), dismissed_at: null }, "complete");
}

export async function dismissReminder(id: string) {
  await setReminderState(id, { dismissed_at: new Date().toISOString() }, "dismiss");
}

export async function reopenReminder(id: string) {
  await setReminderState(id, { completed_at: null, dismissed_at: null }, "reopen");
}

export async function deleteReminder(id: string) {
  const { supabase, user } = await requireUser();

  const { data } = await supabase
    .from("reminders")
    .select("title")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (!data) redirect(`/calendar?flash=Reminder+not+found`);

  const { error } = await supabase
    .from("reminders")
    .delete()
    .eq("user_id", user.id)
    .eq("id", id);

  if (error) {
    console.error("[deleteReminder]", error);
    redirect(`/calendar?flash=Failed+to+delete+reminder`);
  }

  await logActivity(supabase, user.id, "reminder", null, "delete", `Deleted reminder "${data.title}"`);
  revalidatePath("/calendar");
  revalidateWorkspace();
  redirect(`/calendar?flash=Reminder+deleted`);
}
