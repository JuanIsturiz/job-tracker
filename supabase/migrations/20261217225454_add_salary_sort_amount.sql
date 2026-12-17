alter table public.applications
  add column salary_sort_amount integer
  generated always as (coalesce(salary_min, salary_max)) stored;
