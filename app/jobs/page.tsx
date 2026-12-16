import {
  formatSource,
  getStatusLabel,
  getWorkModeLabel,
} from "@/lib/applications/options";
import { listApplications } from "@/lib/data/applications";
import { formatCalendarDate } from "@/lib/dates";
import Link from "next/link";
import { Suspense } from "react";

const applicationColumns = [
  "Company",
  "Role",
  "Source",
  "Work mode",
  "Location",
  "Status",
  "Applied",
];

export default function Jobs() {
  return (
    <div>
      <h1>Jobs</h1>
      <Link href="/jobs/new">Add application</Link>
      <Suspense fallback={<p>Loading...</p>}>
        <ApplicationsTable />
      </Suspense>
    </div>
  );
}

const ApplicationsTable = async () => {
  const applications = await listApplications();
  return (
    <div>
      <table>
        <thead>
          <tr>
            {applicationColumns.map((c) => (
              <th key={c} scope="col" className="px-3 py-1 text-left">
                {c}
              </th>
            ))}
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
            applications.map((a) => (
              <tr key={a.id} className="*:px-3 *:py-1">
                <td>{a.company}</td>
                <td>{a.role}</td>
                <td>{formatSource(a.source, a.source_detail)}</td>
                <td>{getWorkModeLabel(a.work_mode)}</td>
                <td>
                  {a.location ? (
                    <div className="max-w-48 truncate" title={a.location}>
                      {a.location}
                    </div>
                  ) : (
                    "—"
                  )}
                </td>
                <td>{getStatusLabel(a.status)}</td>
                <td>{formatCalendarDate(a.applied_at)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
