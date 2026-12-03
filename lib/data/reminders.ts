import type { Database } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Reminder, ReminderInsert } from "@/lib/supabase/types";

export async function getReminders(supabase: SupabaseClient<Database>, params: {
  userId: string;
  includeCompleted?: boolean;
  includeDismissed?: boolean;
  dueBefore?: string;
}) {
  const { userId, includeCompleted = false, includeDismissed = false, dueBefore } = params;

  let query = supabase
    .from("reminders")
    .select("*")
    .eq("user_id", userId)
    .order("due_date", { ascending: true });

  if (!includeCompleted) query = query.is("completed_at", null);
  if (!includeDismissed) query = query.is("dismissed_at", null);
  if (dueBefore) query = query.lte("due_date", dueBefore);

  const { data, error } = await query;
  if (error) throw error;
  return data as Reminder[];
}

export async function getReminder(supabase: SupabaseClient<Database>, userId: string, id: string) {
  const { data, error } = await supabase
    .from("reminders")
    .select("*")
    .eq("user_id", userId)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as Reminder | null) ?? null;
}

export async function createReminder(supabase: SupabaseClient<Database>, userId: string, input: ReminderInsert) {
  const { data, error } = await supabase
    .from("reminders")
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data as Reminder;
}

export async function updateReminder(supabase: SupabaseClient<Database>, userId: string, id: string, updates: Partial<ReminderInsert>) {
  const { data, error } = await supabase
    .from("reminders")
    .update(updates)
    .eq("user_id", userId)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Reminder;
}

export async function completeReminder(supabase: SupabaseClient<Database>, userId: string, id: string) {
  const { data, error } = await supabase
    .from("reminders")
    .update({ completed_at: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Reminder;
}

export async function dismissReminder(supabase: SupabaseClient<Database>, userId: string, id: string) {
  const { data, error } = await supabase
    .from("reminders")
    .update({ dismissed_at: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Reminder;
}

export async function deleteReminder(supabase: SupabaseClient<Database>, userId: string, id: string) {
  const { error } = await supabase
    .from("reminders")
    .delete()
    .eq("user_id", userId)
    .eq("id", id);
  if (error) throw error;
}

export async function getActiveRemindersForCalendar(supabase: SupabaseClient<Database>, userId: string) {
  const { data, error } = await supabase
    .from("reminders")
    .select("id, title, due_date, due_time, opportunity_id, application_id")
    .eq("user_id", userId)
    .is("completed_at", null)
    .is("dismissed_at", null);
  if (error) throw error;
  return data as Pick<Reminder, "id" | "title" | "due_date" | "due_time" | "opportunity_id" | "application_id">[];
}
