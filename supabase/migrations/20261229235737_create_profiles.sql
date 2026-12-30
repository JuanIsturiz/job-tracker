create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  weekly_goal integer not null default 10 check (weekly_goal between 1 and 100),
  timezone text check (timezone = btrim(timezone) and char_length(timezone) between 1 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select on public.profiles to authenticated;
alter table public.profiles enable row level security;

create policy "Users read own profiles" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = user_id);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create function public.create_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id) values (new.id);
  return null;
end;
$$;

create trigger users_create_profile
  after insert on auth.users
  for each row execute function public.create_user_profile();
