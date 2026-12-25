import "server-only";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { cache } from "react";

async function fetchUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error) console.error(error);
  if (!data || error) redirect("/sign-in");
  return {
    id: data.claims.sub,
    email: data.claims.email,
  };
}

export const requireUser = cache(fetchUser);
