import { Suspense } from "react";
import { requireUser } from "@/lib/auth/require-user";
import Link from "next/link";
import { getTodayInTimeZone } from "@/lib/dates";
import { ApplicationForm } from "@/app/(app)/jobs/_components/application-form";
import { listCompanies } from "@/lib/data/applications";
import { addApplication } from "@/app/(app)/jobs/actions";
import { getProfile } from "@/lib/data/profiles";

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
  const [companies, { timeZone }] = await Promise.all([
    listCompanies(),
    getProfile(),
  ]);
  const today = getTodayInTimeZone(timeZone);

  return (
    <ApplicationForm
      action={addApplication}
      defaultValues={{ applied_at: today }}
      submitLabel="Add application"
      companies={companies}
    />
  );
};
