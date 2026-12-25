import type { Tables } from "@/lib/supabase/database.types";

type FormatSalaryParams = Pick<
  Tables<"applications">,
  "salary_min" | "salary_max" | "salary_currency"
>;

export function formatSalary({
  salary_currency,
  salary_min,
  salary_max,
}: FormatSalaryParams): string {
  if (salary_min === null && salary_max === null) return "—";
  if (!salary_currency) throw new Error("Salary amount without currency");
  const fmt = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: salary_currency,
    currencyDisplay: "code",
    maximumFractionDigits: 0,
  });
  // The case where both are null already returned above, so max is set here
  if (salary_min === null) return `Up\u00a0to\u00a0${fmt.format(salary_max!)}`;
  if (salary_max === null) return `From\u00a0${fmt.format(salary_min)}`;
  if (salary_min === salary_max) return fmt.format(salary_min);
  return fmt.formatRange(salary_min, salary_max);
}
