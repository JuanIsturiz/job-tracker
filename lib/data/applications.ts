import "server-only";
import { requireUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";

export async function listApplications() {
  const user = await requireUser();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("applications")
    .select("id, company, role, source, work_mode, status, applied_at")
    .eq("user_id", user.id)
    .order("applied_at", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw new Error("Failed to list applications", { cause: error });
  return data;
}
