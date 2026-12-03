import type { Database } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import { buildOrSearch, sanitizeSearch } from "@/lib/search";

export type SearchResults = {
  query: string;
  opportunities: {
    id: string;
    title: string;
    organisation: string | null;
    status: string;
    deadline_date: string | null;
    archived_at: string | null;
  }[];
  products: { id: string; name: string; description: string | null; archived_at: string | null }[];
  applications: {
    id: string;
    status: string;
    reference_number: string | null;
    opportunities?: { title: string } | null;
  }[];
  materials: { id: string; name: string; status: string; application_id: string }[];
};

export async function searchAll(supabase: SupabaseClient<Database>, userId: string, rawQuery: string): Promise<SearchResults> {
  const query = sanitizeSearch(rawQuery);
  if (query.length < 2) {
    return { query, opportunities: [], products: [], applications: [], materials: [] };
  }

  const opportunityOr = buildOrSearch(["title", "organisation", "research_notes", "eligibility"], query);
  const productOr = buildOrSearch(["name", "description"], query);
  const applicationOr = buildOrSearch(["reference_number", "notes"], query);
  const materialOr = buildOrSearch(["name", "description", "notes"], query);

  const [opportunities, products, applications, materials] = await Promise.all([
    supabase
      .from("opportunities")
      .select("id, title, organisation, status, deadline_date, archived_at")
      .eq("user_id", userId)
      .or(opportunityOr ?? "id.eq.__no_match__")
      .order("created_at", { ascending: false })
      .limit(15),
    supabase
      .from("products")
      .select("id, name, description, archived_at")
      .eq("user_id", userId)
      .or(productOr ?? "id.eq.__no_match__")
      .order("name", { ascending: true })
      .limit(10),
    supabase
      .from("applications")
      .select("id, status, reference_number, opportunities(title)")
      .eq("user_id", userId)
      .or(applicationOr ?? "id.eq.__no_match__")
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("materials")
      .select("id, name, status, application_id")
      .eq("user_id", userId)
      .or(materialOr ?? "id.eq.__no_match__")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  for (const result of [opportunities, products, applications, materials]) {
    if (result.error) throw result.error;
  }

  return {
    query,
    opportunities: (opportunities.data ?? []) as SearchResults["opportunities"],
    products: (products.data ?? []) as SearchResults["products"],
    applications: (applications.data ?? []) as SearchResults["applications"],
    materials: (materials.data ?? []) as SearchResults["materials"],
  };
}
