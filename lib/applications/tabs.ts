import type { Status } from "@/lib/applications/options";
import type { SearchParamValue } from "@/lib/applications/sort";

export const applicationTabs = ["active", "closed", "all"] as const;
export type ApplicationTab = (typeof applicationTabs)[number];

export const defaultApplicationTab: ApplicationTab = "active";

export const applicationTabLabels = {
  active: "Active",
  closed: "Closed",
  all: "All",
} as const satisfies Record<ApplicationTab, string>;

function isApplicationTab(value: string): value is ApplicationTab {
  return (applicationTabs as readonly string[]).includes(value);
}

export function parseApplicationTab(tab: SearchParamValue): ApplicationTab {
  return typeof tab === "string" && isApplicationTab(tab)
    ? tab
    : defaultApplicationTab;
}

const applicationTabStatuses = {
  active: ["applied", "replied", "interviewing", "offer"],
  closed: ["rejected", "withdrawn"],
  all: null,
} as const satisfies Record<ApplicationTab, readonly Status[] | null>;

export function getApplicationTabStatuses(
  tab: ApplicationTab,
): readonly Status[] | null {
  return applicationTabStatuses[tab];
}
