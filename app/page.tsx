import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Suspense } from "react";
import { SignOutForm } from "@/app/(auth)/_components/sign-out-form";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <Suspense fallback={<p>Loading...</p>}>
          <CurrentUser />
        </Suspense>
      </main>
    </div>
  );
}

const CurrentUser = async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (!data || error)
    return (
      <div>
        <p>You&apos;re not logged in.</p>
        <p>
          Go to{" "}
          <Link href="/sign-in" className="underline">
            sign in
          </Link>
        </p>
      </div>
    );

  return (
    <div>
      <h1>Logged in as {data.claims.email}</h1>
      <SignOutForm />
    </div>
  );
};
