import type { ApplicationFilters } from "@/lib/applications/filters";
import {
  defaultApplicationSort,
  type ApplicationSort,
} from "@/lib/applications/sort";
import {
  defaultApplicationTab,
  type ApplicationTab,
} from "@/lib/applications/tabs";

type ApplicationsHrefOptions = {
  sort: ApplicationSort;
  tab: ApplicationTab;
  filters: ApplicationFilters;
};

export function getApplicationsHref(options: ApplicationsHrefOptions) {
  const query = getApplicationsSearchParams(options).toString();
  return query ? `/jobs?${query}` : "/jobs";
}

export function getApplicationsSearchParams({
  sort,
  tab,
  filters,
}: ApplicationsHrefOptions) {
  const params = new URLSearchParams();

  if (tab !== defaultApplicationTab) params.set("tab", tab);

  const isDefaultSort =
    sort.column === defaultApplicationSort.column &&
    sort.direction === defaultApplicationSort.direction;
  if (!isDefaultSort) {
    params.set("sort", sort.column);
    params.set("dir", sort.direction);
  }

  for (const status of filters.statuses) {
    params.append("status", status);
  }
  for (const source of filters.sources) {
    params.append("source", source);
  }
  for (const workMode of filters.workModes) {
    params.append("work_mode", workMode);
  }
  return params;
}
