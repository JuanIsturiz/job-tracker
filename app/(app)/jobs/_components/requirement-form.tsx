"use client";

import { FieldError } from "@/app/(app)/jobs/_components/field-error";
import type { RequirementFormState } from "@/app/(app)/jobs/actions";
import {
  requirementMatches,
  requirementMatchLabels,
} from "@/lib/applications/options";
import { getFieldHelpers } from "@/lib/field-helpers";
import { useActionState } from "react";

type RequirementFormProps = {
  action: (
    prevState: RequirementFormState,
    formData: FormData,
  ) => Promise<RequirementFormState>;
  suggestions: string[];
};

export function RequirementForm({ action, suggestions }: RequirementFormProps) {
  const [state, formAction, isPending] = useActionState(action, null);
  const values = state?.values ?? {};

  const { errorFor, errorId, fieldProps } = getFieldHelpers(state?.fieldErrors);

  return (
    <form action={formAction} key={JSON.stringify(values)}>
      <div>
        <label htmlFor="description">Requirement</label>
        <input
          {...fieldProps("description")}
          type="text"
          maxLength={200}
          autoComplete="off"
          required
          list="requirement-suggestions"
          defaultValue={values.description ?? ""}
        />
        <datalist id="requirement-suggestions">
          {suggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
        <FieldError
          id={errorId("description")}
          message={errorFor("description")}
        />
      </div>
      <div>
        <label htmlFor="match">Match</label>
        <select
          {...fieldProps("match")}
          required
          defaultValue={values.match ?? ""}
        >
          <option value="" disabled>
            Pick a match
          </option>
          {requirementMatches.map((key) => (
            <option key={key} value={key}>
              {requirementMatchLabels[key]}
            </option>
          ))}
        </select>
        <FieldError id={errorId("match")} message={errorFor("match")} />
      </div>
      <button disabled={isPending}>
        {isPending ? "Saving..." : "Add requirement"}
      </button>
    </form>
  );
}
