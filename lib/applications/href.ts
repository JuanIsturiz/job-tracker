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
};

export function getApplicationsHref({ sort, tab }: ApplicationsHrefOptions) {
  const params = new URLSearchParams();

  if (tab !== defaultApplicationTab) params.set("tab", tab);

  const isDefaultSort =
    sort.column === defaultApplicationSort.column &&
    sort.direction === defaultApplicationSort.direction;
  if (!isDefaultSort) {
    params.set("sort", sort.column);
    params.set("dir", sort.direction);
  }

  const query = params.toString();
  return query ? `/jobs?${query}` : "/jobs";
}
