"use server";

import { createClient } from "@/lib/supabase/server";
import { signInSchema, flattenFieldErrors } from "@/lib/validation";
import { redirect } from "next/navigation";
import { isEmailAllowed } from "@/lib/env";
import { safeRedirectPath } from "@/lib/redirects";

export type AuthFormState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function signIn(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next")?.toString() ?? "/",
  });

  if (!parsed.success) {
    return { status: "error", message: "Check the form and try again", fieldErrors: flattenFieldErrors(parsed.error) };
  }

  const { email, password, next } = parsed.data;
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { status: "error", message: "Invalid email or password" };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isEmailAllowed(user.email)) {
    await supabase.auth.signOut();
    return { status: "error", message: "This account is not authorised to access this workspace" };
  }

  redirect(safeRedirectPath(next));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
