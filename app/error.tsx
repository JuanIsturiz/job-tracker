"use client";

import Link from "next/link";
import { useEffect } from "react";

type ErrorBoundaryProps = {
  error: unknown;
  retry: () => void;
};

export default function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col gap-1 items-start">
      <h1>Something went wrong.</h1>
      <p>
        This is usually temporary. Try again, or come back in a few minutes.
      </p>
      <button onClick={() => retry()}>Try again</button>
      <Link href="/dashboard">Back to dashboard</Link>
    </div>
  );
}
