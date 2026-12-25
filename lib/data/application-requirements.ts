import "server-only";
import { requireUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";

export async function listApplicationRequirements(applicationId: string) {
  await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("application_requirements")
    .select("id, match, requirement")
    .eq("application_id", applicationId)
    .order("created_at", { ascending: true });

  if (error)
    throw new Error("Failed to list application requirements", {
      cause: error,
    });
  return data;
}
