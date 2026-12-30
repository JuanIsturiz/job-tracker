import { Suspense } from "react";
import Link from "next/link";
import { listApplicationsForStats } from "@/lib/data/applications";
import {
  countApplicationsThisWeek,
  formatResponseRate,
  getResponseRate,
  getSourceCounts,
} from "@/lib/applications/stats";
import { getSourceLabel } from "@/lib/applications/options";
import { getProfile } from "@/lib/data/profiles";
import { getTodayInTimeZone } from "@/lib/dates";

export default function Dashboard() {
  return (
    <div>
      <h1>Home</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <ApplicationStats />
      </Suspense>
    </div>
  );
}

const ApplicationStats = async () => {
  const [applications, { timeZone, weeklyGoal }] = await Promise.all([
    listApplicationsForStats(),
    getProfile(),
  ]);
  if (!applications.length)
    return (
      <p>
        No applications yet. <Link href="/jobs/new">Add your first one.</Link>
      </p>
    );
  const responseRate = formatResponseRate(getResponseRate(applications));
  const sourceCounts = getSourceCounts(applications);
  const today = getTodayInTimeZone(timeZone);
  const thisWeeksApplicationsCount = countApplicationsThisWeek(
    applications,
    today,
  );
  return (
    <div>
      <div>
        <label htmlFor="weekly-goal-progress">Weekly goal</label>
        <progress
          id="weekly-goal-progress"
          value={thisWeeksApplicationsCount}
          max={weeklyGoal}
        />
        <p>
          {thisWeeksApplicationsCount} of {weeklyGoal} this week
        </p>
      </div>
      <dl>
        <div>
          <dt>Total applications</dt>
          <dd>{applications.length}</dd>
        </div>
        <div>
          <dt>Active interviews</dt>
          <dd>
            {applications.filter((a) => a.status === "interviewing").length}
          </dd>
        </div>
        <div>
          <dt>Response rate</dt>
          <dd>{responseRate}</dd>
        </div>
      </dl>
      <div>
        <h2>Applications by source</h2>
        <ul>
          {sourceCounts.map((source) => (
            <li key={source.source}>
              {getSourceLabel(source.source)} · {source.count}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
