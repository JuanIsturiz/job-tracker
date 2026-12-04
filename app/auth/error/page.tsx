import Link from "next/link";

export default function AuthErrorPage() {
  return (
    <div>
      <h1>That link didn&apos;t work</h1>
      <p>The link may be invalid, expired, or already used.</p>
      <Link href="/sign-up">Go back to sign up</Link>
    </div>
  );
}
