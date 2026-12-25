import { getStatusLabel } from "@/lib/applications/options";
import { getDaysBetween } from "@/lib/dates";
import type { Tables } from "@/lib/supabase/database.types";

const GHOSTED_AFTER_DAYS = 14;

type IsGhostedParams = Pick<Tables<"applications">, "status" | "applied_at"> & {
  lastFollowUpAt: string | null;
};

function isGhosted(
  { status, applied_at, lastFollowUpAt }: IsGhostedParams,
  today: string,
) {
  if (status !== "applied") return false;
  const staleSince = lastFollowUpAt ?? applied_at;
  return getDaysBetween(staleSince, today) > GHOSTED_AFTER_DAYS;
}

export function getApplicationStatusLabel(
  application: IsGhostedParams,
  today: string,
) {
  const statusLabel = getStatusLabel(application.status);
  return isGhosted(application, today)
    ? `${statusLabel} (Ghosted)`
    : statusLabel;
}
