import { TruncatedText } from "@/app/jobs/_components/truncated-text";
import {
  formatSalary,
  formatSource,
  getStatusLabel,
  getWorkModeLabel,
} from "@/lib/applications/options";
import {
  type ApplicationSortColumn,
  getNextApplicationDirection,
  parseApplicationSort,
} from "@/lib/applications/sort";
import { listApplications } from "@/lib/data/applications";
import { formatCalendarDate } from "@/lib/dates";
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
];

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
  const { sort, dir } = await searchParams;
  const sorting = parseApplicationSort(sort, dir);
  const applications = await listApplications({
    sort: sorting,
  });
  return (
    <div>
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
                    <Link href={`/jobs?sort=${c.sortColumn}&dir=${next}`}>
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
                No applications yet.{" "}
                <Link href="/jobs/new">Add your first one.</Link>
              </td>
            </tr>
          ) : (
            applications.map((application) => {
              return (
                <tr key={application.id} className="*:px-3 *:py-1">
                  <td>
                    <TruncatedText
                      className="max-w-36"
                      text={application.company}
                    />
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
                  <td>{getStatusLabel(application.status)}</td>
                  <td>{formatCalendarDate(application.applied_at)}</td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
