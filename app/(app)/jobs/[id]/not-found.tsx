import Link from "next/link";

export default function ApplicationNotFound() {
  return (
    <div>
      <h1>Application not found</h1>
      <p>It may have been deleted, or the link is wrong.</p>
      <Link href="/jobs">Back to Jobs</Link>
    </div>
  );
}
