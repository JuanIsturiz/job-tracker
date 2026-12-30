import { sources, type EventType } from "@/lib/applications/options";
import { getWeekStart } from "@/lib/dates";
import type { Tables } from "@/lib/supabase/database.types";

const responseEventTypes: readonly string[] = [
  "replied",
  "interview",
  "offer",
  "rejected",
] satisfies EventType[];

type ApplicationWithEvents = {
  application_events: Pick<Tables<"application_events">, "type">[];
};

export function getResponseRate(
  applications: ApplicationWithEvents[],
): number | null {
  if (!applications.length) return null;
  const responses = applications.filter((application) =>
    application.application_events.some((event) =>
      responseEventTypes.includes(event.type),
    ),
  );

  return responses.length / applications.length;
}

const formatter = Intl.NumberFormat("en-US", { style: "percent" });

export function formatResponseRate(rate: number | null) {
  if (rate === null) return "—";
  return formatter.format(rate);
}

type ApplicationWithSource = Pick<Tables<"applications">, "source">;

export function getSourceCounts(applications: ApplicationWithSource[]) {
  const counts = sources
    .map((source) => ({
      source,
      count: applications.filter((application) => application.source === source)
        .length,
    }))
    .filter((source) => source.count !== 0)
    .sort((a, b) => b.count - a.count);
  return counts;
}

type ApplicationWithAppliedAt = Pick<Tables<"applications">, "applied_at">;

export function countApplicationsThisWeek(
  applications: ApplicationWithAppliedAt[],
  today: string,
) {
  const monday = getWeekStart(today);
  const applicationsWithinRange = applications.filter(
    (application) =>
      application.applied_at >= monday && application.applied_at <= today,
  );

  return applicationsWithinRange.length;
}
