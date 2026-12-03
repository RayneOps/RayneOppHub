import type { Database } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { NotificationDismissal } from "@/lib/supabase/types";

export async function getDismissedKeys(supabase: SupabaseClient<Database>, userId: string) {
  const { data, error } = await supabase
    .from("notification_dismissals")
    .select("notification_key")
    .eq("user_id", userId);
  if (error) throw error;
  return new Set(((data ?? []) as Pick<NotificationDismissal, "notification_key">[]).map((d) => d.notification_key));
}

export async function dismissNotification(supabase: SupabaseClient<Database>, userId: string, key: string) {
  const { error } = await supabase
    .from("notification_dismissals")
    .upsert({ user_id: userId, notification_key: key, dismissed_at: new Date().toISOString() });
  if (error) throw error;
}

export async function restoreNotification(supabase: SupabaseClient<Database>, userId: string, key: string) {
  const { error } = await supabase
    .from("notification_dismissals")
    .delete()
    .eq("user_id", userId)
    .eq("notification_key", key);
  if (error) throw error;
}
