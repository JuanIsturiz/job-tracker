import { Suspense } from "react";
import { SignOutForm } from "@/app/(auth)/_components/sign-out-form";
import { requireUser } from "@/lib/auth/require-user";
import Link from "next/link";
import { listApplicationsForStats } from "@/lib/data/applications";
import { formatResponseRate, getResponseRate } from "@/lib/applications/stats";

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
  const responseRate = formatResponseRate(getResponseRate(applications));
  return (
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
  );
};
