import { Suspense } from "react";
import { requireUser } from "@/lib/auth/require-user";
import Link from "next/link";
import { DEFAULT_TIME_ZONE } from "@/config/app";
import { getTodayInTimeZone } from "@/lib/dates";
import { ApplicationForm } from "@/app/jobs/_components/application-form";
import { listCompanies } from "@/lib/data/applications";
import { addApplication } from "@/app/jobs/actions";

export default function NewJob() {
  return (
    <div>
      <h1>Add application</h1>
      <p>
        Go back to <Link href="/jobs">Jobs</Link>
      </p>
      <Suspense fallback={<p>Loading...</p>}>
        <NewApplicationForm />
      </Suspense>
    </div>
  );
}

const NewApplicationForm = async () => {
  await requireUser();
  const companies = await listCompanies();
  const today = getTodayInTimeZone(DEFAULT_TIME_ZONE);

  return (
    <ApplicationForm
      action={addApplication}
      defaultValues={{ applied_at: today, status: "applied" }}
      submitLabel="Add application"
      companies={companies}
    />
  );
};
