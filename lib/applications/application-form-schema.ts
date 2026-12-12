import * as z from "zod";
import { sources, statuses, workModes } from "@/lib/applications/options";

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
  location: z
    .string()
    .trim()
    .max(100, "Use 100 characters or fewer")
    .transform((value) => value || null),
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
});

export type ApplicationFormData = z.infer<typeof applicationFormSchema>;
export type ApplicationField = keyof ApplicationFormData;
