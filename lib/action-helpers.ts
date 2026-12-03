import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";
import { revalidatePath } from "next/cache";

export type TypedSupabaseClient = SupabaseClient<Database>;

export function getFormString(formData: FormData, key: string): string {
  return formData.get(key)?.toString() ?? "";
}

export function getFormNullableString(formData: FormData, key: string): string | null {
  const value = formData.get(key)?.toString();
  return value === undefined || value.trim() === "" ? null : value;
}

export function isUniqueViolation(error: { code?: string } | null | undefined): boolean {
  return error?.code === "23505";
}

export function isForeignKeyViolation(error: { code?: string } | null | undefined): boolean {
  return error?.code === "23503";
}

/**
 * Confirms that the referenced row exists and belongs to the current user.
 * The database enforces this with composite FKs as well; this produces a
 * friendly error instead of a constraint violation.
 */
export async function ownsRow(
  supabase: TypedSupabaseClient,
  table: "products" | "opportunities" | "applications",
  userId: string,
  id: string | null | undefined
): Promise<boolean> {
  if (!id) return false;
  const { data, error } = await supabase
    .from(table)
    .select("id")
    .eq("user_id", userId)
    .eq("id", id)
    .maybeSingle();
  return !error && Boolean(data);
}

export function revalidateWorkspace() {
  for (const path of [
    "/",
    "/usman",
    "/opportunities",
    "/products",
    "/applications",
    "/materials",
    "/calendar",
    "/notifications",
    "/archived",
    "/search",
  ]) {
    revalidatePath(path);
  }
}

export function logServerError(scope: string, error: unknown): void {
  if (error instanceof Error) {
    console.error(`[${scope}]`, error.message);
  } else {
    console.error(`[${scope}]`, error);
  }
}
