import { EventForm } from "@/app/(app)/jobs/_components/event-form";
import { RequirementForm } from "@/app/(app)/jobs/_components/requirement-form";
import {
  addEvent,
  addRequirement,
  editRequirement,
  removeEvent,
  removeRequirement,
} from "@/app/(app)/jobs/actions";
import { getApplicationStatusLabel } from "@/lib/applications/ghosted";
import {
  formatSource,
  getEventTypeLabel,
  getSalarySourceLabel,
  getWorkModeLabel,
  requirementMatches,
  requirementMatchLabels,
} from "@/lib/applications/options";
import { formatRequirementScore } from "@/lib/applications/requirements";
import { formatSalary } from "@/lib/applications/salary";
import { listApplicationEvents } from "@/lib/data/application-events";
import {
  listApplicationRequirements,
  listRequirementSuggestions,
} from "@/lib/data/application-requirements";
import { getApplication } from "@/lib/data/applications";
import { getProfile } from "@/lib/data/profiles";
import { formatCalendarDate, getTodayInTimeZone } from "@/lib/dates";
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
  const [events, requirements, requirementSuggestions, { timeZone }] =
    await Promise.all([
      listApplicationEvents(id),
      listApplicationRequirements(id),
      listRequirementSuggestions(),
      getProfile(),
    ]);
  const today = getTodayInTimeZone(timeZone);
  const lastFollowUp = events.findLast((event) => event.type === "follow_up");
  const statusLabel = getApplicationStatusLabel(
    { ...application, lastFollowUpAt: lastFollowUp?.occurred_at ?? null },
    today,
  );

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
          <dd>{statusLabel}</dd>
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
      <hr />
      <section>
        <h2>Requirements</h2>
        {!requirements.length ? (
          <p>No requirements yet.</p>
        ) : (
          <>
            <p>{formatRequirementScore(requirements)}</p>
            <ul>
              {requirements.map((requirement) => (
                <li key={requirement.id}>
                  <p>{requirement.description}</p>
                  <form
                    action={editRequirement.bind(null, id, requirement.id)}
                    key={requirement.match}
                  >
                    <select
                      name="match"
                      aria-label={`Match of ${requirement.description}`}
                      defaultValue={requirement.match}
                    >
                      {requirementMatches.map((key) => (
                        <option key={key} value={key}>
                          {requirementMatchLabels[key]}
                        </option>
                      ))}
                    </select>
                    <button aria-label={`Update ${requirement.description}`}>
                      Update
                    </button>
                  </form>
                  <form
                    action={removeRequirement.bind(null, id, requirement.id)}
                  >
                    <button aria-label={`Delete ${requirement.description}`}>
                      Delete
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          </>
        )}
        <RequirementForm
          action={addRequirement.bind(null, id)}
          suggestions={requirementSuggestions}
        />
      </section>

      <hr />
      <section>
        <h2>Timeline</h2>
        <ol>
          <li>
            <p>
              Applied ·{" "}
              <time dateTime={application.applied_at}>
                {formatCalendarDate(application.applied_at)}
              </time>
            </p>
          </li>
          {events.map((event) => (
            <li key={event.id}>
              <p>
                {getEventTypeLabel(event.type)} ·{" "}
                <time dateTime={event.occurred_at}>
                  {formatCalendarDate(event.occurred_at)}
                </time>
              </p>
              {event.notes && (
                <p className="whitespace-pre-line">{event.notes}</p>
              )}
              <form action={removeEvent.bind(null, id, event.id)}>
                <button
                  aria-label={`Delete ${getEventTypeLabel(event.type)}, ${formatCalendarDate(event.occurred_at)}`}
                >
                  Delete
                </button>
              </form>
            </li>
          ))}
        </ol>
        <EventForm action={addEvent.bind(null, id)} today={today} />
      </section>
    </>
  );
};
