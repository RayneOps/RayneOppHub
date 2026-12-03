import type { Database } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Application, ApplicationInsert } from "@/lib/supabase/types";

export type ApplicationWithOpportunity = Application & {
  opportunities?: {
    id: string;
    title: string;
    opportunity_type: string;
    status: string;
    organisation: string | null;
    deadline_date: string | null;
  } | null;
};

export async function getApplications(supabase: SupabaseClient<Database>, params: {
  userId: string;
  status?: string;
  opportunityId?: string;
  sort?: "follow_up" | "decision" | "submission" | "created";
  dir?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}) {
  const { userId, status, opportunityId, sort = "follow_up", dir = "asc", page = 1, pageSize = 20 } = params;

  let query = supabase
    .from("applications")
    .select("*, opportunities(id, title, opportunity_type, status, organisation, deadline_date)", { count: "exact" })
    .eq("user_id", userId);

  if (status) query = query.eq("status", status);
  if (opportunityId) query = query.eq("opportunity_id", opportunityId);

  const sortColumn =
    sort === "follow_up"
      ? "follow_up_date"
      : sort === "decision"
        ? "expected_decision_date"
        : sort === "submission"
          ? "submission_date"
          : "created_at";

  query = query.order(sortColumn, { ascending: dir === "asc", nullsFirst: false }).order("created_at", { ascending: false });

  const from = (page - 1) * pageSize;
  query = query.range(from, from + pageSize - 1);

  const { data, error, count } = await query;
  if (error) throw error;
  return { items: (data ?? []) as ApplicationWithOpportunity[], total: count ?? 0 };
}

export async function getApplication(supabase: SupabaseClient<Database>, userId: string, id: string) {
  const { data, error } = await supabase
    .from("applications")
    .select("*, opportunities(id, title, opportunity_type, status, organisation, deadline_date)")
    .eq("user_id", userId)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as ApplicationWithOpportunity | null;
}

export async function createApplication(supabase: SupabaseClient<Database>, userId: string, input: ApplicationInsert) {
  const { data, error } = await supabase
    .from("applications")
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data as Application;
}

export async function updateApplication(
  supabase: SupabaseClient<Database>,
  userId: string,
  id: string,
  updates: Partial<ApplicationInsert>
) {
  const { data, error } = await supabase
    .from("applications")
    .update(updates)
    .eq("user_id", userId)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Application;
}

export async function getApplicationByOpportunity(supabase: SupabaseClient<Database>, userId: string, opportunityId: string) {
  const { data, error } = await supabase
    .from("applications")
    .select("id, status")
    .eq("user_id", userId)
    .eq("opportunity_id", opportunityId)
    .maybeSingle();
  if (error) throw error;
  return data as Pick<Application, "id" | "status"> | null;
}

export async function getApplicationOptions(supabase: SupabaseClient<Database>, userId: string) {
  const { data, error } = await supabase
    .from("applications")
    .select("id, status, opportunity_id, opportunities(title)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as (Pick<Application, "id" | "status" | "opportunity_id"> & {
    opportunities?: { title: string } | null;
  })[];
}

export async function getApplicationsForCalendar(supabase: SupabaseClient<Database>, userId: string) {
  const { data, error } = await supabase
    .from("applications")
    .select("id, follow_up_date, expected_decision_date, interview_date, interview_time, interview_details, opportunity_id, status, opportunities(title)")
    .eq("user_id", userId);
  if (error) throw error;
  return (data ?? []) as (Pick<
    Application,
    | "id"
    | "follow_up_date"
    | "expected_decision_date"
    | "interview_date"
    | "interview_time"
    | "interview_details"
    | "opportunity_id"
    | "status"
  > & { opportunities?: { title: string } | null })[];
}
