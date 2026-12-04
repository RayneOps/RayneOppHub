import type { Database } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Opportunity, OpportunityInsert } from "@/lib/supabase/types";
import { buildOrSearch } from "@/lib/search";
import { addDays } from "@/lib/dates";

export type OpportunityWithProduct = Opportunity & {
  products?: { name: string } | null;
  /** The single application record for this opportunity, when one exists. */
  application?: { id: string; status: string } | null;
};

export type OpportunityListParams = {
  userId: string;
  type?: "personal" | "product";
  productId?: string;
  status?: string;
  category?: string;
  q?: string;
  deadline?: "all" | "overdue" | "next_7" | "next_30" | "none";
  sort?: "deadline" | "discovery" | "title" | "created";
  dir?: "asc" | "desc";
  page?: number;
  pageSize?: number;
  includeArchived?: boolean;
  archivedOnly?: boolean;
  today?: string;
};

export async function getOpportunities(supabase: SupabaseClient<Database>, params: OpportunityListParams) {
  const {
    userId,
    type,
    productId,
    status,
    category,
    q,
    deadline = "all",
    sort = "deadline",
    dir = "asc",
    page = 1,
    pageSize = 20,
    includeArchived = false,
    archivedOnly = false,
    today = new Date().toISOString().slice(0, 10),
  } = params;

  let query = supabase
    .from("opportunities")
    .select("*, products(name)", { count: "exact" })
    .eq("user_id", userId);

  if (archivedOnly) {
    query = query.not("archived_at", "is", null);
  } else if (!includeArchived) {
    query = query.is("archived_at", null);
  }

  if (type) query = query.eq("opportunity_type", type);
  if (productId) query = query.eq("product_id", productId);
  if (status) query = query.eq("status", status);
  if (category) query = query.eq("category", category);

  const orSearch = q ? buildOrSearch(["title", "organisation", "research_notes"], q) : null;
  if (orSearch) query = query.or(orSearch);

  if (deadline === "overdue") query = query.lt("deadline_date", today);
  if (deadline === "next_7") query = query.gte("deadline_date", today).lte("deadline_date", addDays(today, 7));
  if (deadline === "next_30") query = query.gte("deadline_date", today).lte("deadline_date", addDays(today, 30));
  if (deadline === "none") query = query.is("deadline_date", null);

  const sortColumn =
    sort === "deadline"
      ? "deadline_date"
      : sort === "discovery"
        ? "discovery_date"
        : sort === "title"
          ? "title"
          : "created_at";

  query = query.order(sortColumn, { ascending: dir === "asc", nullsFirst: false }).order("created_at", { ascending: false });

  const from = (page - 1) * pageSize;
  query = query.range(from, from + pageSize - 1);

  const { data, error, count } = await query;
  if (error) throw error;
  const items = (data ?? []) as OpportunityWithProduct[];

  if (items.length > 0) {
    const { data: applications, error: applicationsError } = await supabase
      .from("applications")
      .select("id, status, opportunity_id")
      .eq("user_id", userId)
      .in("opportunity_id", items.map((item) => item.id));
    if (applicationsError) throw applicationsError;
    const byOpportunity = new Map((applications ?? []).map((application) => [application.opportunity_id, application]));
    for (const item of items) {
      const application = byOpportunity.get(item.id);
      item.application = application ? { id: application.id, status: application.status } : null;
    }
  }

  return { items, total: count ?? 0 };
}

export async function getOpportunity(supabase: SupabaseClient<Database>, userId: string, id: string) {
  const { data, error } = await supabase
    .from("opportunities")
    .select("*, products(id, name)")
    .eq("user_id", userId)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as (Opportunity & { products?: { id: string; name: string } | null }) | null;
}

export async function createOpportunity(supabase: SupabaseClient<Database>, userId: string, input: OpportunityInsert) {
  const { data, error } = await supabase
    .from("opportunities")
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data as Opportunity;
}

export async function updateOpportunity(
  supabase: SupabaseClient<Database>,
  userId: string,
  id: string,
  updates: Partial<OpportunityInsert>
) {
  const { data, error } = await supabase
    .from("opportunities")
    .update(updates)
    .eq("user_id", userId)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Opportunity;
}

export async function archiveOpportunity(supabase: SupabaseClient<Database>, userId: string, id: string) {
  return updateOpportunity(supabase, userId, id, { archived_at: new Date().toISOString(), status: "dropped" });
}

export async function restoreOpportunity(supabase: SupabaseClient<Database>, userId: string, id: string) {
  return updateOpportunity(supabase, userId, id, { archived_at: null, status: "under_review" });
}

export async function deleteOpportunity(supabase: SupabaseClient<Database>, userId: string, id: string) {
  const { error } = await supabase
    .from("opportunities")
    .delete()
    .eq("user_id", userId)
    .eq("id", id);
  if (error) throw error;
}

export async function getActiveOpportunitiesForCalendar(supabase: SupabaseClient<Database>, userId: string) {
  const { data, error } = await supabase
    .from("opportunities")
    .select("id, title, deadline_date, deadline_time, deadline_timezone, opportunity_type, status")
    .eq("user_id", userId)
    .is("archived_at", null)
    .not("deadline_date", "is", null);
  if (error) throw error;
  return (data ?? []) as Pick<
    Opportunity,
    "id" | "title" | "deadline_date" | "deadline_time" | "deadline_timezone" | "opportunity_type" | "status"
  >[];
}

export async function getDiscoveredOpportunities(supabase: SupabaseClient<Database>, userId: string) {
  const { data, error } = await supabase
    .from("opportunities")
    .select("id, title, organisation, discovery_date, deadline_date")
    .eq("user_id", userId)
    .is("archived_at", null)
    .eq("status", "discovered")
    .order("discovery_date", { ascending: false })
    .limit(10);
  if (error) throw error;
  return (data ?? []) as Opportunity[];
}

export async function getOpportunityOptions(supabase: SupabaseClient<Database>, userId: string) {
  const { data, error } = await supabase
    .from("opportunities")
    .select("id, title, archived_at")
    .eq("user_id", userId)
    .is("archived_at", null)
    .order("title", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Pick<Opportunity, "id" | "title" | "archived_at">[];
}

export async function countActiveOpportunities(supabase: SupabaseClient<Database>, userId: string) {
  const { count, error } = await supabase
    .from("opportunities")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .is("archived_at", null);
  if (error) throw error;
  return count ?? 0;
}
