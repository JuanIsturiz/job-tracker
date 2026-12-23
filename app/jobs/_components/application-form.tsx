"use client";
import type { ApplicationFormState } from "@/app/jobs/actions";
import type {
  ApplicationField,
  ApplicationFormValues,
} from "@/lib/applications/application-form-schema";
import {
  currencies,
  salarySourceLabels,
  salarySources,
  sourceLabels,
  sources,
  statuses,
  statusLabels,
  workModeLabels,
  workModes,
} from "@/lib/applications/options";
import { useActionState } from "react";

type ApplicationFormProps = {
  action: (
    prevState: ApplicationFormState,
    formData: FormData,
  ) => Promise<ApplicationFormState>;
  defaultValues: ApplicationFormValues;
  submitLabel: string;
  companies: string[];
};

export function ApplicationForm({
  action,
  defaultValues,
  submitLabel,
  companies,
}: ApplicationFormProps) {
  const [state, formAction, isPending] = useActionState(action, null);
  const values = state?.values ?? defaultValues;

  const errorFor = (field: ApplicationField) => state?.fieldErrors[field]?.[0];
  const errorId = (field: ApplicationField) => `${field}-error`;

  const fieldProps = (field: ApplicationField) => {
    const hasError = Boolean(errorFor(field));
    return {
      id: field,
      name: field,
      "aria-invalid": hasError,
      "aria-describedby": hasError ? errorId(field) : undefined,
    };
  };

  return (
    // React 19 resets selects to their first-render value after an action; remounting applies the submitted values
    <form action={formAction} key={JSON.stringify(values)}>
      <div>
        <label htmlFor="company">Company</label>
        <input
          {...fieldProps("company")}
          type="text"
          maxLength={100}
          autoComplete="off"
          required
          list="company-suggestions"
          defaultValue={values.company ?? ""}
        />
        <datalist id="company-suggestions">
          {companies.map((company) => (
            <option key={company} value={company} />
          ))}
        </datalist>
        <FieldError id={errorId("company")} message={errorFor("company")} />
      </div>
      <div>
        <label htmlFor="role">Role</label>
        <input
          {...fieldProps("role")}
          type="text"
          maxLength={100}
          required
          autoComplete="off"
          defaultValue={values.role ?? ""}
        />
        <FieldError id={errorId("role")} message={errorFor("role")} />
      </div>
      <div>
        <label htmlFor="location">Location</label>
        <input
          {...fieldProps("location")}
          type="text"
          placeholder="Bogotá, or Remote (LATAM only)"
          maxLength={100}
          autoComplete="off"
          defaultValue={values.location ?? ""}
        />
        <FieldError id={errorId("location")} message={errorFor("location")} />
      </div>
      <div>
        <label htmlFor="job_url">Job link</label>
        <input
          {...fieldProps("job_url")}
          type="url"
          placeholder="https://…"
          maxLength={2048}
          autoComplete="off"
          defaultValue={values.job_url ?? ""}
        />
        <FieldError id={errorId("job_url")} message={errorFor("job_url")} />
      </div>
      <div className="group">
        <label htmlFor="source">Source</label>
        <select
          {...fieldProps("source")}
          required
          defaultValue={values.source ?? ""}
        >
          <option value="" disabled>
            Pick a source
          </option>
          {sources.map((key) => (
            <option key={key} value={key}>
              {sourceLabels[key]}
            </option>
          ))}
        </select>
        <FieldError id={errorId("source")} message={errorFor("source")} />
        <div className="hidden group-has-[option[value=other]:checked]:block">
          <label htmlFor="source_detail">Which site?</label>
          <input
            {...fieldProps("source_detail")}
            type="text"
            placeholder="InfoJobs"
            maxLength={100}
            autoComplete="off"
            defaultValue={values.source_detail ?? ""}
          />
          <FieldError
            id={errorId("source_detail")}
            message={errorFor("source_detail")}
          />
        </div>
        {defaultValues.source_detail && (
          <p className="group-has-[option[value=other]:checked]:hidden">
            “{defaultValues.source_detail}” will be removed when you save.
          </p>
        )}
      </div>
      <div>
        <label htmlFor="work_mode">Work mode</label>
        <select
          {...fieldProps("work_mode")}
          required
          defaultValue={values.work_mode ?? ""}
        >
          <option value="" disabled>
            Pick a work mode
          </option>
          {workModes.map((key) => (
            <option key={key} value={key}>
              {workModeLabels[key]}
            </option>
          ))}
        </select>
        <FieldError id={errorId("work_mode")} message={errorFor("work_mode")} />
      </div>
      <div>
        <label htmlFor="status">Status</label>
        <select
          {...fieldProps("status")}
          required
          defaultValue={values.status ?? ""}
        >
          {statuses.map((key) => (
            <option key={key} value={key}>
              {statusLabels[key]}
            </option>
          ))}
        </select>
        <FieldError id={errorId("status")} message={errorFor("status")} />
      </div>
      <div>
        <label htmlFor="applied_at">Date applied</label>
        <input
          {...fieldProps("applied_at")}
          type="date"
          required
          defaultValue={values.applied_at ?? ""}
        />
        <FieldError
          id={errorId("applied_at")}
          message={errorFor("applied_at")}
        />
      </div>
      <div>
        <label htmlFor="salary_min">Minimum salary</label>
        <input
          {...fieldProps("salary_min")}
          type="text"
          inputMode="numeric"
          maxLength={10}
          autoComplete="off"
          defaultValue={values.salary_min ?? ""}
        />
        <FieldError
          id={errorId("salary_min")}
          message={errorFor("salary_min")}
        />
      </div>
      <div>
        <label htmlFor="salary_max">Maximum salary</label>
        <input
          {...fieldProps("salary_max")}
          type="text"
          inputMode="numeric"
          maxLength={10}
          autoComplete="off"
          defaultValue={values.salary_max ?? ""}
        />
        <FieldError
          id={errorId("salary_max")}
          message={errorFor("salary_max")}
        />
      </div>
      <div>
        <label htmlFor="salary_currency">Currency</label>
        <select
          {...fieldProps("salary_currency")}
          defaultValue={values.salary_currency ?? ""}
        >
          <option value="">Not specified</option>
          {currencies.map((currency) => (
            <option key={currency} value={currency}>
              {currency}
            </option>
          ))}
        </select>
        <FieldError
          id={errorId("salary_currency")}
          message={errorFor("salary_currency")}
        />
      </div>
      <div>
        <label htmlFor="salary_source">Salary source</label>
        <select
          {...fieldProps("salary_source")}
          defaultValue={values.salary_source ?? ""}
        >
          <option value="">Not specified</option>
          {salarySources.map((key) => (
            <option key={key} value={key}>
              {salarySourceLabels[key]}
            </option>
          ))}
        </select>
        <FieldError
          id={errorId("salary_source")}
          message={errorFor("salary_source")}
        />
      </div>
      <button disabled={isPending}>
        {isPending ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}

type FieldErrorProps = {
  id: string;
  message?: string;
};

const FieldError = ({ id, message }: FieldErrorProps) => {
  if (!message) return null;
  return (
    <p id={id} className="text-red-500">
      {message}
    </p>
  );
};
