import "server-only";
import { requireUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";
import type { RequirementFormData } from "@/lib/applications/requirement-form-schema";
import type { RequirementMatch } from "@/lib/applications/options";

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

export async function createApplicationRequirement(
  applicationId: string,
  requirement: RequirementFormData,
) {
  await requireUser();
  const supabase = await createClient();

  const { error } = await supabase
    .from("application_requirements")
    .insert({ ...requirement, application_id: applicationId });

  if (error) throw new Error("Failed to create requirement", { cause: error });
}

export async function updateApplicationRequirement(
  applicationId: string,
  requirementId: string,
  match: RequirementMatch,
) {
  await requireUser();
  const supabase = await createClient();

  const { error } = await supabase
    .from("application_requirements")
    .update({ match })
    .eq("id", requirementId)
    .eq("application_id", applicationId);

  if (error) throw new Error("Failed to update requirement", { cause: error });
}

export async function deleteApplicationRequirement(
  applicationId: string,
  requirementId: string,
) {
  await requireUser();
  const supabase = await createClient();

  const { error } = await supabase
    .from("application_requirements")
    .delete()
    .eq("id", requirementId)
    .eq("application_id", applicationId);

  if (error) throw new Error("Failed to delete requirement", { cause: error });
}

const requirementCollator = new Intl.Collator("en-US");

export async function listRequirementSuggestions() {
  await requireUser();
  const supabase = await createClient();

  // No user filter: the table has no user_id, so RLS alone limits this to the user's own rows
  const { data, error } = await supabase
    .from("application_requirements")
    .select("requirement");

  if (error) throw new Error("Failed to list requirements", { cause: error });

  const uniqueRequirements = new Set(
    data.map((requirement) => requirement.requirement),
  );
  return Array.from(uniqueRequirements).sort(requirementCollator.compare);
}
