"use server";

import { createClient } from "@/lib/supabase/server";
export type SignUpState = { error: string } | { success: true } | null;

export async function signUp(
  _prevState: SignUpState,
  formData: FormData,
): Promise<SignUpState> {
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
