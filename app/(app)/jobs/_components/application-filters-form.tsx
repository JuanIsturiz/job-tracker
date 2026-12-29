import {
  type ApplicationFilters,
  emptyApplicationFilters,
  getStatusFilterOptions,
} from "@/lib/applications/filters";
import { getApplicationsSearchParams } from "@/lib/applications/href";
import {
  sourceLabels,
  sources,
  statusLabels,
  workModeLabels,
  workModes,
} from "@/lib/applications/options";
import { MAX_SEARCH_LENGTH } from "@/lib/applications/search";
import type { ApplicationSort } from "@/lib/applications/sort";
import type { ApplicationTab } from "@/lib/applications/tabs";
import Form from "next/form";

type ApplicationFiltersFormProps = {
  sort: ApplicationSort;
  tab: ApplicationTab;
  filters: ApplicationFilters;
};

export function ApplicationFiltersForm({
  sort,
  tab,
  filters,
}: ApplicationFiltersFormProps) {
  const hiddenParams = getApplicationsSearchParams({
    sort,
    tab,
    filters: emptyApplicationFilters,
  });
  const currentQuery = getApplicationsSearchParams({
    sort,
    tab,
    filters,
  }).toString();

  return (
    <Form action="/jobs" key={currentQuery}>
      {Array.from(hiddenParams, ([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <label>
        Search company, role or location{" "}
        <input
          type="search"
          name="q"
          defaultValue={filters.search}
          maxLength={MAX_SEARCH_LENGTH}
          autoComplete="off"
        />
      </label>
      <fieldset>
        <legend>Status</legend>
        {getStatusFilterOptions(tab).map((status) => (
          <label key={status}>
            <input
              type="checkbox"
              name="status"
              value={status}
              defaultChecked={filters.statuses.includes(status)}
            />
            {statusLabels[status]}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Source</legend>
        {sources.map((source) => (
          <label key={source}>
            <input
              type="checkbox"
              name="source"
              value={source}
              defaultChecked={filters.sources.includes(source)}
            />
            {sourceLabels[source]}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Work mode</legend>
        {workModes.map((workMode) => (
          <label key={workMode}>
            <input
              type="checkbox"
              name="work_mode"
              value={workMode}
              defaultChecked={filters.workModes.includes(workMode)}
            />
            {workModeLabels[workMode]}
          </label>
        ))}
      </fieldset>

      <button type="submit">Apply</button>
    </Form>
  );
}
