import type { Database } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Material, MaterialInsert } from "@/lib/supabase/types";
import { buildOrSearch } from "@/lib/search";

export type MaterialWithApplication = Material & {
  applications?: {
    id: string;
    opportunity_id: string;
    opportunities?: { title: string } | null;
  } | null;
};

export async function getMaterials(supabase: SupabaseClient<Database>, params: {
  userId: string;
  applicationId?: string;
  status?: string;
  q?: string;
}) {
  const { userId, applicationId, status, q } = params;

  let query = supabase
    .from("materials")
    .select("*, applications(id, opportunity_id, opportunities(title))")
    .eq("user_id", userId);

  if (applicationId) query = query.eq("application_id", applicationId);
  if (status) query = query.eq("status", status as Material["status"]);

  const orSearch = q ? buildOrSearch(["name", "description", "notes"], q) : null;
  if (orSearch) query = query.or(orSearch);

  query = query.order("created_at", { ascending: false });

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as MaterialWithApplication[];
}

export async function getMaterial(supabase: SupabaseClient<Database>, userId: string, id: string) {
  const { data, error } = await supabase
    .from("materials")
    .select("*, applications(id, opportunity_id, opportunities(title))")
    .eq("user_id", userId)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as MaterialWithApplication | null;
}

export async function createMaterial(supabase: SupabaseClient<Database>, userId: string, input: MaterialInsert) {
  const { data, error } = await supabase
    .from("materials")
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data as Material;
}

export async function updateMaterial(
  supabase: SupabaseClient<Database>,
  userId: string,
  id: string,
  updates: Partial<MaterialInsert>
) {
  const { data, error } = await supabase
    .from("materials")
    .update(updates)
    .eq("user_id", userId)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Material;
}

export async function deleteMaterial(supabase: SupabaseClient<Database>, userId: string, id: string) {
  const { error } = await supabase
    .from("materials")
    .delete()
    .eq("user_id", userId)
    .eq("id", id);
  if (error) throw error;
}

export async function getMaterialStats(supabase: SupabaseClient<Database>, userId: string) {
  const { data, error } = await supabase
    .from("materials")
    .select("status")
    .eq("user_id", userId);
  if (error) throw error;
  const counts: Record<string, number> = { needed: 0, in_progress: 0, ready: 0, submitted: 0 };
  for (const row of data ?? []) {
    counts[row.status] = (counts[row.status] ?? 0) + 1;
  }
  return counts;
}
