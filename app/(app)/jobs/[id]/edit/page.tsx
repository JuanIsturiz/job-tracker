import { ApplicationForm } from "@/app/(app)/jobs/_components/application-form";
import { editApplication } from "@/app/(app)/jobs/actions";
import { getApplicationFormValues } from "@/lib/applications/application-form-schema";
import { getApplication, listCompanies } from "@/lib/data/applications";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type EditApplicationPageProps = PageProps<"/jobs/[id]/edit">;

export default function EditApplication({ params }: EditApplicationPageProps) {
  return (
    <div>
      <h1>Edit application</h1>
      <p>
        Go back to <Link href="/jobs">Jobs</Link>
      </p>
      <Suspense fallback={<p>Loading...</p>}>
        <EditApplicationForm params={params} />
      </Suspense>
    </div>
  );
}

const EditApplicationForm = async ({
  params,
}: {
  params: EditApplicationPageProps["params"];
}) => {
  const { id } = await params;
  const application = await getApplication(id);
  if (!application) notFound();
  const companies = await listCompanies();

  return (
    <ApplicationForm
      action={editApplication.bind(null, id)}
      defaultValues={getApplicationFormValues(application)}
      submitLabel="Save changes"
      companies={companies}
    />
  );
};
