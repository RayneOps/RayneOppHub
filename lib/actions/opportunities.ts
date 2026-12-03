"use server";

import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import {
  opportunityCreateSchema,
  opportunityUpdateSchema,
  quickOpportunitySchema,
  flattenFieldErrors,
} from "@/lib/validation";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/form-state";
import {
  getFormNullableString,
  getFormString,
  isUniqueViolation,
  ownsRow,
  revalidateWorkspace,
} from "@/lib/action-helpers";

function readOpportunityForm(formData: FormData) {
  return {
    title: getFormString(formData, "title"),
    organisation: getFormNullableString(formData, "organisation"),
    category: getFormString(formData, "category"),
    opportunity_type: getFormString(formData, "opportunity_type") as "personal" | "product",
    product_id: getFormNullableString(formData, "product_id"),
    source_url: getFormNullableString(formData, "source_url"),
    application_url: getFormNullableString(formData, "application_url"),
    deadline_date: getFormNullableString(formData, "deadline_date"),
    deadline_time: getFormNullableString(formData, "deadline_time"),
    deadline_timezone: getFormString(formData, "deadline_timezone") || "UTC",
    discovery_date: getFormNullableString(formData, "discovery_date") ?? new Date().toISOString().slice(0, 10),
    eligibility: getFormNullableString(formData, "eligibility"),
    geographic_restrictions: getFormNullableString(formData, "geographic_restrictions"),
    age_restrictions: getFormNullableString(formData, "age_restrictions"),
    benefits: getFormNullableString(formData, "benefits"),
    cash_value: getFormNullableString(formData, "cash_value"),
    currency: getFormString(formData, "currency") || "USD",
    non_cash_benefits: getFormNullableString(formData, "non_cash_benefits"),
    requirements: getFormNullableString(formData, "requirements"),
    effort_estimate: getFormNullableString(formData, "effort_estimate"),
    expected_decision_date: getFormNullableString(formData, "expected_decision_date"),
    research_notes: getFormNullableString(formData, "research_notes"),
  };
}

export async function createOpportunity(_state: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();

  const parsed = opportunityCreateSchema.safeParse(readOpportunityForm(formData));
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields", fieldErrors: flattenFieldErrors(parsed.error) };
  }

  const input = parsed.data;
  if (input.opportunity_type === "product" && !(await ownsRow(supabase, "products", user.id, input.product_id))) {
    return { status: "error", message: "Select one of your products", fieldErrors: { product_id: ["Unknown product"] } };
  }

  const { data, error } = await supabase
    .from("opportunities")
    .insert({ ...input, user_id: user.id, status: "discovered" })
    .select()
    .single();

  if (error) {
    if (isUniqueViolation(error)) {
      return { status: "error", message: "An active opportunity with this title and organisation already exists" };
    }
    console.error("[createOpportunity]", error);
    return { status: "error", message: "Failed to create opportunity" };
  }

  await logActivity(supabase, user.id, "opportunity", data.id, "create", `Created opportunity "${data.title}"`);
  revalidateWorkspace();
  redirect(`/opportunities/${data.id}?flash=Opportunity+created`);
}

export async function updateOpportunity(_state: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const id = getFormString(formData, "id");
  if (!id) return { status: "error", message: "Missing opportunity ID" };

  const parsed = opportunityUpdateSchema.safeParse(readOpportunityForm(formData));
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields", fieldErrors: flattenFieldErrors(parsed.error) };
  }

  const input = parsed.data;
  if (input.opportunity_type === "product" && !(await ownsRow(supabase, "products", user.id, input.product_id))) {
    return { status: "error", message: "Select one of your products", fieldErrors: { product_id: ["Unknown product"] } };
  }

  const { data, error } = await supabase
    .from("opportunities")
    .update(input)
    .eq("user_id", user.id)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    if (isUniqueViolation(error)) {
      return { status: "error", message: "An active opportunity with this title and organisation already exists" };
    }
    console.error("[updateOpportunity]", error);
    return { status: "error", message: "Failed to update opportunity" };
  }

  await logActivity(supabase, user.id, "opportunity", data.id, "update", `Updated opportunity "${data.title}"`);
  revalidatePath(`/opportunities/${id}`);
  revalidateWorkspace();
  redirect(`/opportunities/${id}?flash=Opportunity+updated`);
}

export async function quickCreateOpportunity(_state: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();

  const parsed = quickOpportunitySchema.safeParse({
    title: getFormString(formData, "title"),
    organisation: getFormNullableString(formData, "organisation"),
    opportunity_type: getFormString(formData, "opportunity_type"),
    category: getFormString(formData, "category"),
    product_id: getFormNullableString(formData, "product_id"),
    deadline_date: getFormNullableString(formData, "deadline_date"),
    source_url: getFormNullableString(formData, "source_url"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields", fieldErrors: flattenFieldErrors(parsed.error) };
  }

  const input = parsed.data;
  if (input.opportunity_type === "product" && !(await ownsRow(supabase, "products", user.id, input.product_id))) {
    return { status: "error", message: "Select one of your products", fieldErrors: { product_id: ["Unknown product"] } };
  }

  const { data, error } = await supabase
    .from("opportunities")
    .insert({
      ...input,
      user_id: user.id,
      status: "discovered",
      discovery_date: new Date().toISOString().slice(0, 10),
    })
    .select()
    .single();

  if (error) {
    if (isUniqueViolation(error)) {
      return { status: "error", message: "An active opportunity with this title and organisation already exists" };
    }
    console.error("[quickCreateOpportunity]", error);
    return { status: "error", message: "Failed to create opportunity" };
  }

  await logActivity(supabase, user.id, "opportunity", data.id, "create", `Quick-created opportunity "${data.title}"`);
  revalidateWorkspace();
  redirect(`/opportunities/${data.id}?flash=Opportunity+created`);
}

export async function approveOpportunity(id: string) {
  const { supabase, user } = await requireUser();

  const { data: opportunity } = await supabase
    .from("opportunities")
    .select("id, title, archived_at")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (!opportunity || opportunity.archived_at) {
    redirect(`/opportunities?flash=Opportunity+not+found`);
  }

  const { data: existing } = await supabase
    .from("applications")
    .select("id")
    .eq("user_id", user.id)
    .eq("opportunity_id", id)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("opportunities")
      .update({ status: "approved_to_pursue" })
      .eq("user_id", user.id)
      .eq("id", id);
    await logActivity(supabase, user.id, "opportunity", id, "approve", "Approved to pursue (application already existed)");
    revalidateWorkspace();
    redirect(`/applications/${existing.id}?flash=Application+already+exists`);
  }

  const { data: application, error } = await supabase
    .from("applications")
    .insert({ user_id: user.id, opportunity_id: id, status: "preparing" })
    .select()
    .single();

  if (error) {
    if (isUniqueViolation(error)) {
      const { data: raced } = await supabase
        .from("applications")
        .select("id")
        .eq("user_id", user.id)
        .eq("opportunity_id", id)
        .maybeSingle();
      if (raced) redirect(`/applications/${raced.id}?flash=Application+already+exists`);
    }
    console.error("[approveOpportunity]", error);
    redirect(`/opportunities/${id}?flash=Failed+to+create+application`);
  }

  await supabase
    .from("opportunities")
    .update({ status: "approved_to_pursue" })
    .eq("user_id", user.id)
    .eq("id", id);

  await logActivity(supabase, user.id, "opportunity", id, "approve", `Approved to pursue "${opportunity.title}"`);
  await logActivity(supabase, user.id, "application", application.id, "create", `Created application for "${opportunity.title}"`);
  revalidateWorkspace();
  redirect(`/applications/${application.id}?flash=Application+created`);
}

export async function setUnderReview(id: string) {
  const { supabase, user } = await requireUser();

  const { data: opportunity } = await supabase
    .from("opportunities")
    .select("id, archived_at")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (!opportunity || opportunity.archived_at) {
    redirect(`/opportunities?flash=Opportunity+not+found`);
  }

  const { data: existing } = await supabase
    .from("applications")
    .select("id")
    .eq("user_id", user.id)
    .eq("opportunity_id", id)
    .maybeSingle();

  if (existing) {
    redirect(`/opportunities/${id}?flash=Cannot+move+to+review+while+an+application+exists`);
  }

  const { error } = await supabase
    .from("opportunities")
    .update({ status: "under_review" })
    .eq("user_id", user.id)
    .eq("id", id);

  if (error) {
    console.error("[setUnderReview]", error);
    redirect(`/opportunities/${id}?flash=Failed+to+update+status`);
  }

  await logActivity(supabase, user.id, "opportunity", id, "under_review", "Moved opportunity under review");
  revalidateWorkspace();
  redirect(`/opportunities/${id}?flash=Moved+under+review`);
}

export async function dropOpportunity(id: string) {
  const { supabase, user } = await requireUser();

  const { data: opportunity } = await supabase
    .from("opportunities")
    .select("title")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (!opportunity) {
    redirect(`/opportunities?flash=Opportunity+not+found`);
  }

  const { error } = await supabase
    .from("opportunities")
    .update({ status: "dropped", archived_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .eq("id", id);

  if (error) {
    console.error("[dropOpportunity]", error);
    redirect(`/opportunities/${id}?flash=Failed+to+archive+opportunity`);
  }

  await logActivity(supabase, user.id, "opportunity", id, "drop", `Dropped opportunity "${opportunity.title}"`);
  revalidateWorkspace();
  redirect(`/usman?flash=Opportunity+archived`);
}

export async function restoreOpportunity(id: string) {
  const { supabase, user } = await requireUser();

  const { data: opportunity } = await supabase
    .from("opportunities")
    .select("title")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (!opportunity) {
    redirect(`/archived?flash=Opportunity+not+found`);
  }

  const { error } = await supabase
    .from("opportunities")
    .update({ status: "under_review", archived_at: null })
    .eq("user_id", user.id)
    .eq("id", id);

  if (error) {
    console.error("[restoreOpportunity]", error);
    redirect(`/archived?flash=Failed+to+restore+opportunity`);
  }

  await logActivity(supabase, user.id, "opportunity", id, "restore", `Restored opportunity "${opportunity.title}"`);
  revalidateWorkspace();
  redirect(`/opportunities/${id}?flash=Opportunity+restored`);
}

export async function permanentlyDeleteOpportunity(id: string) {
  const { supabase, user } = await requireUser();

  const { data: opportunity } = await supabase
    .from("opportunities")
    .select("title, archived_at")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (!opportunity) {
    redirect(`/archived?flash=Opportunity+not+found`);
  }
  if (!opportunity.archived_at) {
    redirect(`/archived?flash=Archive+the+opportunity+before+deleting+it`);
  }

  const { count: linkedApplications } = await supabase
    .from("applications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("opportunity_id", id);

  if (linkedApplications && linkedApplications > 0) {
    redirect(`/archived?flash=Cannot+delete%3A+an+application+is+linked.+Keep+it+archived+to+preserve+history`);
  }

  const { error } = await supabase
    .from("opportunities")
    .delete()
    .eq("user_id", user.id)
    .eq("id", id);

  if (error) {
    console.error("[permanentlyDeleteOpportunity]", error);
    redirect(`/archived?flash=Failed+to+delete+opportunity`);
  }

  await logActivity(supabase, user.id, "opportunity", null, "delete", `Permanently deleted opportunity "${opportunity.title}"`);
  revalidateWorkspace();
  redirect(`/archived?flash=Opportunity+permanently+deleted`);
}
