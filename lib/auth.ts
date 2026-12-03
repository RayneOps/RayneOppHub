import { createClient, createClientReadonly } from "@/lib/supabase/server";
import { getDefaultTimezone, isEmailAllowed } from "@/lib/env";
import { redirect } from "next/navigation";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Database, UserSettings } from "@/lib/supabase/types";

export type AuthenticatedContext = {
  supabase: SupabaseClient<Database>;
  user: User;
};

/**
 * Requires an authenticated and allowlisted user. Every protected page and
 * server action calls this; middleware is a first line of defence only.
 */
export async function requireUser(): Promise<AuthenticatedContext> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  if (!user.email || !isEmailAllowed(user.email)) {
    redirect("/unauthorized");
  }

  return { supabase, user };
}

export async function getOptionalUser(): Promise<{
  supabase: SupabaseClient<Database> | null;
  user: User | null;
}> {
  const supabase = await createClientReadonly();
  if (!supabase) return { supabase: null, user: null };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { supabase, user: user ?? null };
}

export async function ensureSettings(supabase: SupabaseClient<Database>, userId: string) {
  const { data, error } = await supabase
    .from("user_settings")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("[ensureSettings] read failed", error.message);
    return null;
  }
  if (data) return data;

  const { data: created, error: insertError } = await supabase
    .from("user_settings")
    .insert({ user_id: userId, timezone: getDefaultTimezone() })
    .select()
    .single();

  if (insertError) {
    // A concurrent request may have created the row; re-read before failing.
    const { data: existing } = await supabase
      .from("user_settings")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    if (existing) return existing;
    console.error("[ensureSettings] insert failed", insertError.message);
    return null;
  }

  return created;
}

export async function getSettings(supabase: SupabaseClient<Database>, userId: string) {
  const { data } = await supabase
    .from("user_settings")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  return data;
}

export function getFallbackSettings(userId: string): UserSettings {
  return {
    user_id: userId,
    display_name: null,
    timezone: getDefaultTimezone(),
    browser_notifications: false,
    notify_deadlines: true,
    notify_follow_ups: true,
    remind_days_before: 7,
    daily_brief_enabled: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

export async function getSettingsOrDefaults(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<UserSettings> {
  const existing = await getSettings(supabase, userId);
  if (existing) return existing;
  const created = await ensureSettings(supabase, userId);
  return created ?? getFallbackSettings(userId);
}
