"use client";
import { useActionState } from "react";
import { signUp } from "@/app/(auth)/actions";
import Link from "next/link";

export function SignUpForm() {
  const [state, formAction, isPending] = useActionState(signUp, null);

  return (
    <div>
      <form action={formAction}>
        <div>
          <input
            className="border"
            type="email"
            name="email"
            placeholder="lookingforajob@employment.com"
            autoComplete="email"
            required
          />
        </div>
        <div>
          <input
            className="border"
            type="password"
            name="password"
            autoComplete="new-password"
            required
          />
        </div>
        <button disabled={isPending}>
          {isPending ? "Signing up..." : "Sign up"}
        </button>
        {state && "error" in state && <p>{state.error}</p>}
        {state && "success" in state && (
          <p>Check your email to confirm your account.</p>
        )}
      </form>
      <div>
        <p>
          Already have an account? Go to{" "}
          <Link href="/sign-in" className="underline">
            sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
