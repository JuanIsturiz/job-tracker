import type { Tables } from "@/lib/supabase/database.types";

type FormatRequirementScoreParams = Pick<
  Tables<"application_requirements">,
  "match"
>;

export function formatRequirementScore(
  requirements: FormatRequirementScoreParams[],
) {
  const meetCount = requirements.filter(
    (requirement) => requirement.match === "meets",
  ).length;
  const partialCount = requirements.filter(
    (requirement) => requirement.match === "partial",
  ).length;
  const progress = `${meetCount} of ${requirements.length} met`;

  return partialCount > 0 ? `${progress}, ${partialCount} partial` : progress;
}
