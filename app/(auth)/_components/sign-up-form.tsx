"use client";
import { useActionState } from "react";
import { signUp } from "@/app/(auth)/actions";

export function SignUpForm() {
  const [state, formAction, isPending] = useActionState(signUp, null);

  return (
    <div>
      <form action={formAction}>
        <input
          type="email"
          name="email"
          placeholder="lookingforajob@employment.com"
          required
        />
        <input type="password" name="password" required />
        <button disabled={isPending}>
          {isPending ? "Signing up..." : "Sign up"}
        </button>
        {state && "error" in state && <p>{state.error}</p>}
        {state && "success" in state && (
          <p>Check your email to confirm your account.</p>
        )}
      </form>
    </div>
  );
}
