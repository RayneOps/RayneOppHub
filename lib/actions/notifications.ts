"use server";

import { requireUser } from "@/lib/auth";
import { dismissNotification } from "@/lib/data/notifications";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function dismissNotificationAction(key: string) {
  const { supabase, user } = await requireUser();
  await dismissNotification(supabase, user.id, key);
  revalidatePath("/notifications");
  revalidatePath("/");
  redirect(`/notifications?flash=Notification+dismissed`);
}

export async function restoreNotificationAction(key: string) {
  const { supabase, user } = await requireUser();
  await supabase
    .from("notification_dismissals")
    .delete()
    .eq("user_id", user.id)
    .eq("notification_key", key);
  revalidatePath("/notifications");
  revalidatePath("/");
  redirect(`/notifications?flash=Notification+restored`);
}
