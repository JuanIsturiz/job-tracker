create table public.application_events (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  type text not null check (type in ('replied', 'interview', 'offer', 'rejected', 'withdrawn', 'follow_up', 'note')),
  occurred_at date not null,
  notes text check (notes = btrim(notes) and char_length(notes) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index application_events_application_id_idx on public.application_events (application_id);

grant select, insert, delete on public.application_events to authenticated;
alter table public.application_events enable row level security;

create policy "Users read own application_events" on public.application_events
  for select to authenticated
  using (
    exists (
      select 1
      from public.applications
      where applications.id = application_events.application_id
        and applications.user_id = (select auth.uid())
    )
  );
create policy "Users insert own application_events" on public.application_events
  for insert to authenticated
  with check (
    exists (
      select 1
      from public.applications
      where applications.id = application_events.application_id
        and applications.user_id = (select auth.uid())
    )
  );
create policy "Users delete own application_events" on public.application_events
  for delete to authenticated
  using (
    exists (
      select 1
      from public.applications
      where applications.id = application_events.application_id
        and applications.user_id = (select auth.uid())
    )
  );



create function public.sync_application_status()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  latest_type text;
begin
  select type into latest_type
  from public.application_events
  where application_id = coalesce(new.application_id, old.application_id)
    and type not in ('follow_up', 'note')
  order by occurred_at desc, created_at desc
  limit 1;

  update public.applications
  set status = case latest_type
    when 'interview' then 'interviewing'
    else coalesce(latest_type, 'applied')
  end
  where id = coalesce(new.application_id, old.application_id);

  return null;
end;
$$;

create trigger application_events_sync_status
  after insert or delete on public.application_events
  for each row execute function public.sync_application_status();
