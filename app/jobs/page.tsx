import { TruncatedText } from "@/app/jobs/_components/truncated-text";
import {
  formatSalary,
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
  "Salary",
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
