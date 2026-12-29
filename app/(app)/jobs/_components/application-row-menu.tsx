"use client";

import { DeleteApplicationDialog } from "@/app/(app)/jobs/_components/delete-application-dialog";
import Link from "next/link";
import { useId, useRef } from "react";

type ApplicationRowMenuProps = {
  id: string;
  role: string;
  company: string;
  jobUrl: string | null;
};

export function ApplicationRowMenu({
  id,
  role,
  company,
  jobUrl,
}: ApplicationRowMenuProps) {
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const closeMenu = () => menuRef.current?.hidePopover();

  return (
    <>
      <button
        type="button"
        popoverTarget={menuId}
        aria-label={`Actions for ${role} at ${company}`}
      >
        ⋯
      </button>
      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        className="border p-2 [position-area:bottom_span-left] [position-try-fallbacks:flip-block]"
      >
        <ul>
          <li>
            <Link href={`/jobs/${id}/edit`} onClick={closeMenu}>
              Edit
            </Link>
          </li>
          {jobUrl && (
            <li>
              <a
                href={jobUrl}
                target="_blank"
                rel="noreferrer"
                onClick={closeMenu}
              >
                Open job posting ↗
              </a>
            </li>
          )}
          <li>
            <button
              type="button"
              onClick={() => {
                closeMenu();
                dialogRef.current?.showModal();
              }}
            >
              Delete
            </button>
          </li>
        </ul>
      </div>
      <DeleteApplicationDialog
        dialogRef={dialogRef}
        id={id}
        role={role}
        company={company}
      />
    </>
  );
}
