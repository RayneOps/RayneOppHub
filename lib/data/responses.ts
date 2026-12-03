import type { Database } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { EmailResponse, EmailResponseInsert } from "@/lib/supabase/types";

export async function getResponses(supabase: SupabaseClient<Database>, params: {
  userId: string;
  applicationId?: string;
}) {
  const { userId, applicationId } = params;

  let query = supabase
    .from("email_responses")
    .select("*")
    .eq("user_id", userId)
    .order("received_date", { ascending: false });

  if (applicationId) query = query.eq("application_id", applicationId);

  const { data, error } = await query;
  if (error) throw error;
  return data as EmailResponse[];
}

export async function createResponse(supabase: SupabaseClient<Database>, userId: string, input: EmailResponseInsert) {
  const { data, error } = await supabase
    .from("email_responses")
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data as EmailResponse;
}

export async function updateResponse(supabase: SupabaseClient<Database>, userId: string, id: string, updates: Partial<EmailResponseInsert>) {
  const { data, error } = await supabase
    .from("email_responses")
    .update(updates)
    .eq("user_id", userId)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as EmailResponse;
}

export async function deleteResponse(supabase: SupabaseClient<Database>, userId: string, id: string) {
  const { error } = await supabase
    .from("email_responses")
    .delete()
    .eq("user_id", userId)
    .eq("id", id);
  if (error) throw error;
}
