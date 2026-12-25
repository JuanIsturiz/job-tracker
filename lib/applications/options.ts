import type { Tables } from "@/lib/supabase/database.types";

export function isKeyOf<T extends object>(
  obj: T,
  key: string,
): key is Extract<keyof T, string> {
  return Object.hasOwn(obj, key);
}

export const sources = [
  "linkedin",
  "indeed",
  "computrabajo",
  "glassdoor",
  "getonbrd",
  "wellfound",
  "google_jobs",
  "company_site",
  "referral",
  "recruiter_outreach",
  "other",
] as const;

export type Source = (typeof sources)[number];

export const sourceLabels = {
  linkedin: "LinkedIn",
  indeed: "Indeed",
  computrabajo: "Computrabajo",
  glassdoor: "Glassdoor",
  getonbrd: "Get on Board",
  wellfound: "Wellfound",
  google_jobs: "Google Jobs",
  company_site: "Company site",
  referral: "Referral",
  recruiter_outreach: "Recruiter outreach",
  other: "Other",
} as const satisfies Record<Source, string>;

export function getSourceLabel(source: string) {
  if (!isKeyOf(sourceLabels, source)) return source;
  return sourceLabels[source];
}

export function formatSource(source: string, sourceDetail: string | null) {
  const label = getSourceLabel(source);
  return sourceDetail ? `${label} (${sourceDetail})` : label;
}

export const workModes = ["remote", "hybrid", "on_site"] as const;

export type WorkMode = (typeof workModes)[number];

export const workModeLabels = {
  remote: "Remote",
  hybrid: "Hybrid",
  on_site: "On-site",
} as const satisfies Record<WorkMode, string>;

export function getWorkModeLabel(workMode: string) {
  if (!isKeyOf(workModeLabels, workMode)) return workMode;
  return workModeLabels[workMode];
}

export const statuses = [
  "applied",
  "replied",
  "interviewing",
  "offer",
  "rejected",
  "withdrawn",
] as const;

export type Status = (typeof statuses)[number];

export const statusLabels = {
  applied: "Applied",
  replied: "Replied",
  interviewing: "Interviewing",
  offer: "Offer",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
} as const satisfies Record<Status, string>;

export function getStatusLabel(status: string) {
  if (!isKeyOf(statusLabels, status)) return status;
  return statusLabels[status];
}

export const currencies = [
  "USD",
  "EUR",
  "GBP",
  "ARS",
  "BRL",
  "CAD",
  "CLP",
  "COP",
  "MXN",
  "PEN",
  "UYU",
  "VES",
  "AUD",
  "CNY",
  "INR",
  "JPY",
  "SGD",
  "AED",
  "CHF",
  "PLN",
  "ZAR",
] as const;

export type Currency = (typeof currencies)[number];

export const salarySources = ["posting", "interview"] as const;

export type SalarySource = (typeof salarySources)[number];

export const salarySourceLabels = {
  posting: "Job posting",
  interview: "Interview",
} as const satisfies Record<SalarySource, string>;

export function getSalarySourceLabel(salarySource: string) {
  if (!isKeyOf(salarySourceLabels, salarySource)) return salarySource;
  return salarySourceLabels[salarySource];
}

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
  // line 6 returns when both are null, so max is set here
  if (salary_min === null) return `Up\u00a0to\u00a0${fmt.format(salary_max!)}`;
  if (salary_max === null) return `From\u00a0${fmt.format(salary_min)}`;
  if (salary_min === salary_max) return fmt.format(salary_min);
  return fmt.formatRange(salary_min, salary_max);
}

export const eventTypes = [
  "replied",
  "interview",
  "offer",
  "rejected",
  "withdrawn",
  "follow_up",
  "note",
] as const;

export type EventType = (typeof eventTypes)[number];

export const eventTypeLabels = {
  replied: "Recruiter replied",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
  withdrawn: "Withdrew",
  follow_up: "Follow-up",
  note: "Note",
} as const satisfies Record<EventType, string>;

export function getEventTypeLabel(eventType: string) {
  if (!isKeyOf(eventTypeLabels, eventType)) return eventType;
  return eventTypeLabels[eventType];
}

export const requirementMatches = ["meets", "partial", "no"] as const;

export type RequirementMatch = (typeof requirementMatches)[number];

export const requirementMatchLabels = {
  meets: "Meets",
  partial: "Partial",
  no: "Doesn't meet",
} as const satisfies Record<RequirementMatch, string>;

export function getRequirementMatchLabel(requirementMatch: string) {
  if (!isKeyOf(requirementMatchLabels, requirementMatch))
    return requirementMatch;
  return requirementMatchLabels[requirementMatch];
}
