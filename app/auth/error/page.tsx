import Link from "next/link";

export default function AuthErrorPage() {
  return (
    <div>
      <h1>That link didn&apos;t work</h1>
      <p>The link may be invalid, expired, or already used.</p>
      <p>
        Go back to{" "}
        <Link href="/sign-up" className="underline">
          sign up
        </Link>
      </p>
    </div>
  );
}
