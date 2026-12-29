import { Suspense } from "react";
import { SignOutForm } from "@/app/(auth)/_components/sign-out-form";
import { requireUser } from "@/lib/auth/require-user";
import Link from "next/link";
import { listApplicationsForStats } from "@/lib/data/applications";
import {
  formatResponseRate,
  getResponseRate,
  getSourceCounts,
} from "@/lib/applications/stats";
import { getSourceLabel } from "@/lib/applications/options";

export default function Dashboard() {
  return (
    <div>
      <p>
        Go to <Link href="/jobs">Jobs</Link>
      </p>
      <Suspense fallback={<p>Loading...</p>}>
        <CurrentUser />
      </Suspense>
      <Suspense fallback={<p>Loading...</p>}>
        <ApplicationStats />
      </Suspense>
    </div>
  );
}

const CurrentUser = async () => {
  const user = await requireUser();

  return (
    <div>
      <h1>Logged in as {user.email ?? "Unknown email"}</h1>
      <SignOutForm />
    </div>
  );
};

const ApplicationStats = async () => {
  const applications = await listApplicationsForStats();
  if (!applications.length)
    return (
      <p>
        No applications yet. <Link href="/jobs/new">Add your first one.</Link>
      </p>
    );
  const responseRate = formatResponseRate(getResponseRate(applications));
  const sourceCounts = getSourceCounts(applications);
  return (
    <div>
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
