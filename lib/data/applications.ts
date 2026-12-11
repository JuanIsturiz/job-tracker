import "server-only";
import { requireUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";
import type { ApplicationFormData } from "@/lib/applications/application-form-schema";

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

export async function createApplication(application: ApplicationFormData) {
  await requireUser();
  const supabase = await createClient();

  const { error } = await supabase.from("applications").insert(application);

  if (error) throw new Error("Failed to create application", { cause: error });
}
