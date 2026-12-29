"use client";

import { removeApplication } from "@/app/(app)/jobs/actions";
import { type RefObject, useActionState, useId } from "react";

type DeleteApplicationDialogProps = {
  id: string;
  role: string;
  company: string;
  dialogRef: RefObject<HTMLDialogElement | null>;
};

export function DeleteApplicationDialog({
  id,
  role,
  company,
  dialogRef,
}: DeleteApplicationDialogProps) {
  const titleId = useId();
  const [, formAction, isPending] = useActionState(
    () => removeApplication(id),
    undefined,
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto p-4 backdrop:bg-black/50"
    >
      <h2 id={titleId}>
        Delete {role} at {company}?
      </h2>
      <p>This can&apos;t be undone.</p>
      <form action={formAction}>
        <button type="button" onClick={() => dialogRef.current?.close()}>
          Cancel
        </button>
        <button disabled={isPending}>
          {isPending ? "Deleting..." : "Delete"}
        </button>
      </form>
    </dialog>
  );
}
