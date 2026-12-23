import {
  formatSalary,
  formatSource,
  getSalarySourceLabel,
  getStatusLabel,
  getWorkModeLabel,
} from "@/lib/applications/options";
import { getApplication } from "@/lib/data/applications";
import { formatCalendarDate } from "@/lib/dates";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type ApplicationPageProps = PageProps<"/jobs/[id]">;

export default function ApplicationPage({ params }: ApplicationPageProps) {
  return (
    <div>
      <Link href="/jobs">Back to Jobs</Link>
      <Suspense fallback={<p>Loading...</p>}>
        <ApplicationDetails params={params} />
      </Suspense>
    </div>
  );
}

const ApplicationDetails = async ({
  params,
}: {
  params: ApplicationPageProps["params"];
}) => {
  const { id } = await params;
  const application = await getApplication(id);
  if (!application) notFound();

  return (
    <>
      <h1>
        {application.role} at {application.company}
      </h1>
      <ul>
        <li>
          <Link href={`/jobs/${id}/edit`}>Edit</Link>
        </li>
        {application.job_url && (
          <li>
            <a href={application.job_url} target="_blank" rel="noreferrer">
              Open job posting ↗
            </a>
          </li>
        )}
      </ul>
      <dl>
        <div>
          <dt>Status</dt>
          <dd>{getStatusLabel(application.status)}</dd>
        </div>
        <div>
          <dt>Date applied</dt>
          <dd>{formatCalendarDate(application.applied_at)}</dd>
        </div>
        <div>
          <dt>Source</dt>
          <dd>{formatSource(application.source, application.source_detail)}</dd>
        </div>
        <div>
          <dt>Work mode</dt>
          <dd>{getWorkModeLabel(application.work_mode)}</dd>
        </div>
        <div>
          <dt>Location</dt>
          <dd>{application.location ?? "—"}</dd>
        </div>
        <div>
          <dt>Salary</dt>
          <dd>{formatSalary(application)}</dd>
        </div>
        {application.salary_source && (
          <div>
            <dt>Salary source</dt>
            <dd>{getSalarySourceLabel(application.salary_source)}</dd>
          </div>
        )}
      </dl>
    </>
  );
};
