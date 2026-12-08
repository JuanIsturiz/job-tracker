import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <div>
          <h1>Home</h1>
          <p>You&apos;re not logged in.</p>
          <p>
            Go to{" "}
            <Link href="/sign-in" className="underline">
              sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
