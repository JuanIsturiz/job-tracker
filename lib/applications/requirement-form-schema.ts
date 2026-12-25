import { requirementMatches } from "@/lib/applications/options";
import * as z from "zod";

export const requirementFormSchema = z.object({
  match: z.enum(requirementMatches, "Pick a match"),
  description: z
    .string("Enter a requirement")
    .trim()
    .min(1, "Enter a requirement")
    .max(200, "Use 200 characters or fewer"),
});

export type RequirementFormData = z.infer<typeof requirementFormSchema>;
export type RequirementField = keyof RequirementFormData;
export type RequirementFormValues = Partial<Record<RequirementField, string>>;
