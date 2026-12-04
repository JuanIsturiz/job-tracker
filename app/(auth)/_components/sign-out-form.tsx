"use client";

import { useActionState } from "react";
import { signOut } from "@/app/(auth)/actions";

export function SignOutForm() {
  const [, formAction, isPending] = useActionState(signOut, null);
  return (
    <form action={formAction}>
      <button disabled={isPending}>
        {isPending ? "Signing out..." : "Sign out"}
      </button>
    </form>
  );
}
