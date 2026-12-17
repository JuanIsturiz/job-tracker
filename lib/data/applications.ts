import "server-only";
import { requireUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";
import type { ApplicationFormData } from "@/lib/applications/application-form-schema";
import type { ApplicationSort } from "@/lib/applications/sort";

type ListApplicationsOptions = {
  sort: ApplicationSort;
};

export async function listApplications({ sort }: ListApplicationsOptions) {
  const user = await requireUser();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("applications")
    .select(
      "id, company, role, source, source_detail, work_mode, location, salary_min, salary_max, salary_currency, status, applied_at",
    )
    .eq("user_id", user.id)
    .order(sort.column, { ascending: sort.direction === "asc" })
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

const companyCollator = new Intl.Collator("en-US");

export async function listCompanies() {
  const user = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("applications")
    .select("company")
    .eq("user_id", user.id);

  if (error) throw new Error("Failed to list companies", { cause: error });

  const uniqueCompanies = new Set(
    data.map((application) => application.company),
  );
  return Array.from(uniqueCompanies).sort(companyCollator.compare);
}
