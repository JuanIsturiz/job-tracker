import {
  type Source,
  type Status,
  type WorkMode,
  sources,
  statuses,
  workModes,
} from "@/lib/applications/options";
import { parseSearch } from "@/lib/applications/search";
import type { SearchParamValue } from "@/lib/applications/sort";
import {
  type ApplicationTab,
  getApplicationTabStatuses,
} from "@/lib/applications/tabs";

export type ApplicationFilters = {
  statuses: Status[];
  sources: Source[];
  workModes: WorkMode[];
  search: string;
};

type ApplicationFilterParams = {
  status: SearchParamValue;
  source: SearchParamValue;
  work_mode: SearchParamValue;
  q: SearchParamValue;
};

function toArray(value: SearchParamValue): string[] {
  if (value === undefined) return [];
  return typeof value === "string" ? [value] : value;
}

function parseAllowedValues<T extends string>(
  value: SearchParamValue,
  allowed: readonly T[],
): T[] {
  const values = toArray(value);
  return allowed.filter((option) => values.includes(option));
}

export function getStatusFilterOptions(tab: ApplicationTab) {
  return getApplicationTabStatuses(tab) ?? statuses;
}

export function parseApplicationFilters(
  params: ApplicationFilterParams,
  tab: ApplicationTab,
): ApplicationFilters {
  return {
    statuses: parseAllowedValues(params.status, getStatusFilterOptions(tab)),
    sources: parseAllowedValues(params.source, sources),
    workModes: parseAllowedValues(params.work_mode, workModes),
    search: parseSearch(params.q),
  };
}

export const emptyApplicationFilters: ApplicationFilters = {
  statuses: [],
  sources: [],
  workModes: [],
  search: "",
};

export function hasApplicationFilters(filters: ApplicationFilters) {
  return (
    filters.statuses.length > 0 ||
    filters.sources.length > 0 ||
    filters.workModes.length > 0 ||
    filters.search !== ""
  );
}
