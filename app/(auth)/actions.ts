"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export type AuthState = { error: string } | { success: true } | null;

function getCredentials(formData: FormData) {
  const email = formData.get("email");
  const password = formData.get("password");
  if (typeof email !== "string" || typeof password !== "string") return null;

  const trimmedEmail = email.trim();
  if (!trimmedEmail || !password) return null;
  return { email: trimmedEmail, password };
}

export async function signUp(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const credentials = getCredentials(formData);
  if (!credentials) return { error: "Invalid email or password" };
  const supabase = await createClient();
  const res = await supabase.auth.signUp({
    email: credentials.email,
    password: credentials.password,
    options: { emailRedirectTo: "http://localhost:3000/auth/confirm" },
  });
  if (res.error) return { error: res.error.message };
  return { success: true };
}

export async function signIn(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const credentials = getCredentials(formData);
  if (!credentials) return { error: "Invalid email or password" };
  const supabase = await createClient();
  const res = await supabase.auth.signInWithPassword({
    email: credentials.email,
    password: credentials.password,
  });

  if (res.error) {
    switch (res.error.code) {
      case "email_not_confirmed":
        return {
          error:
            "Please confirm your email first. Check your inbox for the link.",
        };
      case "invalid_credentials":
        return { error: "Invalid email or password" };
      default:
        console.error(res.error);
        return { error: "Something went wrong, please try again." };
    }
  }
  redirect("/dashboard");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  const res = await supabase.auth.signOut({ scope: "local" });

  if (res.error) console.error(res.error);
  redirect("/");
}
