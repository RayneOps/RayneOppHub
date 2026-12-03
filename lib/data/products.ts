import type { Database } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Product, ProductInsert } from "@/lib/supabase/types";

export async function getProducts(supabase: SupabaseClient<Database>, userId: string, includeArchived = false) {
  let query = supabase
    .from("products")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (!includeArchived) query = query.is("archived_at", null);

  const { data, error } = await query;
  if (error) throw error;
  return data as Product[];
}

export async function getProduct(supabase: SupabaseClient<Database>, userId: string, id: string) {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("user_id", userId)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as Product | null) ?? null;
}

export async function createProduct(supabase: SupabaseClient<Database>, userId: string, input: ProductInsert) {
  const { data, error } = await supabase
    .from("products")
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data as Product;
}

export async function updateProduct(supabase: SupabaseClient<Database>, userId: string, id: string, updates: Partial<ProductInsert>) {
  const { data, error } = await supabase
    .from("products")
    .update(updates)
    .eq("user_id", userId)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Product;
}

export async function archiveProduct(supabase: SupabaseClient<Database>, userId: string, id: string) {
  const { data, error } = await supabase
    .from("products")
    .update({ archived_at: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Product;
}

export async function restoreProduct(supabase: SupabaseClient<Database>, userId: string, id: string) {
  const { data, error } = await supabase
    .from("products")
    .update({ archived_at: null })
    .eq("user_id", userId)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Product;
}

export async function deleteProduct(supabase: SupabaseClient<Database>, userId: string, id: string) {
  const { error } = await supabase
    .from("products")
    .delete()
    .eq("user_id", userId)
    .eq("id", id);
  if (error) throw error;
}

export async function countActiveOpportunitiesByProduct(supabase: SupabaseClient<Database>, userId: string, productId: string) {
  const { count, error } = await supabase
    .from("opportunities")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("product_id", productId)
    .is("archived_at", null);
  if (error) throw error;
  return count ?? 0;
}

export async function seedStarterProducts(supabase: SupabaseClient<Database>, userId: string) {
  const STARTER_PRODUCTS = [
    { name: "ProspectOS", description: "Sales intelligence and prospecting platform", website_url: "https://prospectos.example.com" },
    { name: "OpenOrbit", description: "Developer experience and API platform", website_url: "https://openorbit.example.com" },
    { name: "NovrSOC", description: "Security operations and compliance platform", website_url: "https://novrsoc.example.com" },
  ];

  const created: Product[] = [];
  for (const p of STARTER_PRODUCTS) {
    const { data: existing } = await supabase
      .from("products")
      .select("id")
      .eq("user_id", userId)
      .ilike("name", p.name)
      .maybeSingle();
    if (existing) continue;

    const { data, error } = await supabase
      .from("products")
      .insert({ ...p, user_id: userId, is_seeded: true })
      .select()
      .single();
    if (error) {
      console.error("[seed] failed:", error);
      continue;
    }
    created.push(data as Product);
  }
  return created;
}
