export type SortDirection = "asc" | "desc";

const applicationSortColumns = [
  "company",
  "role",
  "source",
  "work_mode",
  "location",
  "salary",
  "status",
  "applied_at",
] as const;

export type ApplicationSortColumn = (typeof applicationSortColumns)[number];

const defaultApplicationDirections = {
  company: "asc",
  role: "asc",
  source: "asc",
  work_mode: "asc",
  location: "asc",
  salary: "desc",
  status: "asc",
  applied_at: "desc",
} as const satisfies Record<ApplicationSortColumn, SortDirection>;

function isApplicationSortColumn(
  value: string,
): value is ApplicationSortColumn {
  return (applicationSortColumns as readonly string[]).includes(value);
}

export type SearchParamValue = string | string[] | undefined;

export type ApplicationSort = {
  column: ApplicationSortColumn;
  direction: SortDirection;
};

export const defaultApplicationSort: ApplicationSort = {
  column: "applied_at",
  direction: defaultApplicationDirections.applied_at,
};

export function parseApplicationSort(
  sort: SearchParamValue,
  dir: SearchParamValue,
): ApplicationSort {
  const column =
    typeof sort === "string" && isApplicationSortColumn(sort)
      ? sort
      : defaultApplicationSort.column;

  const direction =
    dir === "asc" || dir === "desc"
      ? dir
      : defaultApplicationDirections[column];
  return { column, direction };
}

export function getNextApplicationDirection(
  column: ApplicationSortColumn,
  current: ApplicationSort,
): SortDirection {
  if (column !== current.column) return defaultApplicationDirections[column];
  return current.direction === "asc" ? "desc" : "asc";
}

export function isDefaultApplicationSort(sort: ApplicationSort) {
  return (
    sort.column === defaultApplicationSort.column &&
    sort.direction === defaultApplicationSort.direction
  );
}
