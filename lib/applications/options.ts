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
} as const;

export const workModeLabels = {
  remote: "Remote",
  hybrid: "Hybrid",
  on_site: "On-site",
} as const;

export const statusLabels = {
  applied: "Applied",
  replied: "Replied",
  interviewing: "Interviewing",
  offer: "Offer",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
} as const;

export type Source = keyof typeof sourceLabels;

export type WorkMode = keyof typeof workModeLabels;

export type Status = keyof typeof statusLabels;

export function isKeyOf<T extends object>(
  obj: T,
  key: string,
): key is Extract<keyof T, string> {
  return Object.hasOwn(obj, key);
}

export function getSourceLabel(source: string) {
  if (!isKeyOf(sourceLabels, source)) return source;
  return sourceLabels[source];
}

export function getWorkModeLabel(workMode: string) {
  if (!isKeyOf(workModeLabels, workMode)) return workMode;
  return workModeLabels[workMode];
}

export function getStatusLabel(status: string) {
  if (!isKeyOf(statusLabels, status)) return status;
  return statusLabels[status];
}
