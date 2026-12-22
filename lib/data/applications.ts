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
import { getKeywords } from "@/lib/applications/search";
import { getContainsPattern } from "@/lib/supabase/ilike";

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
      "id, company, role, source, source_detail, work_mode, location, salary_min, salary_max, salary_currency, status, applied_at",
    )
    .eq("user_id", user.id);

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
    const pattern = getContainsPattern(keyword);
    query = query.or(
      `company.ilike.${pattern},role.ilike.${pattern},location.ilike.${pattern}`,
    );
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
  return data;
}

export async function createApplication(application: ApplicationFormData) {
  await requireUser();
  const supabase = await createClient();

  const { error } = await supabase.from("applications").insert(application);

  if (error) throw new Error("Failed to create application", { cause: error });
}

const companyCollator = new Intl.Collator("en-US");

export async function listCompanies() {
  const user = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("applications")
    .select("company")
    .eq("user_id", user.id);

  if (error) throw new Error("Failed to list companies", { cause: error });

  const uniqueCompanies = new Set(
    data.map((application) => application.company),
  );
  return Array.from(uniqueCompanies).sort(companyCollator.compare);
}
