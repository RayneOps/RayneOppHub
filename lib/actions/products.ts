"use server";

import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { productSchema, flattenFieldErrors } from "@/lib/validation";
import { STARTER_PRODUCTS } from "@/lib/constants";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/form-state";
import {
  getFormNullableString,
  getFormString,
  isUniqueViolation,
  revalidateWorkspace,
} from "@/lib/action-helpers";

export async function createProduct(_state: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();

  const parsed = productSchema.safeParse({
    name: getFormString(formData, "name"),
    description: getFormNullableString(formData, "description"),
    website_url: getFormNullableString(formData, "website_url"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields", fieldErrors: flattenFieldErrors(parsed.error) };
  }

  const { data, error } = await supabase
    .from("products")
    .insert({ ...parsed.data, user_id: user.id })
    .select()
    .single();

  if (error) {
    if (isUniqueViolation(error)) {
      return { status: "error", message: "A product with this name already exists" };
    }
    console.error("[createProduct]", error);
    return { status: "error", message: "Failed to create product" };
  }

  await logActivity(supabase, user.id, "product", data.id, "create", `Created product "${data.name}"`);
  revalidateWorkspace();
  redirect(`/products/${data.id}?flash=Product+created`);
}

export async function updateProduct(_state: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const id = getFormString(formData, "id");
  if (!id) return { status: "error", message: "Missing product ID" };

  const parsed = productSchema.safeParse({
    name: getFormString(formData, "name"),
    description: getFormNullableString(formData, "description"),
    website_url: getFormNullableString(formData, "website_url"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields", fieldErrors: flattenFieldErrors(parsed.error) };
  }

  const { data, error } = await supabase
    .from("products")
    .update(parsed.data)
    .eq("user_id", user.id)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    if (isUniqueViolation(error)) {
      return { status: "error", message: "A product with this name already exists" };
    }
    console.error("[updateProduct]", error);
    return { status: "error", message: "Failed to update product" };
  }

  await logActivity(supabase, user.id, "product", data.id, "update", `Updated product "${data.name}"`);
  revalidatePath(`/products/${id}`);
  revalidateWorkspace();
  redirect(`/products/${id}?flash=Product+updated`);
}

export async function archiveProduct(id: string) {
  const { supabase, user } = await requireUser();

  const { data: product } = await supabase
    .from("products")
    .select("name, archived_at")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (!product) redirect(`/products?flash=Product+not+found`);

  const { count } = await supabase
    .from("opportunities")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("product_id", id)
    .is("archived_at", null);

  if (count && count > 0) {
    redirect(`/products/${id}?flash=Cannot+archive%3A+${count}+active+opportunit${count === 1 ? "y" : "ies"}+linked`);
  }

  const { error } = await supabase
    .from("products")
    .update({ archived_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .eq("id", id);

  if (error) {
    console.error("[archiveProduct]", error);
    redirect(`/products/${id}?flash=Failed+to+archive+product`);
  }

  await logActivity(supabase, user.id, "product", id, "archive", `Archived product "${product.name}"`);
  revalidateWorkspace();
  redirect(`/products?flash=Product+archived`);
}

export async function restoreProduct(id: string) {
  const { supabase, user } = await requireUser();

  const { data: product } = await supabase
    .from("products")
    .select("name")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (!product) redirect(`/archived?flash=Product+not+found`);

  const { error } = await supabase
    .from("products")
    .update({ archived_at: null })
    .eq("user_id", user.id)
    .eq("id", id);

  if (error) {
    console.error("[restoreProduct]", error);
    redirect(`/archived?flash=Failed+to+restore+product`);
  }

  await logActivity(supabase, user.id, "product", id, "restore", `Restored product "${product.name}"`);
  revalidateWorkspace();
  redirect(`/products/${id}?flash=Product+restored`);
}

export async function deleteProduct(id: string) {
  const { supabase, user } = await requireUser();

  const { data: product } = await supabase
    .from("products")
    .select("name, archived_at")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (!product) redirect(`/archived?flash=Product+not+found`);
  if (!product.archived_at) redirect(`/archived?flash=Archive+the+product+before+deleting+it`);

  const { count } = await supabase
    .from("opportunities")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("product_id", id);

  if (count && count > 0) {
    redirect(`/archived?flash=Cannot+delete%3A+${count}+opportunit${count === 1 ? "y+is" : "ies+are"}+linked`);
  }

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("user_id", user.id)
    .eq("id", id);

  if (error) {
    console.error("[deleteProduct]", error);
    redirect(`/archived?flash=Failed+to+delete+product`);
  }

  await logActivity(supabase, user.id, "product", null, "delete", `Permanently deleted product "${product.name}"`);
  revalidateWorkspace();
  redirect(`/archived?flash=Product+permanently+deleted`);
}

export async function seedStarterProductsAction() {
  const { supabase, user } = await requireUser();

  let created = 0;
  for (const starter of STARTER_PRODUCTS) {
    const { data: existing } = await supabase
      .from("products")
      .select("id")
      .eq("user_id", user.id)
      .ilike("name", starter.name)
      .maybeSingle();
    if (existing) continue;

    const { data, error } = await supabase
      .from("products")
      .insert({ ...starter, user_id: user.id, is_seeded: true })
      .select()
      .single();

    if (error) {
      console.error("[seedStarterProducts]", error);
      continue;
    }
    created += 1;
    await logActivity(supabase, user.id, "product", data.id, "seed", `Seeded starter product "${data.name}"`);
  }

  revalidateWorkspace();
  const message =
    created === 0
      ? "Starter+products+already+exist"
      : `${created}+starter+product${created === 1 ? "" : "s"}+added`;
  redirect(`/products?flash=${message}`);
}
