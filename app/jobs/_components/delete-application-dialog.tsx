"use client";

import { removeApplication } from "@/app/jobs/actions";
import { useActionState, useId, useRef } from "react";

type DeleteApplicationDialogProps = {
  id: string;
  role: string;
  company: string;
};

export function DeleteApplicationDialog({
  id,
  role,
  company,
}: DeleteApplicationDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [, formAction, isPending] = useActionState(
    () => removeApplication(id),
    undefined,
  );

  return (
    <>
      <button
        type="button"
        aria-label={`Delete ${role} at ${company}`}
        onClick={() => dialogRef.current?.showModal()}
      >
        Delete
      </button>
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
    </>
  );
}
