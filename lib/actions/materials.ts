"use server";

import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { materialSchema, flattenFieldErrors } from "@/lib/validation";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/form-state";
import {
  getFormNullableString,
  getFormString,
  ownsRow,
  revalidateWorkspace,
} from "@/lib/action-helpers";

function readMaterialForm(formData: FormData) {
  return {
    application_id: getFormString(formData, "application_id"),
    name: getFormString(formData, "name"),
    description: getFormNullableString(formData, "description"),
    status: getFormString(formData, "status") || "needed",
    file_reference: getFormNullableString(formData, "file_reference"),
    notes: getFormNullableString(formData, "notes"),
  };
}

export async function createMaterial(_state: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();

  const parsed = materialSchema.safeParse(readMaterialForm(formData));
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields", fieldErrors: flattenFieldErrors(parsed.error) };
  }

  if (!(await ownsRow(supabase, "applications", user.id, parsed.data.application_id))) {
    return { status: "error", message: "Select one of your applications", fieldErrors: { application_id: ["Unknown application"] } };
  }

  const { data, error } = await supabase
    .from("materials")
    .insert({ ...parsed.data, user_id: user.id })
    .select()
    .single();

  if (error) {
    console.error("[createMaterial]", error);
    return { status: "error", message: "Failed to create material" };
  }

  await logActivity(supabase, user.id, "material", data.id, "create", `Created material "${data.name}"`);
  revalidatePath("/materials");
  revalidatePath(`/applications/${data.application_id}`);
  revalidateWorkspace();
  redirect(`/materials/${data.id}?flash=Material+created`);
}

export async function updateMaterial(_state: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const id = getFormString(formData, "id");
  if (!id) return { status: "error", message: "Missing material ID" };

  const parsed = materialSchema.safeParse(readMaterialForm(formData));
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields", fieldErrors: flattenFieldErrors(parsed.error) };
  }

  if (!(await ownsRow(supabase, "applications", user.id, parsed.data.application_id))) {
    return { status: "error", message: "Select one of your applications", fieldErrors: { application_id: ["Unknown application"] } };
  }

  const { data, error } = await supabase
    .from("materials")
    .update(parsed.data)
    .eq("user_id", user.id)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("[updateMaterial]", error);
    return { status: "error", message: "Failed to update material" };
  }

  await logActivity(supabase, user.id, "material", data.id, "update", `Updated material "${data.name}"`);
  revalidatePath("/materials");
  revalidatePath(`/applications/${data.application_id}`);
  revalidateWorkspace();
  redirect(`/materials/${id}?flash=Material+updated`);
}

const MATERIAL_STATUS_VALUES = ["needed", "in_progress", "ready", "submitted"] as const;

export async function updateMaterialStatus(id: string, status: string) {
  const { supabase, user } = await requireUser();
  const nextStatus = MATERIAL_STATUS_VALUES.find((value) => value === status);
  if (!nextStatus) {
    redirect(`/materials?flash=Invalid+status`);
  }

  const { data, error } = await supabase
    .from("materials")
    .update({ status: nextStatus })
    .eq("user_id", user.id)
    .eq("id", id)
    .select("id, name, application_id")
    .single();

  if (error) {
    console.error("[updateMaterialStatus]", error);
    redirect(`/materials?flash=Failed+to+update+material`);
  }

  await logActivity(supabase, user.id, "material", id, "status_change", `Material "${data.name}" marked ${status.replaceAll("_", " ")}`);
  revalidatePath("/materials");
  revalidatePath(`/applications/${data.application_id}`);
  revalidateWorkspace();
  redirect(`/materials?flash=Material+status+updated`);
}

export async function deleteMaterial(id: string) {
  const { supabase, user } = await requireUser();

  const { data } = await supabase
    .from("materials")
    .select("name, application_id")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (!data) redirect(`/materials?flash=Material+not+found`);

  const { error } = await supabase
    .from("materials")
    .delete()
    .eq("user_id", user.id)
    .eq("id", id);

  if (error) {
    console.error("[deleteMaterial]", error);
    redirect(`/materials/${id}?flash=Failed+to+delete+material`);
  }

  await logActivity(supabase, user.id, "material", null, "delete", `Deleted material "${data.name}"`);
  revalidatePath("/materials");
  revalidatePath(`/applications/${data.application_id}`);
  revalidateWorkspace();
  redirect(`/materials?flash=Material+deleted`);
}
