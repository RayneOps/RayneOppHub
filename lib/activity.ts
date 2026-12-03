import type { Database } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ActivityLogInsert } from "@/lib/supabase/types";

export async function logActivity(
  supabase: SupabaseClient<Database>,
  userId: string,
  entityType: string,
  entityId: string | null,
  action: string,
  summary: string
): Promise<void> {
  const payload: ActivityLogInsert = {
    user_id: userId,
    entity_type: entityType,
    entity_id: entityId,
    action,
    summary,
  };

  const { error } = await supabase.from("activity_logs").insert(payload);
  if (error) {
    console.error("[activity] failed to log:", error.message, payload);
  }
}
