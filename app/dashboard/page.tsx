import { Suspense } from "react";
import { SignOutForm } from "@/app/(auth)/_components/sign-out-form";
import { requireUser } from "@/lib/auth/require-user";
import Link from "next/link";

export default function Dashboard() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <p>
          Go to <Link href="/jobs">Jobs</Link>
        </p>
        <Suspense fallback={<p>Loading...</p>}>
          <CurrentUser />
        </Suspense>
      </main>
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
