import "server-only";
import { requireUser } from "@/lib/auth/require-user";
import { createClient } from "@/lib/supabase/server";
import type { ApplicationFormData } from "@/lib/applications/application-form-schema";
import type { ApplicationSort } from "@/lib/applications/sort";
import type { Tables } from "@/lib/supabase/database.types";
import {
  getApplicationTabStatuses,
  type ApplicationTab,
} from "@/lib/applications/tabs";
import type { ApplicationFilters } from "@/lib/applications/filters";
import { getKeywords, removeAccents } from "@/lib/applications/search";
import { getContainsPattern } from "@/lib/supabase/ilike";
import * as z from "zod";
import { getUniqueSorted } from "@/lib/unique-sorted";

type ApplicationSortClause = {
  column: keyof Tables<"applications">;
  ascending: boolean;
};

function getApplicationSortClauses(
  sort: ApplicationSort,
): ApplicationSortClause[] {
  const ascending = sort.direction === "asc";
  switch (sort.column) {
    case "salary":
      return [
        { column: "salary_currency", ascending: true },
        { column: "salary_sort_amount", ascending },
      ];
    default:
      return [{ column: sort.column, ascending }];
  }
}

type ListApplicationsOptions = {
  sort: ApplicationSort;
  tab: ApplicationTab;
  filters: ApplicationFilters;
};

export async function listApplications({
  sort,
  tab,
  filters,
}: ListApplicationsOptions) {
  const user = await requireUser();

  const supabase = await createClient();

  let query = supabase
    .from("applications")
    .select(
      "id, company, role, source, source_detail, work_mode, location, job_url, salary_min, salary_max, salary_currency, status, applied_at, application_events(occurred_at)",
    )
    .eq("user_id", user.id)
    .eq("application_events.type", "follow_up")
    .order("occurred_at", {
      referencedTable: "application_events",
      ascending: false,
    })
    .limit(1, { referencedTable: "application_events" });

  const statuses = getApplicationTabStatuses(tab);
  if (statuses) query = query.in("status", statuses);

  if (filters.statuses.length) {
    query = query.in("status", filters.statuses);
  }

  if (filters.sources.length) {
    query = query.in("source", filters.sources);
  }

  if (filters.workModes.length) {
    query = query.in("work_mode", filters.workModes);
  }

  for (const keyword of getKeywords(filters.search)) {
    const pattern = getContainsPattern(removeAccents(keyword));
    query = query.ilike("search_text", pattern);
  }

  for (const clause of getApplicationSortClauses(sort)) {
    query = query.order(clause.column, {
      ascending: clause.ascending,
      nullsFirst: false,
    });
  }

  query = query
    .order("applied_at", { ascending: false })
    .order("created_at", { ascending: false });

  const { data, error } = await query;
  if (error) throw new Error("Failed to list applications", { cause: error });

  return data.map(({ application_events, ...application }) => ({
    ...application,
    lastFollowUpAt: application_events[0]?.occurred_at ?? null,
  }));
}

export async function getApplication(id: string) {
  const user = await requireUser();

  // Postgres throws 22P02 on a malformed uuid; treat it as "not found"
  if (!z.uuid().safeParse(id).success) return null;

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("applications")
    .select(
      "company, role, source, work_mode, status, applied_at, location, job_url, source_detail, salary_min, salary_max, salary_currency, salary_source",
    )
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw new Error("Failed to get application", { cause: error });
  return data;
}

export async function createApplication(application: ApplicationFormData) {
  await requireUser();
  const supabase = await createClient();

  const { error } = await supabase.from("applications").insert(application);

  if (error) throw new Error("Failed to create application", { cause: error });
}

export async function updateApplication(
  id: string,
  application: ApplicationFormData,
) {
  const user = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("applications")
    .update(application)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) throw new Error("Failed to update application", { cause: error });
  return data !== null;
}

export async function deleteApplication(id: string) {
  const user = await requireUser();
  const supabase = await createClient();

  const { error } = await supabase
    .from("applications")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error("Failed to delete application", { cause: error });
}

export async function listCompanies() {
  const user = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("applications")
    .select("company")
    .eq("user_id", user.id);

  if (error) throw new Error("Failed to list companies", { cause: error });

  return getUniqueSorted(data.map((application) => application.company));
}

export async function listApplicationsForStats() {
  const user = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("applications")
    .select("source, status, applied_at, application_events(type)")
    .eq("user_id", user.id);

  if (error)
    throw new Error("Failed to list applications for stats", { cause: error });

  return data;
}
