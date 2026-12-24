"use client";

import { FieldError } from "@/app/jobs/_components/field-error";
import type { EventFormState } from "@/app/jobs/actions";
import type { EventField } from "@/lib/applications/event-form-schema";
import { eventTypeLabels, eventTypes } from "@/lib/applications/options";
import { useActionState } from "react";

type EventFormProps = {
  action: (
    prevState: EventFormState,
    formData: FormData,
  ) => Promise<EventFormState>;
  today: string;
};

export function EventForm({ action, today }: EventFormProps) {
  const [state, formAction, isPending] = useActionState(action, null);
  const values = state?.values ?? { occurred_at: today };

  const errorFor = (field: EventField) => state?.fieldErrors[field]?.[0];
  const errorId = (field: EventField) => `${field}-error`;

  const fieldProps = (field: EventField) => {
    const hasError = Boolean(errorFor(field));
    return {
      id: field,
      name: field,
      "aria-invalid": hasError,
      "aria-describedby": hasError ? errorId(field) : undefined,
    };
  };

  return (
    <form action={formAction} key={JSON.stringify(values)}>
      <div>
        <label htmlFor="type">Event</label>
        <select
          {...fieldProps("type")}
          required
          defaultValue={values.type ?? ""}
        >
          <option value="" disabled>
            Pick an event
          </option>
          {eventTypes.map((key) => (
            <option key={key} value={key}>
              {eventTypeLabels[key]}
            </option>
          ))}
        </select>
        <FieldError id={errorId("type")} message={errorFor("type")} />
      </div>
      <div>
        <label htmlFor="occurred_at">Date occurred</label>
        <input
          {...fieldProps("occurred_at")}
          type="date"
          required
          max={today}
          defaultValue={values.occurred_at ?? ""}
        />
        <FieldError
          id={errorId("occurred_at")}
          message={errorFor("occurred_at")}
        />
      </div>
      <div>
        <label htmlFor="notes">Details</label>
        <textarea
          {...fieldProps("notes")}
          maxLength={2000}
          defaultValue={values.notes ?? ""}
        />
        <FieldError id={errorId("notes")} message={errorFor("notes")} />
      </div>
      <button disabled={isPending}>
        {isPending ? "Saving..." : "Add event"}
      </button>
    </form>
  );
}
