import { ApplicationFiltersForm } from "@/app/(app)/jobs/_components/application-filters-form";
import { ApplicationRowMenu } from "@/app/(app)/jobs/_components/application-row-menu";
import { TruncatedText } from "@/app/(app)/jobs/_components/truncated-text";
import {
  emptyApplicationFilters,
  hasApplicationFilters,
  parseApplicationFilters,
} from "@/lib/applications/filters";
import { getApplicationStatusLabel } from "@/lib/applications/ghosted";
import { getApplicationsHref } from "@/lib/applications/href";
import { formatSource, getWorkModeLabel } from "@/lib/applications/options";
import { formatSalary } from "@/lib/applications/salary";
import {
  type ApplicationSortColumn,
  defaultApplicationSort,
  getNextApplicationDirection,
  isDefaultApplicationSort,
  parseApplicationSort,
} from "@/lib/applications/sort";
import {
  type ApplicationTab,
  applicationTabLabels,
  applicationTabs,
  parseApplicationTab,
} from "@/lib/applications/tabs";
import { listApplications } from "@/lib/data/applications";
import { getProfile } from "@/lib/data/profiles";
import { formatCalendarDate, getTodayInTimeZone } from "@/lib/dates";
import Link from "next/link";
import { Suspense } from "react";

const applicationColumns: {
  label: string;
  sortColumn?: ApplicationSortColumn;
}[] = [
  { label: "Company", sortColumn: "company" },
  { label: "Role", sortColumn: "role" },
  { label: "Source", sortColumn: "source" },
  { label: "Work mode", sortColumn: "work_mode" },
  { label: "Location", sortColumn: "location" },
  { label: "Salary", sortColumn: "salary" },
  { label: "Status", sortColumn: "status" },
  { label: "Applied", sortColumn: "applied_at" },
  { label: "Actions" },
];

const applicationTabEmptyStates = {
  active: {
    message: "No active applications.",
    addLinkText: "Add one.",
  },
  closed: { message: "No closed applications yet.", addLinkText: null },
  all: {
    message: "No applications yet.",
    addLinkText: "Add your first one.",
  },
} as const satisfies Record<
  ApplicationTab,
  { message: string; addLinkText: string | null }
>;

export default function Jobs({ searchParams }: PageProps<"/jobs">) {
  return (
    <div>
      <h1>Jobs</h1>
      <Link href="/jobs/new">Add application</Link>
      <Suspense fallback={<p>Loading...</p>}>
        <ApplicationsTable searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const ApplicationsTable = async ({
  searchParams,
}: {
  searchParams: PageProps<"/jobs">["searchParams"];
}) => {
  const {
    sort: sortParam,
    dir: dirParam,
    tab: tabParam,
    status,
    source,
    work_mode,
    q,
  } = await searchParams;
  const sorting = parseApplicationSort(sortParam, dirParam);
  const currentTab = parseApplicationTab(tabParam);
  const filters = parseApplicationFilters(
    { status, source, work_mode, q },
    currentTab,
  );
  const isDefaultView =
    !hasApplicationFilters(filters) && isDefaultApplicationSort(sorting);
  const [applications, { timeZone }] = await Promise.all([
    listApplications({
      sort: sorting,
      tab: currentTab,
      filters,
    }),
    getProfile(),
  ]);
  const today = getTodayInTimeZone(timeZone);
  const emptyState = applicationTabEmptyStates[currentTab];
  return (
    <div>
      <nav aria-label="Application tabs">
        <ul className="flex gap-3">
          {applicationTabs.map((tab) => {
            const isCurrent = tab === currentTab;
            return (
              <li key={tab}>
                <Link
                  href={getApplicationsHref({
                    sort: sorting,
                    tab,
                    filters: { ...filters, statuses: [] },
                  })}
                  aria-current={isCurrent ? "page" : undefined}
                  className={isCurrent ? "font-bold" : undefined}
                >
                  {applicationTabLabels[tab]}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {!isDefaultView && (
        <Link
          href={getApplicationsHref({
            sort: defaultApplicationSort,
            tab: currentTab,
            filters: emptyApplicationFilters,
          })}
        >
          Reset
        </Link>
      )}
      <ApplicationFiltersForm
        filters={filters}
        sort={sorting}
        tab={currentTab}
      />
      <table>
        <thead>
          <tr>
            {applicationColumns.map((c) => {
              if (c.sortColumn) {
                const isActive = c.sortColumn === sorting.column;
                const next = getNextApplicationDirection(c.sortColumn, sorting);
                return (
                  <th
                    key={c.label}
                    scope="col"
                    className="px-3 py-1 text-left"
                    aria-sort={
                      isActive
                        ? sorting.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                  >
                    <Link
                      href={getApplicationsHref({
                        sort: { column: c.sortColumn, direction: next },
                        tab: currentTab,
                        filters,
                      })}
                    >
                      {c.label}
                    </Link>
                    {isActive && (
                      <span aria-hidden="true">
                        {sorting.direction === "asc" ? "▲" : "▼"}
                      </span>
                    )}
                  </th>
                );
              }

              return (
                <th key={c.label} scope="col" className="px-3 py-1 text-left">
                  {c.label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {!applications.length ? (
            <tr>
              <td colSpan={applicationColumns.length}>
                {hasApplicationFilters(filters) ? (
                  <>
                    No applications match these filters.{" "}
                    <Link
                      href={getApplicationsHref({
                        sort: sorting,
                        tab: currentTab,
                        filters: emptyApplicationFilters,
                      })}
                    >
                      Clear filters
                    </Link>
                  </>
                ) : (
                  <>
                    {emptyState.message}{" "}
                    {emptyState.addLinkText !== null && (
                      <Link href="/jobs/new">{emptyState.addLinkText}</Link>
                    )}
                  </>
                )}
              </td>
            </tr>
          ) : (
            applications.map((application) => {
              return (
                <tr key={application.id} className="*:px-3 *:py-1">
                  <td>
                    <Link
                      href={`/jobs/${application.id}`}
                      aria-label={`${application.role} at ${application.company}`}
                    >
                      <TruncatedText
                        className="max-w-36"
                        text={application.company}
                      />
                    </Link>
                  </td>
                  <td>{application.role}</td>
                  <td>
                    {formatSource(
                      application.source,
                      application.source_detail,
                    )}
                  </td>
                  <td>{getWorkModeLabel(application.work_mode)}</td>
                  <td>
                    <TruncatedText
                      className="max-w-48"
                      text={application.location}
                    />
                  </td>
                  <td className="whitespace-nowrap">
                    {formatSalary(application)}
                  </td>
                  <td>{getApplicationStatusLabel(application, today)}</td>
                  <td>{formatCalendarDate(application.applied_at)}</td>
                  <td>
                    <ApplicationRowMenu
                      id={application.id}
                      role={application.role}
                      company={application.company}
                      jobUrl={application.job_url}
                    />
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
