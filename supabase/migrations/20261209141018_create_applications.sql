create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  company text not null check (company = btrim(company) and char_length(company) between 1 and 100),
  role text not null check (role = btrim(role) and char_length(role) between 1 and 100),
  job_url text check (job_url ~ '^https?://' and char_length(job_url) <= 2048),
  source text not null check (source in ('linkedin', 'indeed', 'computrabajo', 'glassdoor', 'getonbrd', 'wellfound', 'google_jobs', 'company_site', 'referral', 'recruiter_outreach', 'other')),
  work_mode text not null check (work_mode in ('remote', 'hybrid', 'on_site')),
  salary_min integer check (salary_min >= 0),
  salary_max integer check (salary_max >= 0),
  salary_currency text check (salary_currency ~ '^[A-Z]{3}$'),
  salary_source text check (salary_source in ('posting', 'interview')),
  status text not null default 'applied' check (status in ('applied', 'replied', 'interviewing', 'offer', 'rejected', 'withdrawn')),
  applied_at date not null,
  location text check (location = btrim(location) and char_length(location) between 1 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint applications_salary_range check (salary_min <= salary_max),
  constraint applications_salary_currency check (
    (salary_min is null and salary_max is null) = (salary_currency is null)
  ),
  constraint applications_salary_source check (
    (salary_currency is null) = (salary_source is null)
  )
);

create index applications_user_id_idx on public.applications (user_id);

-- Deny by default: auto-grants are off, so this table is invisible to the API until granted
grant select, insert, update, delete on public.applications to authenticated;
alter table public.applications enable row level security;

create policy "Users read own applications" on public.applications
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users insert own applications" on public.applications
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users update own applications" on public.applications
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users delete own applications" on public.applications
  for delete to authenticated
  using ((select auth.uid()) = user_id);

create trigger applications_set_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();
