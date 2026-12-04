"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export type AuthState = { error: string } | { success: true } | null;

export async function signUp(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = formData.get("email");
  const password = formData.get("password");
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email ||
    !password
  )
    return { error: "Invalid email or password" };
  const supabase = await createClient();
  const res = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: "http://localhost:3000/auth/confirm" },
  });
  if (res.error) return { error: res.error.message };
  return { success: true };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  const res = await supabase.auth.signOut({ scope: "local" });

  if (res.error) console.error(res.error);
  redirect("/");
}
