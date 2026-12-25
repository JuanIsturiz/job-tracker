create table public.application_requirements (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  requirement text not null check (requirement = btrim(requirement) and char_length(requirement) between 1 and 200),
  match text not null check (match in ('meets', 'partial', 'no')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index application_requirements_application_id_idx on public.application_requirements (application_id);

create trigger application_requirements_set_updated_at
  before update on public.application_requirements
  for each row execute function public.set_updated_at();


grant select, insert, delete on public.application_requirements to authenticated;
alter table public.application_requirements enable row level security;

create policy "Users read own application_requirements" on public.application_requirements
  for select to authenticated
  using (
    exists (
      select 1
      from public.applications
      where applications.id = application_requirements.application_id
        and applications.user_id = (select auth.uid())
    )
  );
create policy "Users insert own application_requirements" on public.application_requirements
  for insert to authenticated
  with check (
    exists (
      select 1
      from public.applications
      where applications.id = application_requirements.application_id
        and applications.user_id = (select auth.uid())
    )
  );
create policy "Users delete own application_requirements" on public.application_requirements
  for delete to authenticated
  using (
    exists (
      select 1
      from public.applications
      where applications.id = application_requirements.application_id
        and applications.user_id = (select auth.uid())
    )
  );


grant update (match) on public.application_requirements to authenticated;

create policy "Users update own application_requirements" on public.application_requirements
  for update to authenticated
  using (
    exists (
      select 1
      from public.applications
      where applications.id = application_requirements.application_id
        and applications.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
          select 1
          from public.applications
          where applications.id = application_requirements.application_id
            and applications.user_id = (select auth.uid())
        )
  );
