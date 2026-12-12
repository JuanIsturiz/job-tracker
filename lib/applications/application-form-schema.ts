import * as z from "zod";
import { sources, statuses, workModes } from "@/lib/applications/options";

// Optional free text: trimmed, empty becomes null (the database allows 1–100 characters or null)
const optionalShortText = z
  .string()
  .trim()
  .max(100, "Use 100 characters or fewer")
  .transform((value) => value || null);

export const applicationFormSchema = z.object({
  company: z
    .string("Enter a company")
    .trim()
    .min(1, "Enter a company")
    .max(100, "Use 100 characters or fewer"),
  role: z
    .string("Enter a role")
    .trim()
    .min(1, "Enter a role")
    .max(100, "Use 100 characters or fewer"),
  source: z.enum(sources, "Pick a source"),
  work_mode: z.enum(workModes, "Pick a work mode"),
  status: z.enum(statuses, "Pick a status"),
  applied_at: z.iso.date("Enter a valid date"),
  location: optionalShortText,
  job_url: z
    .string()
    .trim()
    .max(2048, "Use 2048 characters or fewer")
    .transform((value) => value || null)
    .pipe(
      z
        .url({
          protocol: /^https?$/,
          normalize: true,
          error: "Enter a link starting with http:// or https://",
        })
        .nullable(),
    ),
  source_detail: optionalShortText,
});

export type ApplicationFormData = z.infer<typeof applicationFormSchema>;
export type ApplicationField = keyof ApplicationFormData;
