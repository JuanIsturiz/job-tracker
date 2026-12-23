import * as z from "zod";
import {
  currencies,
  salarySources,
  sources,
  statuses,
  workModes,
} from "@/lib/applications/options";

const MAX_INTEGER = 2_147_483_647; // Postgres integer column limit

// Optional free text: trimmed, empty becomes null (the database allows 1–100 characters or null)
const optionalShortText = z
  .string()
  .trim()
  .max(100, "Use 100 characters or fewer")
  .transform((value) => value || null);

// Not z.coerce.number(): it turns "" into 0 and accepts "1e3" and "0x10"
const optionalSalaryAmount = z
  .string()
  .trim()
  .transform((value) => value || null)
  .pipe(
    z
      .string()
      .regex(/^\d+$/, "Use whole numbers only")
      .transform(Number)
      .pipe(z.number().max(MAX_INTEGER, "Enter a smaller amount"))
      .nullable(),
  );

function optionalEnum<const T extends readonly [string, ...string[]]>(
  values: T,
  message: string,
) {
  return z
    .string(message)
    .transform((value) => value || null)
    .pipe(z.enum(values, message).nullable());
}

export const applicationFormSchema = z
  .object({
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
    salary_min: optionalSalaryAmount,
    salary_max: optionalSalaryAmount,
    salary_currency: optionalEnum(currencies, "Pick a currency"),
    salary_source: optionalEnum(salarySources, "Pick a salary source"),
  })
  .superRefine(
    ({ salary_min, salary_max, salary_currency, salary_source }, ctx) => {
      const hasSalary =
        salary_min !== null ||
        salary_max !== null ||
        salary_currency !== null ||
        salary_source !== null;

      if (hasSalary && salary_min === null && salary_max === null)
        ctx.addIssue({
          code: "custom",
          path: ["salary_min"],
          message: "Enter a minimum or maximum salary",
        });

      if (hasSalary && salary_currency === null)
        ctx.addIssue({
          code: "custom",
          path: ["salary_currency"],
          message: "Pick a currency",
        });

      if (hasSalary && salary_source === null)
        ctx.addIssue({
          code: "custom",
          path: ["salary_source"],
          message: "Pick a salary source",
        });

      if (salary_min !== null && salary_max !== null && salary_min > salary_max)
        ctx.addIssue({
          code: "custom",
          path: ["salary_max"],
          message: "Maximum can't be lower than the minimum",
        });
    },
  );

export type ApplicationFormData = z.infer<typeof applicationFormSchema>;
export type ApplicationField = keyof ApplicationFormData;
export type ApplicationFormValues = Partial<Record<ApplicationField, string>>;

export function getApplicationFormValues(
  application: Record<ApplicationField, string | number | null>,
): ApplicationFormValues {
  const values: ApplicationFormValues = {};
  for (const key of applicationFormSchema.keyof().options) {
    values[key] = String(application[key] ?? "");
  }
  return values;
}

// The detail input stays in the form when another source is picked; the database only allows it for "other"
export function dropUnusedSourceDetail(
  application: ApplicationFormData,
): ApplicationFormData {
  return {
    ...application,
    source_detail:
      application.source === "other" ? application.source_detail : null,
  };
}
