"use client";
import { useActionState } from "react";
import { signIn } from "@/app/(auth)/actions";
import Link from "next/link";

export function SignInForm() {
  const [state, formAction, isPending] = useActionState(signIn, null);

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
            autoComplete="current-password"
            required
          />
        </div>
        <button disabled={isPending}>
          {isPending ? "Signing in..." : "Sign in"}
        </button>
        {state && "error" in state && <p>{state.error}</p>}
      </form>
      <div>
        <p>
          Don&apos;t have an account yet? Go to{" "}
          <Link href="/sign-up" className="underline">
            sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
