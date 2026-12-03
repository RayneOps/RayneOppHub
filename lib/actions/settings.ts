"use server";

import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { settingsSchema, flattenFieldErrors } from "@/lib/validation";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/form-state";
import { getFormNullableString, getFormString, revalidateWorkspace } from "@/lib/action-helpers";

export async function updateSettings(_state: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();

  const parsed = settingsSchema.safeParse({
    display_name: getFormNullableString(formData, "display_name"),
    timezone: getFormString(formData, "timezone") || "UTC",
    browser_notifications: formData.get("browser_notifications") === "on",
    notify_deadlines: formData.get("notify_deadlines") === "on",
    notify_follow_ups: formData.get("notify_follow_ups") === "on",
    remind_days_before: getFormString(formData, "remind_days_before") || "7",
    daily_brief_enabled: formData.get("daily_brief_enabled") === "on",
  });

  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields", fieldErrors: flattenFieldErrors(parsed.error) };
  }

  const { error } = await supabase
    .from("user_settings")
    .upsert({ user_id: user.id, ...parsed.data }, { onConflict: "user_id" });

  if (error) {
    console.error("[updateSettings]", error);
    return { status: "error", message: "Failed to update settings" };
  }

  await logActivity(supabase, user.id, "settings", user.id, "update", "Updated workspace settings");
  revalidatePath("/settings");
  revalidateWorkspace();
  return { status: "success", message: "Settings saved" };
}

export async function setTimezoneAction(timezone: string) {
  const { supabase, user } = await requireUser();

  try {
    new Intl.DateTimeFormat(undefined, { timeZone: timezone });
  } catch {
    return { status: "error" as const, message: "Invalid timezone" };
  }

  const { error } = await supabase
    .from("user_settings")
    .upsert({ user_id: user.id, timezone }, { onConflict: "user_id" });

  if (error) {
    console.error("[setTimezoneAction]", error);
    return { status: "error" as const, message: "Failed to set timezone" };
  }

  revalidatePath("/settings");
  revalidateWorkspace();
  return { status: "success" as const, message: "Timezone updated" };
}
